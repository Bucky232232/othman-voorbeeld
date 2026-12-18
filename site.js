(function () {
  "use strict";
  var Z = window.ZAAK;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var DAGEN = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"];
  var MAANDEN = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
  var onbekend = function (v) { return !v || v.indexOf("[") === 0; };
  var euro = function (n) { return "€" + n; };
  var minuten = function (t) { var p = t.split(":"); return +p[0] * 60 + +p[1]; };
  var klok = function (m) { return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  /* Vaste gegevens invullen */
  $$("[data-veld]").forEach(function (el) {
    var v = Z[el.getAttribute("data-veld")] || "";
    if (onbekend(v)) { el.innerHTML = '<span class="ph">' + esc(v || "[nog invullen]") + "</span>"; }
    else el.textContent = v;
  });
  if (Z.telefoonLink) $$("[data-bel]").forEach(function (a) { a.href = "tel:" + Z.telefoonLink; });

  var adres = [Z.straat, Z.postcode, Z.plaats].filter(function (v) { return !onbekend(v); }).join(", ");
  var route = $("#routeKnop");
  if (route && adres) { route.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(Z.naam + ", " + adres); route.target = "_blank"; route.rel = "noopener"; }

  var socials = [];
  if (Z.instagram) socials.push('<a href="https://www.instagram.com/' + Z.instagram + '/" rel="noopener">Instagram</a>');
  if (Z.tiktok) socials.push('<a href="https://www.tiktok.com/@' + Z.tiktok + '" rel="noopener">TikTok</a>');
  var insta = $("#instaRegel"); if (insta && socials.length) insta.innerHTML = socials.join(" &nbsp;·&nbsp; ");

  /* Vanaf-prijzen in de opening */
  $$("[data-vanaf]").forEach(function (el) {
    var g = el.getAttribute("data-vanaf");
    var p = Z.behandelingen.filter(function (b) { return b.groep === g; }).map(function (b) { return b.prijs; });
    el.textContent = euro(Math.min.apply(null, p));
  });

  /* Open of dicht, live */
  function status() {
    var el = $("#status"); if (!el) return;
    var nu = new Date(), d = nu.getDay(), m = nu.getHours() * 60 + nu.getMinutes();
    var t = Z.tijden[d], tekst, open = false;
    if (t && m >= minuten(t[0]) && m < minuten(t[1])) { open = true; tekst = "Nu open · tot " + t[1]; }
    else {
      for (var i = 0; i < 7; i++) {
        var dd = (d + i) % 7, tt = Z.tijden[dd];
        if (!tt) continue;
        if (i === 0 && m >= minuten(tt[0])) continue;
        tekst = "Nu gesloten · " + (i === 0 ? "vandaag" : i === 1 ? "morgen" : DAGEN[dd]) + " open vanaf " + tt[0];
        break;
      }
    }
    if (Z.tijdenVoorbeeld) tekst += " (voorbeeldtijden)";
    el.className = "status " + (open ? "open" : "dicht");
    $(".status-tekst", el).textContent = tekst;
  }
  status(); setInterval(status, 60000);

  /* Openingstijden-tabel */
  var tbody = $("#tijdenTabel tbody");
  if (tbody) {
    var vandaag = new Date().getDay();
    [1, 2, 3, 4, 5, 6, 0].forEach(function (d) {
      var t = Z.tijden[d], tr = document.createElement("tr");
      if (d === vandaag) tr.className = "vandaag";
      tr.innerHTML = '<th scope="row">' + DAGEN[d].charAt(0).toUpperCase() + DAGEN[d].slice(1) + "</th>" +
        (t ? "<td>" + t[0] + " – " + t[1] + "</td>" : '<td class="dicht">Gesloten</td>');
      tbody.appendChild(tr);
    });
  }
  if (Z.tijdenVoorbeeld) $("#tijdLabel").hidden = false;
  if (Z.prijzenVoorbeeld) $("#prijsLabel").hidden = false;

  /* Prijsbord: alles in een oogopslag */
  var groepen = [];
  Z.behandelingen.forEach(function (b) { if (groepen.indexOf(b.groep) < 0) groepen.push(b.groep); });
  var bord = $("#prijsbord");
  bord.innerHTML = groepen.map(function (g) {
    return '<div class="pb-groep"><h3 data-n="' + Z.behandelingen.filter(function (x) { return x.groep === g; }).length + '×">' + esc(g) + '</h3><ul>' + Z.behandelingen.map(function (b, i) {
      if (b.groep !== g) return "";
      return '<li><a href="#afspraak" data-kies="' + i + '">' + (b.fotos ? '<img class="pb-duim" src="img/' + b.fotos[0] + '.jpg" alt="" loading="lazy">' : "") + '<span class="pb-naam">' + esc(b.naam) + '<small>' + b.duur + ' min · ' + (b.fotos ? b.fotos.length + " foto's" : "") + '</small></span><span class="pb-prijs">' + euro(b.prijs) + '</span></a></li>';
    }).join("") + '</ul></div>';
  }).join("");
  /* Venster: foto's en uitleg bij een behandeling, of een foto groot */
  var V = $("#venster"), vLijst = [], vI = 0, vB = null, vTerug = null;
  var INFO = Z.fotoInfo || {};
  function vToon(i) {
    vI = (i + vLijst.length) % vLijst.length;
    var f = vLijst[vI], inf = INFO[f] || ["", false];
    var img = $("#vFoto"); img.src = "img/" + f + ".jpg"; img.alt = inf[0];
    $("#vOnder").textContent = inf[0] + (inf[1] ? " · eigen foto" : "");
    $("#vTeller").textContent = (vI + 1) + " / " + vLijst.length;
    $$(".v-duim", V).forEach(function (d, j) { d.setAttribute("aria-current", j === vI); });
  }
  function vOpen(lijst, start, b) {
    vLijst = lijst; vB = b; vTerug = document.activeElement;
    var heeft = b !== null && b !== undefined;
    V.classList.toggle("alleen-foto", !heeft);
    if (heeft) {
      var x = Z.behandelingen[b];
      $("#vTitel").textContent = x.naam;
      $("#vMeta").textContent = euro(x.prijs) + "  ·  " + x.duur + " min" + (Z.prijzenVoorbeeld ? "  ·  voorbeeldprijs" : "");
      $("#vUitleg").textContent = x.tekst;
    } else { $("#vTitel").textContent = "Uit de stoel"; $("#vMeta").textContent = ""; $("#vUitleg").textContent = ""; }
    $("#vReserveer").textContent = heeft ? "Reserveer deze" : "Reserveer je stoel";
    $("#vDuimen").innerHTML = lijst.map(function (f, j) { return '<button type="button" class="v-duim" data-j="' + j + '" aria-label="Foto ' + (j + 1) + '"><img src="img/' + f + '.jpg" alt=""></button>'; }).join("");
    var meer = lijst.length > 1; $("#vVorige").hidden = !meer; $("#vVolgende").hidden = !meer;
    vToon(start || 0);
    V.hidden = false; document.documentElement.classList.add("venster-open");
    $(".venster-x", V).focus();
  }
  function vSluit() { V.hidden = true; document.documentElement.classList.remove("venster-open"); if (vTerug) vTerug.focus(); }
  V.addEventListener("click", function (e) {
    if (e.target.closest("[data-sluit]")) return vSluit();
    var d = e.target.closest(".v-duim"); if (d) vToon(+d.dataset.j);
  });
  $("#vVorige").addEventListener("click", function () { vToon(vI - 1); });
  $("#vVolgende").addEventListener("click", function () { vToon(vI + 1); });
  $("#vReserveer").addEventListener("click", function () {
    var r = $("#b" + vB); vSluit(); if (r) { r.checked = true; gaNaar(1); }
  });
  document.addEventListener("keydown", function (e) {
    if (V.hidden) return;
    if (e.key === "Escape") vSluit();
    else if (e.key === "ArrowRight") vToon(vI + 1);
    else if (e.key === "ArrowLeft") vToon(vI - 1);
    else if (e.key === "Tab") {
      var f = $$("button:not([hidden]),a[href]", V).filter(function (el) { return el.offsetParent !== null; });
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  var sx = null;
  $(".venster-beeld", V).addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  $(".venster-beeld", V).addEventListener("touchend", function (e) {
    if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 40) vToon(vI + (dx < 0 ? 1 : -1));
  });
  bord.addEventListener("click", function (e) {
    var a = e.target.closest("[data-kies]"); if (!a) return;
    e.preventDefault();
    var b = +a.dataset.kies; vOpen(Z.behandelingen[b].fotos || ["zaak-binnen"], 0, b);
  });
  var werkFotos = $$("[data-foto]").map(function (k) { return k.dataset.foto; });
  $$("[data-foto]").forEach(function (k, i) {
    if (INFO[k.dataset.foto] && !$("img", k).alt) $("img", k).alt = INFO[k.dataset.foto][0];
    k.addEventListener("click", function () { vOpen(werkFotos, i, null); });
  });
  /* Cadeaubonnen: vaste bedragen, aanvraag via WhatsApp */
  var bonnen = $("#bonnen");
  if (bonnen) {
    var BON = [["Knippen", 25, "Een verse coupe, klassiek of modern."], ["Knippen + baard", 38, "Haar en baard strak, in één keer."], ["Het hele ritueel", 48, "Knippen, baard, hete handdoek en kolonya."]];
    bonnen.innerHTML = BON.map(function (x, i) {
      return '<article class="bon' + (i === 2 ? ' bon-top' : '') + '"><div class="bon-kop"><span class="logo-o" aria-hidden="true"></span><small>Cadeaubon</small></div>' +
        '<h3>' + esc(x[0]) + '</h3><p>' + esc(x[2]) + '</p><div class="bon-voet"><b>' + euro(x[1]) + '</b><a class="knop knop-rood" href="#cadeau" data-bon="' + i + '">Bestel bon</a></div></article>';
    }).join("");
    bonnen.addEventListener("click", function (e) {
      var a = e.target.closest("[data-bon]"); if (!a) return; e.preventDefault();
      var x = BON[+a.dataset.bon], tekst = "Hoi Othman, ik wil graag een cadeaubon " + x[0] + " (" + euro(x[1]) + ") bestellen.";
      if (Z.whatsapp) window.open("https://wa.me/" + Z.whatsapp + "?text=" + encodeURIComponent(tekst), "_blank", "noopener");
      else alertLoos(a, tekst);
    });
  }
  function alertLoos(a, tekst) {
    var m = a.closest(".bon").querySelector(".bon-melding") || document.createElement("p");
    m.className = "bon-melding"; m.textContent = "Demo: dit bericht gaat straks via WhatsApp naar Othman: “" + tekst + "”";
    a.closest(".bon").appendChild(m);
  }
  var il = $("#instaLink"); if (il && Z.tiktok) { il.href = "https://www.tiktok.com/@" + Z.tiktok; il.rel = "noopener"; }

  /* Afspraak in drie stappen */
  var keuze = { b: null, dag: null, tijd: null };
  $("#kiesBehandeling").innerHTML = Z.behandelingen.map(function (b, i) {
    return '<div class="keuze"><input type="radio" name="behandeling" id="b' + i + '" value="' + i + '">' +
      '<label for="b' + i + '"><span><b>' + esc(b.naam) + "</b><small>" + b.duur + " min</small></span><span class=\"k-prijs\">" + euro(b.prijs) + "</span></label></div>";
  }).join("");

  function gaNaar(n) {
    $$(".stap").forEach(function (s) { s.hidden = +s.dataset.stap !== n; });
    $$("[data-stap-teller]").forEach(function (li) {
      var k = +li.dataset.stapTeller;
      li.className = k === n ? "actief" : k < n ? "klaar" : "";
      if (k === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
    if (n === 2) maakDagen();
    if (n === 3) samenvatting();
    var leg = $('.stap[data-stap="' + n + '"] legend');
    if (leg) { leg.tabIndex = -1; leg.focus({ preventScroll: true }); }
  }

  function gekozenBehandeling() {
    var r = $('input[name="behandeling"]:checked');
    return r ? Z.behandelingen[+r.value] : null;
  }

  function slots(datum, duur) {
    var t = Z.tijden[datum.getDay()]; if (!t) return [];
    var uit = [], nu = new Date(), start = minuten(t[0]), eind = minuten(t[1]);
    var isVandaag = datum.toDateString() === nu.toDateString();
    for (var m = start; m + duur <= eind; m += 30) {
      if (isVandaag && m <= nu.getHours() * 60 + nu.getMinutes() + 30) continue;
      uit.push(klok(m));
    }
    return uit;
  }

  function maakDagen() {
    var b = gekozenBehandeling(), box = $("#kiesDag"); box.innerHTML = "";
    var d = new Date(); d.setHours(0, 0, 0, 0);
    var eerste = null, teller = 0;
    for (var i = 0; i < 21 && teller < 12; i++) {
      var dag = new Date(d); dag.setDate(d.getDate() + i);
      if (!slots(dag, b.duur).length) continue;
      teller++;
      var knop = document.createElement("button");
      knop.type = "button"; knop.className = "dag"; knop.setAttribute("role", "radio");
      knop.dataset.datum = dag.toISOString();
      knop.innerHTML = "<small>" + (i === 0 ? "vandaag" : i === 1 ? "morgen" : DAGEN[dag.getDay()].slice(0, 2)) + "</small><b>" + dag.getDate() + "</b><small>" + MAANDEN[dag.getMonth()] + "</small>";
      knop.setAttribute("aria-label", DAGEN[dag.getDay()] + " " + dag.getDate() + " " + MAANDEN[dag.getMonth()]);
      box.appendChild(knop);
      if (!eerste) eerste = knop;
      if (keuze.dag && keuze.dag.toDateString() === dag.toDateString()) eerste = knop;
    }
    if (eerste) kiesDag(eerste);
  }
  function kiesDag(knop) {
    $$(".dag").forEach(function (k) { k.setAttribute("aria-checked", k === knop); k.tabIndex = k === knop ? 0 : -1; });
    var nieuweDag = new Date(knop.dataset.datum);
    if (!keuze.dag || keuze.dag.toDateString() !== nieuweDag.toDateString()) keuze.tijd = null;
    keuze.dag = nieuweDag;
    var lijst = slots(keuze.dag, gekozenBehandeling().duur);
    $("#kiesTijd").innerHTML = lijst.map(function (t) {
      return '<button type="button" class="tijd" role="radio" aria-checked="' + (t === keuze.tijd) + '">' + t + "</button>";
    }).join("") || '<p class="tijden-leeg">Geen tijden meer op deze dag.</p>';
  }
  $("#kiesDag").addEventListener("click", function (e) { var k = e.target.closest(".dag"); if (k) kiesDag(k); });
  $("#kiesTijd").addEventListener("click", function (e) {
    var k = e.target.closest(".tijd"); if (!k) return;
    keuze.tijd = k.textContent;
    $$(".tijd").forEach(function (t) { t.setAttribute("aria-checked", t === k); });
    $("#fout2").hidden = true;
  });
  $("#kiesBehandeling").addEventListener("change", function () { $("#fout1").hidden = true; });

  function datumTekst(d) { return DAGEN[d.getDay()] + " " + d.getDate() + " " + MAANDEN[d.getMonth()]; }
  function samenvatting() {
    var b = gekozenBehandeling();
    $("#samenvatting").innerHTML = "<dl><div><dt>Behandeling</dt><dd>" + esc(b.naam) + "</dd></div><div><dt>Wanneer</dt><dd>" +
      datumTekst(keuze.dag) + ", " + keuze.tijd + "</dd></div><div><dt>Prijs</dt><dd>" + euro(b.prijs) + "</dd></div></dl>";
  }

  $$("[data-verder]").forEach(function (k) {
    k.addEventListener("click", function () {
      var n = +k.dataset.verder;
      if (n === 2 && !gekozenBehandeling()) { $("#fout1").hidden = false; return; }
      if (n === 3 && (!keuze.dag || !keuze.tijd)) { $("#fout2").hidden = false; return; }
      gaNaar(n);
    });
  });
  $$("[data-terug]").forEach(function (k) { k.addEventListener("click", function () { gaNaar(+k.dataset.terug); }); });

  $("#boeker").addEventListener("submit", function (e) {
    e.preventDefault();
    var naam = $("#naam"), opm = $("#opmerking").value.trim();
    if (!naam.value.trim()) { $("#fout3").hidden = false; naam.setAttribute("aria-invalid", "true"); naam.focus(); return; }
    $("#fout3").hidden = true; naam.removeAttribute("aria-invalid");
    var b = gekozenBehandeling();
    var bericht = "Hoi Othman! Ik wil graag een afspraak maken.\n\n" +
      "Behandeling: " + b.naam + "\nWanneer: " + datumTekst(keuze.dag) + " om " + keuze.tijd +
      "\nNaam: " + naam.value.trim() + (opm ? "\nOpmerking: " + opm : "") + "\n\nKan dat?";
    var melding = $("#melding");
    if (Z.whatsapp) {
      window.open("https://wa.me/" + Z.whatsapp + "?text=" + encodeURIComponent(bericht), "_blank", "noopener");
      melding.innerHTML = "<strong>WhatsApp is geopend.</strong> Druk daar op verzenden. Je krijgt zo snel mogelijk antwoord.";
    } else {
      melding.innerHTML = "<strong>Voorbeeld: dit bericht gaat straks via WhatsApp naar Othman.</strong>\n\n" + esc(bericht);
    }
    melding.hidden = false;
  });

  /* Mobiel menu */
  var knop = $("#menuOpen"), menu = $("#menu");
  function zetMenu(open) { knop.setAttribute("aria-expanded", open); menu.classList.toggle("open", open); }
  knop.addEventListener("click", function () { zetMenu(knop.getAttribute("aria-expanded") !== "true"); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) zetMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") zetMenu(false); });

  /* Onderbalk pas tonen na de opening */
  var balk = $(".duimbalk"), held = $(".held");
  function balkCheck() { balk.classList.toggle("zicht", held.getBoundingClientRect().bottom < 80); }
  window.addEventListener("scroll", balkCheck, { passive: true }); balkCheck();

  /* Zacht in beeld komen bij scrollen */
  if (document.documentElement.classList.contains("anim")) {
    var io = new IntersectionObserver(function (items) {
      items.forEach(function (it) { if (it.isIntersecting) { it.target.classList.add("is-visible"); io.unobserve(it.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$(".reveal").forEach(function (el) { io.observe(el); });
  }

  /* Kop wordt slanker bij scrollen */
  var kop = $("#kop");
  function kopCheck() { kop.classList.toggle("klein", window.scrollY > 30); }
  window.addEventListener("scroll", kopCheck, { passive: true }); kopCheck();

  /* Reviews wisselen */
  var quotes = $$(".quote"), dots = $$(".qdot"), qi = 0, qTimer;
  function toonQuote(n) {
    qi = n;
    quotes.forEach(function (q, i) { q.classList.toggle("actief", i === n); q.setAttribute("aria-hidden", i !== n); });
    dots.forEach(function (d, i) { d.setAttribute("aria-pressed", i === n); });
  }
  dots.forEach(function (d, i) { d.addEventListener("click", function () { clearInterval(qTimer); toonQuote(i); }); });
  if (quotes.length > 1 && document.documentElement.classList.contains("anim")) {
    qTimer = setInterval(function () { toonQuote((qi + 1) % quotes.length); }, 7000);
  }
  toonQuote(0);

  /* Gegevens voor zoekmachines */
  var ld = { "@context": "https://schema.org", "@type": "HairSalon", name: Z.naam, priceRange: "€€" };
  if (adres) ld.address = { "@type": "PostalAddress", streetAddress: Z.straat, postalCode: Z.postcode, addressLocality: Z.plaats, addressCountry: "NL" };
  if (Z.telefoonLink) ld.telephone = Z.telefoonLink;
  if (!Z.tijdenVoorbeeld) ld.openingHoursSpecification = Object.keys(Z.tijden).filter(function (d) { return Z.tijden[d]; }).map(function (d) {
    return { "@type": "OpeningHoursSpecification", dayOfWeek: "https://schema.org/" + ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d], opens: Z.tijden[d][0], closes: Z.tijden[d][1] };
  });
  var s = document.createElement("script"); s.type = "application/ld+json"; s.textContent = JSON.stringify(ld);
  document.head.appendChild(s);
})();

/* ===== Afwerking: effecten (v10) ===== */
(function () {
  var html = document.documentElement, anim = html.classList.contains("anim");
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* Koppen woord voor woord */
  if (anim) {
    $$(".reveal h2").forEach(function (h) {
      if (h.dataset.gesplitst) return; h.dataset.gesplitst = "1";
      var i = 0;
      (function loop(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (n) {
          if (n.nodeType === 3) {
            var frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach(function (w) {
              if (!w) return;
              if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(" ")); return; }
              var o = document.createElement("span"); o.className = "w";
              var b = document.createElement("span"); b.textContent = w; b.style.setProperty("--i", i++);
              o.appendChild(b); frag.appendChild(o);
            });
            node.replaceChild(frag, n);
          } else if (n.nodeType === 1 && n.tagName !== "SMALL") loop(n);
        });
      })(h);
    });
  }

  /* Cijfers tellen op */
  function tel(el, doel, dec, duur) {
    var t0 = null, txt = el.firstChild;
    function stap(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / duur), e = 1 - Math.pow(1 - p, 3);
      txt.nodeValue = (doel * e).toFixed(dec).replace(".", ",");
      if (p < 1) requestAnimationFrame(stap);
    }
    requestAnimationFrame(stap);
  }
  if (anim && "IntersectionObserver" in window) {
    var tellers = $$(".feiten b, .cijfer").filter(function (el) {
      return el.firstChild && el.firstChild.nodeType === 3 && /^\d+(,\d+)?$/.test(el.firstChild.nodeValue.trim());
    });
    var io = new IntersectionObserver(function (items) {
      items.forEach(function (it) {
        if (!it.isIntersecting) return; io.unobserve(it.target);
        var v = it.target.firstChild.nodeValue.trim(), dec = v.indexOf(",") > -1 ? 1 : 0;
        tel(it.target, parseFloat(v.replace(",", ".")), dec, v.length > 3 ? 1600 : 1400);
      });
    }, { threshold: .6 });
    tellers.forEach(function (el) { io.observe(el); });
  }

  /* Voortgangslijn, menu verbergen bij omlaag scrollen, diepte in hoofdfoto */
  var kop = $("#kop"), lijn = document.createElement("span");
  lijn.className = "voortgang"; lijn.setAttribute("aria-hidden", "true"); kop.appendChild(lijn);
  var vorige = window.scrollY, heldImg = $(".held-beeld img"), menu = $("#menu"), tik = false;
  function opScroll() {
    var y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
    lijn.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
    var open = menu && menu.classList.contains("open");
    if (!open && y > 500 && y > vorige + 4) kop.classList.add("verstopt");
    if (y < vorige - 4 || y < 500 || open) kop.classList.remove("verstopt");
    vorige = y;
    if (anim && heldImg && y < window.innerHeight * 1.2) heldImg.style.setProperty("--py", (y * 0.12).toFixed(1) + "px");
    tik = false;
  }
  window.addEventListener("scroll", function () { if (!tik) { tik = true; requestAnimationFrame(opScroll); } }, { passive: true });
  opScroll();

  /* Foto's zacht laten verschijnen als ze geladen zijn */
  $$("img[loading=lazy]").forEach(function (img) {
    if (img.complete) return;
    img.classList.add("laadt");
    img.addEventListener("load", function () { img.classList.remove("laadt"); });
  });

  /* Venster: zachte overgang tussen foto's */
  var vf = $("#vFoto");
  if (vf && "MutationObserver" in window) {
    new MutationObserver(function () { vf.classList.remove("wissel"); void vf.offsetWidth; vf.classList.add("wissel"); })
      .observe(vf, { attributes: true, attributeFilter: ["src"] });
  }
})();
