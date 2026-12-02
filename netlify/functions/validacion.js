import { getStore } from "@netlify/blobs";

// Clave de administración: se configura en Netlify > Site configuration > Environment variables > ADMIN_KEY
const CLAVE_ADMIN = () => process.env.ADMIN_KEY || "";
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

export default async (req) => {
  const store = getStore("ul-validaciones");
  const leer = async () => (await store.get("estado", { type: "json" })) || { validaciones: {}, enviados: {} };

  if (req.method === "GET") return json(await leer());
  if (req.method !== "POST") return json({ ok: false }, 405);

  let b;
  try { b = await req.json(); } catch { return json({ ok: false }, 400); }
  const esAdmin = !!CLAVE_ADMIN() && (b.clave || "") === CLAVE_ADMIN();

  if (b.accion === "verificar") return json({ ok: esAdmin });
  if (b.accion === "reset") {
    if (!esAdmin) return json({ ok: false }, 403);
    await store.setJSON("estado", { validaciones: {}, enviados: {} });
    return json({ ok: true });
  }

  const est = await leer();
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
  await store.setJSON("estado", est);
  return json({ ok: true });
};
