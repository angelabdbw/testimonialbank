(function () {
  "use strict";
  var CFG = window.TB_CONFIG || {};
  var PRODUCTS = window.TB_PRODUCTS || {};
  var $ = function (id) { return document.getElementById(id); };

  // ---------- Opslag in de browser (mag falen) ----------
  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { window.localStorage.removeItem(k); } catch (e) {} }
  };
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = new Uint8Array(16); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(b) : b.forEach(function (_, i) { b[i] = Math.random() * 256; });
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join("");
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }

  // ---------- Product en herkomst bepalen ----------
  function productKey() {
    var m = !CFG.endpoint && location.hash.match(/^#(?:p=)?([a-z]+)$/);
    if (m && PRODUCTS[m[1]]) return m[1];
    var seg = (location.pathname.split("/").filter(Boolean)[0] || "").toLowerCase();
    return PRODUCTS[seg] ? seg : "overig";
  }
  function herkomst() {
    var p = new URLSearchParams(location.search);
    var v = (p.get("via") || p.get("bron") || p.get("utm_source") || "").toLowerCase();
    v = v.replace(/[^a-z0-9-]/g, "").slice(0, 30);
    return v;
  }

  var key = productKey();
  var P = PRODUCTS[key];
  var via = herkomst();
  var submissionId = uuid();
  var startedAt = Date.now();
  var clientId = store.get("tb_client") || uuid();
  store.set("tb_client", clientId);
  var draftKey = "tb_draft_" + key;
  var busy = false;

  // ---------- Pagina vullen ----------
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function render() {
    document.title = P.title.replace(/\*/g, "") + " · Angela Bruine de Bruin";
    $("tag").textContent = P.tag;
    $("title").innerHTML = esc(P.title).replace(/\*(.+?)\*/g, "<em>$1</em>");
    $("intro").innerHTML = P.intro.split(/\n\s*\n/).map(function (t) { return "<p>" + esc(t.trim()) + "</p>"; }).join("");
    var tm = P.thanks.match(/^(.{2,40}?[!.])\s+([\s\S]+)$/);
    $("thanks-title").textContent = tm ? tm[1] : "Dankjewel!";
    $("thanks-text").textContent = tm ? tm[2] : P.thanks;
    var h = "";
    P.questions.slice(0, 6).forEach(function (q, i) {
      var id = "q_" + q.id;
      h += '<div class="q c' + (i + 1) + (q.small ? " small" : "") + '">' +
        '<div class="head"><span class="nr" aria-hidden="true">' + (i + 1) + "</span>" +
        '<label class="lbl" for="' + id + '">' + esc(q.label) + (q.counts === false ? ' <span class="opt">(optioneel)</span>' : "") + "</label></div>" +
        '<textarea id="' + id + '" name="' + id + '" rows="' + (q.small ? 2 : 3) + '" maxlength="4000" placeholder="Schrijf gewoon wat er in je opkomt…"></textarea></div>';
    });
    $("questions").innerHTML = h;
    var mail = CFG.privacyEmail || "";
    $("privacy").innerHTML = "Je antwoorden worden veilig opgeslagen en alleen door Angela gelezen. Wil je je reactie later laten aanpassen of verwijderen? Mail naar " +
      '<a href="mailto:' + esc(mail) + '">' + esc(mail) + "</a>.";
    if (store.get("tb_sent_" + key)) $("again").hidden = false;
  }

  // ---------- Tekstvakken groeien mee ----------
  function grow(t) { t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight + 4, 640) + "px"; }

  // ---------- Concept bewaren in de browser ----------
  function collect() {
    var r = { voornaam: $("voornaam").value, leeftijd: $("leeftijd").value, answers: {} };
    P.questions.forEach(function (q) { r.answers[q.id] = $("q_" + q.id).value; });
    var c = document.querySelector('input[name="toestemming"]:checked');
    r.toestemming = c ? c.value : "";
    return r;
  }
  function saveDraft() { store.set(draftKey, JSON.stringify(collect())); }
  function loadDraft() {
    var raw = store.get(draftKey); if (!raw) return;
    try {
      var d = JSON.parse(raw);
      $("voornaam").value = d.voornaam || "";
      $("leeftijd").value = d.leeftijd || "";
      P.questions.forEach(function (q) { var t = $("q_" + q.id); t.value = (d.answers || {})[q.id] || ""; });
      // Toestemming bewust NIET herstellen: die kiest ze elke keer zelf.
    } catch (e) {}
  }

  // ---------- Controleren ----------
  function setErr(boxId, on) { var b = $(boxId); if (b) b.classList.toggle("has-err", !!on); }
  function validate(d) {
    var first = null, ok = true;
    var name = d.voornaam.trim();
    var badName = !name || name.length > 50;
    setErr("f-name", badName); if (badName) { ok = false; first = first || $("voornaam"); }
    var age = d.leeftijd.trim();
    var badAge = age !== "" && !(/^\d{1,3}$/.test(age) && +age >= 16 && +age <= 110);
    setErr("f-age", badAge); if (badAge) { ok = false; first = first || $("leeftijd"); }
    var any = P.questions.some(function (q) { return q.counts !== false && d.answers[q.id].trim().length > 0; });
    $("e-q").style.display = any ? "none" : "block";
    if (!any) { ok = false; first = first || $("q_" + P.questions[0].id); }
    var badC = !d.toestemming;
    setErr("f-consent", badC); if (badC) { ok = false; first = first || document.querySelector('input[name="toestemming"]'); }
    return { ok: ok, first: first };
  }

  function showAlert(msg) { var a = $("alert"); a.textContent = msg; a.classList.toggle("on", !!msg); }

  // ---------- Optionele Turnstile ----------
  var tsToken = "";
  function initTurnstile() {
    if (!CFG.turnstileSiteKey) return;
    $("ts").hidden = false;
    window.tbTsLoad = function () {
      window.turnstile.render("#ts", {
        sitekey: CFG.turnstileSiteKey, language: "nl", appearance: "interaction-only",
        "refresh-expired": "auto", action: "review-" + key,
        callback: function (t) { tsToken = t; },
        "expired-callback": function () { tsToken = ""; },
        "error-callback": function () { tsToken = ""; }
      });
    };
    var s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?onload=tbTsLoad&render=explicit";
    s.async = true; document.head.appendChild(s);
  }

  // ---------- Versturen ----------
  function send(payload) {
    if (!CFG.endpoint) {
      // Voorbeeldmodus: niets wordt verstuurd of opgeslagen.
      return new Promise(function (res) { setTimeout(function () { res({ ok: true, demo: true }); }, 700); });
    }
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 25000);
    return fetch(CFG.endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      redirect: "follow",
      credentials: "omit",
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) { clearTimeout(timer); return r.json(); })
      .catch(function (e) { clearTimeout(timer); throw e; });
  }

  function done() {
    store.del(draftKey);
    store.set("tb_sent_" + key, String(Date.now()));
    $("form").hidden = true;
    var t = $("thanks"); t.hidden = false;
    t.scrollIntoView({ behavior: "smooth", block: "center" });
    try { t.focus({ preventScroll: true }); } catch (e) {}
  }

  function onSubmit(ev) {
    ev.preventDefault();
    if (busy) return;
    showAlert("");
    var d = collect();
    var v = validate(d);
    if (!v.ok) { if (v.first) { v.first.focus(); v.first.scrollIntoView({ behavior: "smooth", block: "center" }); } return; }
    if (CFG.turnstileSiteKey && !tsToken) { showAlert("Een moment, we controleren nog even of je geen robot bent. Probeer het over een paar seconden opnieuw."); return; }

    var answers = P.questions.slice(0, 6).map(function (q) { return { id: q.id, vraag: q.label, antwoord: d.answers[q.id].trim(), telt: q.counts !== false }; });
    var payload = {
      submissionId: submissionId, clientId: clientId, product: key, via: via,
      voornaam: d.voornaam.trim(), leeftijd: d.leeftijd.trim(), toestemming: d.toestemming,
      antwoorden: answers, website: $("website").value, startedAt: startedAt,
      formVersion: CFG.formVersion || "", turnstileToken: tsToken
    };
    busy = true;
    var btn = $("btn"); btn.disabled = true; btn.textContent = "Even geduld…";
    send(payload).then(function (res) {
      if (res && res.ok) { done(); return; }
      showAlert((res && res.message) || "Er ging iets mis bij het versturen. Probeer het nog een keer, je tekst staat er nog.");
    }).catch(function () {
      showAlert("Het versturen lukte niet. Controleer je internetverbinding en probeer het nog een keer. Je tekst staat er nog.");
    }).then(function () {
      busy = false; btn.disabled = false; btn.textContent = "Deel mijn ervaring ❤️";
      if (window.turnstile && CFG.turnstileSiteKey) { try { window.turnstile.reset("#ts"); tsToken = ""; } catch (e) {} }
    });
  }

  // ---------- Start ----------
  render();
  loadDraft();
  Array.prototype.forEach.call(document.querySelectorAll("textarea"), function (t) {
    grow(t);
    t.addEventListener("input", function () { grow(t); });
  });
  $("form").addEventListener("input", function (e) {
    saveDraft();
    var box = e.target.closest(".f-name,.f-age"); if (box) box.classList.remove("has-err");
    if (e.target.tagName === "TEXTAREA" && e.target.value.trim()) $("e-q").style.display = "none";
  });
  $("form").addEventListener("change", function (e) { if (e.target.name === "toestemming") setErr("f-consent", false); });
  $("form").addEventListener("submit", onSubmit);
  initTurnstile();
  window.__tb = { key: key, via: via, submissionId: function () { return submissionId; } };
})();
