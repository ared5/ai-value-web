// Mide el interés por cada plan: cuenta los clics (GoatCounter, sin cookies ni datos personales) con el canal de origen
// (?ref=youtube, ?ref=tiktok...) y ofrece apuntarse a la lista de aviso con la etiqueta del plan (Buttondown).
(function () {
  var cfg = window.AIV || {};
  var q = new URLSearchParams(location.search);
  var origen = q.get("ref") || q.get("utm_source") || "";
  try { if (origen) sessionStorage.setItem("aiv_ref", origen); else origen = sessionStorage.getItem("aiv_ref") || ""; } catch (e) {}
  origen = (origen || "directo").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 30) || "directo";

  // El origen viaja a la app: cada enlace a app.aivalue.es lleva el mismo ?ref= (la app lo guarda al crear la cuenta).
  if (origen !== "directo") {
    document.querySelectorAll('a[href*="app.aivalue.es"]').forEach(function (a) {
      try { var u = new URL(a.href); if (!u.searchParams.get("ref")) { u.searchParams.set("ref", origen); a.href = u.toString(); } } catch (e) {}
    });
  }

  if (cfg.goatcounter) {
    var s = document.createElement("script");
    s.async = true; s.src = "https://gc.zgo.at/count.js";
    s.setAttribute("data-goatcounter", "https://" + cfg.goatcounter + ".goatcounter.com/count");
    document.head.appendChild(s);
  }
  function contar(ruta, titulo) {
    var n = 0;
    (function intento() {
      if (window.goatcounter && window.goatcounter.count) {
        window.goatcounter.count({ path: ruta, title: titulo, event: true });
      } else if (cfg.goatcounter && n++ < 20) { setTimeout(intento, 250); }
    })();
  }
  var nombres = { beta: "la beta gratis", completo: "el plan Completo", pago: "el plan Completo + IA", fundador: "el precio fundador" };
  document.querySelectorAll("[data-plan]").forEach(function (b) {
    b.addEventListener("click", function (ev) {
      var plan = b.getAttribute("data-plan");
      contar("clic-" + plan + "/" + origen, "Clic en " + plan + " desde " + origen);
      // Enlace a la app (prueba gratis): se cuenta el clic y se va a la app, sin el formulario de aviso.
      if (b.tagName === "A" && b.href.indexOf("app.aivalue.es") !== -1) {
        if (!(window.goatcounter && window.goatcounter.count) && cfg.goatcounter) {
          ev.preventDefault(); setTimeout(function () { location.href = b.href; }, 400);
        }
        return;
      }
      var g = document.getElementById("gracias");
      document.getElementById("gracias-titulo").textContent = "¡Gracias por tu interés en " + nombres[plan] + "!";
      document.getElementById("form-tag").value = plan;
      document.getElementById("form-origen").value = origen;
      var f = document.getElementById("form-aviso");
      if (cfg.buttondown) {
        f.action = "https://buttondown.com/api/emails/embed-subscribe/" + cfg.buttondown;
        f.hidden = false; document.getElementById("sin-form").hidden = true;
      } else { f.hidden = true; document.getElementById("sin-form").hidden = false; }
      g.hidden = false; g.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });
  var f = document.getElementById("form-aviso");
  if (f) f.addEventListener("submit", function () {
    contar("alta-" + document.getElementById("form-tag").value + "/" + origen, "Alta en la lista");
  });
})();
