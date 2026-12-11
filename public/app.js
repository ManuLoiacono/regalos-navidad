(() => {
  const FAMILIA = window.FAMILIA || [];
  const porId = Object.fromEntries(FAMILIA.map((p) => [p.id, p]));
  const $ = (s) => document.querySelector(s);
  const app = $("#app");
  let items = [];
  let yo = localStorage.getItem("yo");
  if (!porId[yo]) yo = null;
  let editando = null; // id del item que se edita
  let paraQuien = null; // dueño de la lista donde se agrega

  document.title = (window.TITULO || "Cartitas") + " 🎄";
  $("#titulo").textContent = window.TITULO || "Las cartitas de la familia";

  // ---------- utilidades ----------
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  function avatar(p, clase = "") {
    const emoji = esc(p.emoji || "🎁");
    const img = p.foto
      ? `<img src="${esc(p.foto)}" alt="" onerror="this.remove()" />`
      : "";
    return `<span class="avatar ${clase}"><span class="emoji">${emoji}</span>${img}</span>`;
  }

  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("ver");
    clearTimeout(toast.t);
    toast.t = setTimeout(() => t.classList.remove("ver"), 2500);
  }

  async function api(ruta, opciones = {}) {
    const r = await fetch("/api/" + ruta, {
      ...opciones,
      headers: { "content-type": "application/json" },
      body: opciones.body ? JSON.stringify(opciones.body) : undefined,
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || "Algo salió mal");
    return data;
  }

  async function cargar() {
    try {
      items = (await api("items")).items;
    } catch (e) {
      toast("No pude cargar las listas: " + e.message);
    }
  }

  const estrellas = (n) => "⭐".repeat(n);

  // ---------- cuenta regresiva ----------
  function cuenta() {
    const hoy = new Date();
    let nav = new Date(hoy.getFullYear(), 11, 24);
    const dia = 86400000;
    const faltan = Math.ceil((nav - new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())) / dia);
    $("#cuenta").textContent =
      faltan > 1 ? `Faltan ${faltan} días para Nochebuena 🎄`
      : faltan === 1 ? "¡Mañana es Nochebuena! 🎄"
      : faltan === 0 ? "¡Hoy es Nochebuena! 🎅"
      : "¡Feliz Navidad! 🎁";
  }

  // ---------- vistas ----------
  function vistaQuienSoy() {
    app.innerHTML = `
      <section class="tarjeta quien">
        <h2>¿Quién sos? 🎅</h2>
        <p class="sub">Tocá tu cara para entrar</p>
        <div class="grilla">
          ${FAMILIA.filter((p) => !p.compartida).map((p) => `
            <button class="persona" data-yo="${esc(p.id)}">
              ${avatar(p, "grande")}
              <span>${esc(p.nombre)}</span>
            </button>`).join("")}
        </div>
      </section>`;
  }

  function vistaInicio() {
    const p = porId[yo];
    if (!p || p.compartida) { yo = null; return vistaQuienSoy(); }
    const otros = FAMILIA.filter((x) => x.id !== yo);
    const mios = items.filter((i) => i.owner === yo).length;
    const reservo = items.filter((i) => i.reservadoPor === yo);
    app.innerHTML = `
      <section class="tarjeta hola">
        ${avatar(p, "grande")}
        <div>
          <h2>¡Hola, ${esc(p.nombre)}!</h2>
          <p class="sub">Tenés ${mios} ${mios === 1 ? "deseo" : "deseos"} en tu cartita.</p>
          <a class="btn" href="#/p/${esc(yo)}">📝 Mi cartita</a>
          <button class="link" data-salir>No soy ${esc(p.nombre)}</button>
        </div>
      </section>

      ${reservo.length ? `
      <section class="tarjeta">
        <h2>🎁 Lo que regalo yo</h2>
        <ul class="mini">
          ${reservo.map((i) => `<li><a href="#/p/${esc(i.owner)}">${esc(i.titulo)}</a> <span class="sub">para ${esc(porId[i.owner]?.nombre || i.owner)}</span></li>`).join("")}
        </ul>
      </section>` : ""}

      <section class="tarjeta">
        <h2>Las cartitas de los demás</h2>
        <div class="grilla">
          ${otros.map((o) => {
            const n = items.filter((i) => i.owner === o.id).length;
            return `
            <a class="persona" href="#/p/${esc(o.id)}">
              ${avatar(o, "grande")}
              <span>${esc(o.nombre)}</span>
              <small>${n ? `${n} ${n === 1 ? "deseo" : "deseos"}` : "todavía nada"}</small>
            </a>`;
          }).join("")}
        </div>
      </section>`;
  }

  function vistaPersona(id) {
    const p = porId[id];
    if (!p) return (location.hash = "#/");
    const propia = id === yo;
    const compartida = !!p.compartida;
    const lista = items
      .filter((i) => i.owner === id)
      .sort((a, b) => b.prioridad - a.prioridad || a.creado - b.creado);

    const filas = lista.map((i) => {
      let acciones = "";
      let marca = "";
      const mia = compartida && i.agregadoPor === yo;
      const editar = `
          <button class="icono" data-editar="${i.id}" title="Editar">✏️</button>
          <button class="icono" data-borrar="${i.id}" title="Borrar">🗑️</button>`;
      if (propia) {
        acciones = `
          <button class="icono" data-editar="${i.id}" title="Editar">✏️</button>
          <button class="icono" data-borrar="${i.id}" title="Borrar">🗑️</button>`;
      } else if (!i.reservadoPor) {
        acciones = `<button class="btn chico" data-reservar="${i.id}">🎁 Lo regalo yo</button>`;
      } else if (i.reservadoPor === yo) {
        marca = "reservado mio";
        acciones = `<span class="tag verde">Lo regalás vos</span>
          <button class="link" data-liberar="${i.id}">Ya no</button>`;
      } else {
        marca = "reservado";
        acciones = `<span class="tag">Ya lo regala ${esc(porId[i.reservadoPor]?.nombre || "alguien")}</span>`;
      }
      if (mia) acciones += editar;
      const idea = compartida && i.agregadoPor && porId[i.agregadoPor]
        ? `<div class="idea">💡 Idea de ${esc(porId[i.agregadoPor].nombre)}</div>` : "";
      return `
        <li class="item ${marca}">
          <div class="info">
            <div class="tit">${esc(i.titulo)} <span class="estrellas" title="Prioridad">${estrellas(i.prioridad)}</span></div>
            ${idea}
            ${i.nota ? `<div class="nota">${esc(i.nota)}</div>` : ""}
            ${i.link ? `<a class="url" href="${esc(i.link)}" target="_blank" rel="noopener noreferrer">🔗 Ver link</a>` : ""}
          </div>
          <div class="acc">${acciones}</div>
        </li>`;
    }).join("");

    app.innerHTML = `
      <a class="volver" href="#/">← Volver</a>
      <section class="tarjeta">
        <div class="cabecera">
          ${avatar(p, "grande")}
          <h2>${propia ? "Mi cartita" : `La cartita de ${esc(p.nombre)}`}</h2>
        </div>
        ${propia ? `<p class="sub">Tranqui: no vas a ver quién te regala qué. 🤫</p>` : ""}
        ${compartida ? `<p class="sub">Por falta de pulgares oponibles, podés escribir ideas de regalos para ${esc(p.nombre)} 🐾.</p>` : ""}
        ${lista.length ? `<ul class="lista">${filas}</ul>`
          : `<p class="vacio">${propia ? "Tu cartita está vacía. ¡Pedí algo!" : compartida ? "Todavía no hay ideas. ¡Sumá la primera!" : `${esc(p.nombre)} todavía no escribió su cartita.`}</p>`}
        ${propia ? `<button class="btn grande-btn" data-agregar>➕ Agregar un deseo</button>` : ""}
        ${compartida ? `<button class="btn grande-btn" data-agregar="${esc(id)}">💡 Sumar una idea para ${esc(p.nombre)}</button>` : ""}
      </section>`;
  }

  async function render() {
    cuenta();
    if (!yo) return vistaQuienSoy();
    const m = location.hash.match(/^#\/p\/(.+)$/);
    if (m) vistaPersona(decodeURIComponent(m[1]));
    else vistaInicio();
  }

  // ---------- formulario ----------
  const dlg = $("#dlg-item");
  const form = $("#form-item");

  function abrirForm(item, owner) {
    editando = item ? item.id : null;
    paraQuien = owner || yo;
    form.reset();
    $("#form-titulo").textContent = item ? "Editar deseo"
      : paraQuien === yo ? "Agregar a mi cartita" : `Idea para ${porId[paraQuien]?.nombre || ""}`;
    if (item) {
      form.titulo.value = item.titulo;
      form.link.value = item.link || "";
      form.nota.value = item.nota || "";
      form.querySelector(`input[name=prioridad][value="${item.prioridad}"]`).checked = true;
    }
    dlg.showModal();
    form.titulo.focus();
  }

  $("#btn-cancelar").onclick = () => dlg.close();

  form.onsubmit = async (e) => {
    e.preventDefault();
    const datos = {
      titulo: form.titulo.value,
      link: form.link.value,
      nota: form.nota.value,
      prioridad: form.prioridad.value,
    };
    try {
      if (editando) await api("items/" + editando, { method: "PUT", body: datos });
      else await api("items", { method: "POST", body: { ...datos, owner: paraQuien, agregadoPor: yo } });
      dlg.close();
      toast(editando ? "Listo, actualizado ✨" : paraQuien === yo ? "¡Agregado a tu cartita! 🎄" : "¡Idea sumada! 🐾");
      await cargar();
      render();
    } catch (err) {
      toast(err.message);
    }
  };

  // ---------- clicks ----------
  app.addEventListener("click", async (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    try {
      if (d.yo) {
        yo = d.yo;
        localStorage.setItem("yo", yo);
        location.hash = "#/";
        return render();
      }
      if ("salir" in d) {
        yo = null;
        localStorage.removeItem("yo");
        return render();
      }
      if ("agregar" in d) return abrirForm(null, d.agregar || yo);
      if (d.editar) return abrirForm(items.find((i) => i.id === d.editar));
      if (d.borrar) {
        const it = items.find((i) => i.id === d.borrar);
        if (!confirm(`¿Borrar "${it.titulo}"?`)) return;
        await api("items/" + d.borrar, { method: "DELETE" });
        toast("Borrado");
      }
      if (d.reservar) {
        await api(`items/${d.reservar}/reserva`, { method: "POST", body: { quien: yo } });
        toast("¡Anotado! Es secreto 🤫");
      }
      if (d.liberar) {
        await api(`items/${d.liberar}/reserva`, { method: "DELETE" });
        toast("Liberado, otro lo puede regalar");
      }
      await cargar();
      render();
    } catch (err) {
      toast(err.message);
      await cargar();
      render();
    }
  });

  // ---------- QR ----------
  $("#btn-qr").onclick = () => {
    const url = location.origin + "/";
    const qr = qrcode(0, "M");
    qr.addData(url);
    qr.make();
    $("#qr").innerHTML = qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
    $("#qr-url").textContent = url;
    $("#dlg-qr").showModal();
  };

  // ---------- nieve ----------
  const nieve = $("#nieve");
  for (let i = 0; i < 40; i++) {
    const c = document.createElement("span");
    c.textContent = Math.random() < 0.5 ? "❄" : "•";
    c.style.left = Math.random() * 100 + "vw";
    c.style.animationDuration = 6 + Math.random() * 10 + "s";
    c.style.animationDelay = -Math.random() * 15 + "s";
    c.style.fontSize = 8 + Math.random() * 14 + "px";
    c.style.opacity = 0.4 + Math.random() * 0.6;
    nieve.appendChild(c);
  }

  // ---------- arranque ----------
  window.addEventListener("hashchange", render);
  document.addEventListener("visibilitychange", async () => {
    if (!document.hidden && yo) { await cargar(); render(); }
  });
  render();
  cargar().then(render);
})();
