import { getStore } from "@netlify/blobs";

// Claves por rol, configuradas en Netlify > Site configuration > Environment variables:
//   ADMIN_KEY (analista) · SUP_KEY (supervisoras) · CLI_KEY (clientes)
// CORS: el admin local (archivo en la computadora) también llama a esta función
const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers": "content-type",
};
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", ...CORS },
  });

function rolDe(clave) {
  if (!clave) return null;
  if (process.env.ADMIN_KEY && clave === process.env.ADMIN_KEY) return "admin";
  if (process.env.SUP_KEY && clave === process.env.SUP_KEY) return "sup";
  if (process.env.CLI_KEY && clave === process.env.CLI_KEY) return "cli";
  return null;
}

// Las fotos solo las ve el analista
const sinFotos = (rows) => rows.map(({ fotos, ...resto }) => resto);

export default async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST") return json({ ok: false }, 405);

  let b;
  try { b = await req.json(); } catch { return json({ ok: false }, 400); }

  const rol = rolDe(b.clave || "");
  if (b.accion === "verificar") return json({ ok: !!rol, rol });
  if (!rol) return json({ ok: false, error: "clave" }, 403);

  const estado = getStore("ul-validaciones");
  const datos = getStore("ul-datos");

  if (b.accion === "datos") {
    const d = (await datos.get("rows", { type: "json" })) || { rows: [], actualizado: null };
    const rows = rol === "admin" ? d.rows : sinFotos(d.rows);
    return json({ ok: true, rol, rows, actualizado: d.actualizado });
  }

  if (b.accion === "subir") {
    if (rol !== "admin") return json({ ok: false }, 403);
    if (!Array.isArray(b.rows)) return json({ ok: false }, 400);
    await datos.setJSON("rows", { rows: b.rows, actualizado: new Date().toISOString() });
    return json({ ok: true, n: b.rows.length });
  }

  // El cliente solo puede leer datos; validaciones y estado son de supervisoras y analista
  if (rol === "cli" && ["estado", "guardar", "enviar", "reset"].includes(b.accion)) return json({ ok: false }, 403);

  const est = (await estado.get("estado", { type: "json" })) || { validaciones: {}, enviados: {} };

  if (b.accion === "estado") return json({ ok: true, ...est });

  if (b.accion === "reset") {
    if (rol !== "admin") return json({ ok: false }, 403);
    await estado.setJSON("estado", { validaciones: {}, enviados: {} });
    return json({ ok: true });
  }

  if (b.accion === "guardar") {
    if (!b.sup || b.id == null) return json({ ok: false }, 400);
    if (b.estado === "PEND") delete est.validaciones[b.id];
    else est.validaciones[b.id] = {
      sup: String(b.sup),
      estado: b.estado === "OK" ? "OK" : "CORR",
      precio: b.precio ?? null,
      ts: new Date().toISOString(),
    };
  } else if (b.accion === "enviar") {
    if (!b.sup) return json({ ok: false }, 400);
    est.enviados[String(b.sup)] = new Date().toISOString();
  } else {
    return json({ ok: false }, 400);
  }
  await estado.setJSON("estado", est);
  return json({ ok: true });
};
