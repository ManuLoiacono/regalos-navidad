// API de la lista de regalos. Corre como Cloudflare Pages Function.
// Guarda todo en un solo valor de KV (binding "REGALOS"), alcanza y sobra para una familia.

const KEY = "datos";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

const limpio = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function limpiarLink(v) {
  const s = limpio(v, 500);
  if (!s) return "";
  const url = /^https?:\/\//i.test(s) ? s : "https://" + s;
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : "";
  } catch {
    return "";
  }
}

function prioridad(v) {
  const n = parseInt(v, 10);
  return n >= 1 && n <= 3 ? n : 2;
}

async function leer(env) {
  return (await env.REGALOS.get(KEY, "json")) || { items: [] };
}

async function guardar(env, datos) {
  await env.REGALOS.put(KEY, JSON.stringify(datos));
}

export async function onRequest({ request, env, params }) {
  if (!env.REGALOS) return json({ error: "Falta configurar el KV 'REGALOS'" }, 500);

  const partes = params.path || [];
  const metodo = request.method;
  let body = {};
  if (metodo === "POST" || metodo === "PUT") {
    try {
      body = await request.json();
    } catch {
      return json({ error: "JSON inválido" }, 400);
    }
  }

  const datos = await leer(env);

  // GET /api/items
  if (partes[0] === "items" && partes.length === 1 && metodo === "GET") {
    return json(datos);
  }

  // POST /api/items
  if (partes[0] === "items" && partes.length === 1 && metodo === "POST") {
    const owner = limpio(body.owner, 40);
    const titulo = limpio(body.titulo, 120);
    if (!owner || !titulo) return json({ error: "Faltan datos" }, 400);
    const item = {
      id: crypto.randomUUID(),
      owner,
      titulo,
      link: limpiarLink(body.link),
      nota: limpio(body.nota, 500),
      prioridad: prioridad(body.prioridad),
      agregadoPor: limpio(body.agregadoPor, 40) || owner,
      reservadoPor: null,
      creado: Date.now(),
    };
    datos.items.push(item);
    await guardar(env, datos);
    return json(item, 201);
  }

  const item = partes[0] === "items" && partes[1] ? datos.items.find((i) => i.id === partes[1]) : null;
  if (partes[0] === "items" && partes[1] && !item) return json({ error: "No existe" }, 404);

  // PUT /api/items/:id  (editar)
  if (item && partes.length === 2 && metodo === "PUT") {
    if ("titulo" in body) {
      const t = limpio(body.titulo, 120);
      if (!t) return json({ error: "El título no puede quedar vacío" }, 400);
      item.titulo = t;
    }
    if ("link" in body) item.link = limpiarLink(body.link);
    if ("nota" in body) item.nota = limpio(body.nota, 500);
    if ("prioridad" in body) item.prioridad = prioridad(body.prioridad);
    await guardar(env, datos);
    return json(item);
  }

  // DELETE /api/items/:id
  if (item && partes.length === 2 && metodo === "DELETE") {
    datos.items = datos.items.filter((i) => i.id !== item.id);
    await guardar(env, datos);
    return json({ ok: true });
  }

  // POST /api/items/:id/reserva  {quien}
  if (item && partes[2] === "reserva" && metodo === "POST") {
    const quien = limpio(body.quien, 40);
    if (!quien) return json({ error: "Falta quién" }, 400);
    if (quien === item.owner) return json({ error: "No te podés reservar tu propio regalo 😅" }, 400);
    if (item.reservadoPor && item.reservadoPor !== quien)
      return json({ error: "Ya lo reservó otra persona" }, 409);
    item.reservadoPor = quien;
    await guardar(env, datos);
    return json(item);
  }

  // DELETE /api/items/:id/reserva  (solo quien reservó lo puede liberar; lo valida el front)
  if (item && partes[2] === "reserva" && metodo === "DELETE") {
    item.reservadoPor = null;
    await guardar(env, datos);
    return json(item);
  }

  return json({ error: "Ruta no encontrada" }, 404);
}
