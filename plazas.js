// Contador de plazas de fundador: lee las plazas libres de la app (app.aivalue.es/api/plazas-fundador, solo números).
// Si la app tarda (Render gratis se duerme) se muestra al momento el último dato guardado en este navegador,
// y si nunca ha respondido, el texto general «solo 100 plazas» sin número.
(function () {
  var URL_API = window.AIV_PLAZAS_API || "https://app.aivalue.es/api/plazas-fundador", CLAVE = "aiv_plazas", raiz = document.documentElement;
  var rejilla = document.getElementById("rejilla-plazas");
  if (rejilla && !rejilla.children.length) {
    for (var i = 0; i < 100; i++) rejilla.appendChild(document.createElement("i"));
  }
  function pintar(d) {
    if (!d || typeof d.libres !== "number" || typeof d.total !== "number" || d.total <= 0) return;
    var libres = Math.max(0, Math.min(d.total, d.libres)), ocupadas = d.total - libres;
    raiz.classList.add("plazas-ok");
    raiz.classList.toggle("plazas-agotadas", libres === 0);
    document.querySelectorAll("[data-plazas-libres]").forEach(function (e) { e.textContent = libres; });
    document.querySelectorAll("[data-plazas-total]").forEach(function (e) { e.textContent = d.total; });
    document.querySelectorAll("[data-plazas-ocupadas]").forEach(function (e) { e.textContent = ocupadas; });
    var barra = document.getElementById("barra-plazas");
    if (barra) barra.style.width = Math.round(100 * ocupadas / d.total) + "%";
    if (rejilla) {
      var celdas = rejilla.children, n = Math.round(celdas.length * ocupadas / d.total);
      for (var j = 0; j < celdas.length; j++) celdas[j].className = j < n ? "ocupada" : "";
    }
  }
  try { var g = JSON.parse(localStorage.getItem(CLAVE) || "null"); if (g && Date.now() - g.t < 7 * 864e5) pintar(g.d); } catch (e) {}
  if (!window.fetch) return;
  var ctl = window.AbortController ? new AbortController() : null;
  var reloj = setTimeout(function () { if (ctl) ctl.abort(); }, 45000);   // la app puede tardar en despertar
  fetch(URL_API, { cache: "no-store", signal: ctl ? ctl.signal : undefined })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      clearTimeout(reloj);
      if (!d) return;
      pintar(d);
      try { localStorage.setItem(CLAVE, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {}
    })
    .catch(function () { clearTimeout(reloj); });
})();
