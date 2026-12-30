/* Crumb & Cloud: concept site by Ember Codes. No libraries. */
(function () {
  "use strict";
  var q = function (s, r) { return (r || document).querySelector(s); };
  var qa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var INK = "#4A2E2A";
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function inr(n) { return "₹" + Math.round(n).toLocaleString("en-IN"); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function dayLabel(d, i) { return (i === 0 ? "Today, " : i === 1 ? "Tomorrow, " : DAYS[d.getDay()] + ", ") + d.getDate() + " " + MON[d.getMonth()]; }
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function addDays(n) { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; }
  var params = new URLSearchParams(location.search);
  var MENU = JSON.parse(q("#menu-data").textContent);

  /* menu toggle */
  var mb = q(".menu-btn"), nav = q("#nav");
  if (mb) mb.addEventListener("click", function () { var o = nav.classList.toggle("open"); mb.setAttribute("aria-expanded", o ? "true" : "false"); mb.textContent = o ? "Close" : "Menu"; });

  /* bag */
  var bag = store("cc-bag") || [];
  function saveBag() { store("cc-bag", bag); count(); }
  function count() {
    var n = bag.reduce(function (s, i) { return s + i.qty; }, 0);
    qa(".bag-count").forEach(function (b) { b.textContent = n; });
    var bb = q(".bag-btn"); if (bb) bb.setAttribute("aria-label", "Your pickup bag, " + n + (n === 1 ? " item" : " items"));
  }
  var toast = q(".toast"), tt;
  function say(msg) { toast.textContent = msg; toast.classList.add("show"); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("show"); }, 2400); }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-add]"); if (!b) return;
    var id = b.dataset.add, m = MENU[id], ex = bag.filter(function (i) { return i.id === id; })[0];
    if (ex) ex.qty++; else bag.push({ id: id, name: m.name, price: m.price, qty: 1 });
    saveBag(); b.classList.add("done"); b.firstChild.textContent = "Added"; say(m.name + " added to your bag");
    setTimeout(function () { b.classList.remove("done"); b.firstChild.textContent = "Add"; }, 1600);
  });
  count();

  /* open now */
  qa("#open-badge").forEach(function (el) {
    var now = new Date(), d = now.getDay(), h = now.getHours() + now.getMinutes() / 60;
    var open = d === 0 ? [12, 18] : d === 6 ? [7, 20] : [8, 20], isOpen = h >= open[0] && h < open[1];
    var fmt = function (x) { return (x > 12 ? x - 12 : x) + (x >= 12 ? " pm" : " am"); };
    el.classList.toggle("closed", !isOpen);
    q("span", el).textContent = (isOpen ? "Open now · until " + fmt(open[1]) : "Closed now · " + (h < open[0] ? "opens at " + fmt(open[0]) : "opens tomorrow"));
  });
  var hrs = q("#hours");
  if (hrs) { var r = q('tr[data-day="' + new Date().getDay() + '"]', hrs); if (r) { r.classList.add("today"); q("th", r).insertAdjacentHTML("beforeend", " (today)"); } }

  /* menu filters */
  var mg = q("#menu-grid");
  if (mg) {
    var cat = params.get("cat") || "all";
    function apply() {
      var diets = qa(".diet-filter input:checked").map(function (i) { return i.value; }), n = 0;
      qa(".bake", mg).forEach(function (c) {
        var have = c.dataset.diet.split(" ");
        var ok = (cat === "all" || c.dataset.cat === cat) && diets.every(function (d) { return have.indexOf(d) > -1; });
        c.hidden = !ok; if (ok) n++;
      });
      q("#menu-empty").hidden = n > 0; q("#menu-count").textContent = n + " items shown";
      qa(".tabs button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.cat === cat ? "true" : "false"); });
    }
    qa(".tabs button").forEach(function (b) { b.addEventListener("click", function () { cat = b.dataset.cat; apply(); }); });
    qa(".diet-filter input").forEach(function (i) { i.addEventListener("change", apply); });
    if (cat !== "all") apply();
  }

  /* cake builder */
  var cf = q("#cake");
  if (cf) {
    var C = JSON.parse(q("#cake-data").textContent), svg = q("#cake-svg");
    var days = [];
    for (var i = 2; i < 16; i++) days.push(addDays(i));
    q("#cake-day").innerHTML = days.map(function (d, k) { return '<option value="' + k + '">' + DAYS[d.getDay()] + ", " + d.getDate() + " " + MON[d.getMonth()] + "</option>"; }).join("");
    function val(n) { var r = q('input[name="' + n + '"]:checked', cf); return r ? r.value : null; }
    function tops() { return qa('input[name="top"]:checked', cf).map(function (i) { return i.value; }); }
    function draw() {
      var s = C.sizes[val("size")], shape = val("shape"), fr = C.frosting[val("frosting")].color, sp = C.flavours[val("flavour")].color, t = tops();
      var tiers = s.tiers, baseW = 150 + s.kg * 40, h = tiers === 1 ? (s.kg < 1 ? 70 : 96) : 74, out = "", y = 300, x0, w, k;
      out += '<ellipse cx="200" cy="306" rx="' + (baseW / 2 + 40) + '" ry="16" fill="#fff" stroke="' + INK + '" stroke-width="3"/>';
      var topY = 0, topW = 0;
      for (k = 0; k < tiers; k++) {
        w = baseW - k * 58; x0 = 200 - w / 2; y -= h;
        if (shape === "square") {
          out += '<rect x="' + x0 + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fr + '" stroke="' + INK + '" stroke-width="3"/>';
          out += '<path d="M' + x0 + " " + y + " l18 -14 h" + w + " l-18 14z\" fill=\"" + fr + '" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>';
          out += '<path d="M' + (x0 + w) + " " + y + " l18 -14 v" + h + " l-18 14z\" fill=\"" + fr + '" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round" opacity=".85"/>';
        } else {
          out += '<path d="M' + x0 + " " + y + " v" + h + " a" + w / 2 + " 12 0 0 0 " + w + " 0 v-" + h + '" fill="' + fr + '" stroke="' + INK + '" stroke-width="3"/>';
          out += '<ellipse cx="200" cy="' + y + '" rx="' + w / 2 + '" ry="12" fill="' + fr + '" stroke="' + INK + '" stroke-width="3"/>';
        }
        out += '<path d="M' + (x0 + 4) + " " + (y + h * 0.55) + " h" + (w - 8) + '" stroke="' + sp + '" stroke-width="7" stroke-linecap="round" opacity=".9"/>';
        if (t.indexOf("drip") > -1) {
          var d = "M" + x0 + " " + y + " ";
          for (var j = 0; j <= 8; j++) { var xx = x0 + (w / 8) * j; d += "L" + xx + " " + (y + (j % 2 ? 22 : 10)) + " "; }
          out += '<path d="' + d + "L" + (x0 + w) + " " + y + 'Z" fill="#6B3E26" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>';
        }
        if (t.indexOf("sprinkles") > -1) {
          var cols = ["#E0566F", "#5AB0E0", "#F5C842", "#6FCF97", "#9B7BE0"];
          for (var p = 0; p < 9 + k * 2; p++) { var sx = x0 + 14 + ((p * 37 + k * 11) % (w - 28)), sy = y + 16 + ((p * 23) % (h - 30)); out += '<path d="M' + sx + " " + sy + " l6 " + (p % 2 ? 4 : -4) + '" stroke="' + cols[p % 5] + '" stroke-width="4" stroke-linecap="round"/>'; }
        }
        topY = y; topW = w;
      }
      if (shape === "heart") out += '<path d="M200 ' + (topY - 2) + ' c-10 -16 -34 -6 -22 10 l22 18 l22 -18 c12 -16 -12 -26 -22 -10z" fill="#E0566F" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>';
      if (t.indexOf("berries") > -1) for (var b = -2; b <= 2; b++) if (shape !== "heart" || Math.abs(b) > 0) out += '<path d="M' + (200 + b * (topW / 6)) + " " + (topY - 4) + ' q-9 -2 -8 -12 q8 -6 16 0 q1 10 -8 12z" fill="#E0566F" stroke="' + INK + '" stroke-width="2.5"/>';
      if (t.indexOf("flowers") > -1) [-1, 1].forEach(function (f) { var fx = 200 + f * (topW / 2 - 14), fy = topY + 30; out += '<g fill="#fff" stroke="' + INK + '" stroke-width="2">' + [0, 72, 144, 216, 288].map(function (a) { var r = a * Math.PI / 180; return '<circle cx="' + (fx + Math.cos(r) * 8) + '" cy="' + (fy + Math.sin(r) * 8) + '" r="6"/>'; }).join("") + '</g><circle cx="' + fx + '" cy="' + fy + '" r="5" fill="#F5C842" stroke="' + INK + '" stroke-width="2"/>'; });
      if (t.indexOf("candles") > -1) [-1, 0, 1].forEach(function (c) { var cx = 200 + c * 26 + (shape === "heart" && c === 0 ? 36 : 0); out += '<rect x="' + (cx - 4) + '" y="' + (topY - 40) + '" width="8" height="32" rx="2" fill="#D6CEF5" stroke="' + INK + '" stroke-width="2.5"/><path d="M' + cx + " " + (topY - 56) + " q7 8 0 14 q-7 -6 0 -14z\" fill=\"#F5A445\" stroke=\"" + INK + '" stroke-width="2"/>'; });
      var msg = cf.msg.value.trim();
      if (msg) { var pw = Math.min(baseW - 30, 26 + msg.length * 8.6); out += '<rect x="' + (200 - pw / 2) + '" y="' + (300 - h * 0.5 - 2) + '" width="' + pw + '" height="28" rx="8" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/><text x="200" y="' + (300 - h * 0.5 + 17) + '" text-anchor="middle" font-family="Grandstander, cursive" font-weight="800" font-size="15" fill="' + INK + '">' + esc(msg) + "</text>"; }
      svg.innerHTML = out;
      var top = Math.min(topY - (t.indexOf("candles") > -1 ? 70 : 40), 60), vh = 340 - top, vw = vh * 400 / 340;
      svg.setAttribute("viewBox", (200 - vw / 2) + " " + top + " " + vw + " " + vh);
      svg.setAttribute("aria-label", "Drawing of your cake: " + s.label + ", " + C.shapes[shape].label.toLowerCase() + ", " + C.frosting[val("frosting")].label.toLowerCase() + " frosting" + (t.length ? ", with " + t.map(function (x) { return C.toppings[x].label.toLowerCase(); }).join(", ") : "") + (msg ? ", saying " + msg : ""));
    }
    function price() {
      var s = C.sizes[val("size")], f = C.flavours[val("flavour")];
      var p = s.price + f.add * s.kg + C.shapes[val("shape")].price + (cf.eggless.checked ? C.eggless * s.kg : 0) + tops().reduce(function (a, k) { return a + C.toppings[k].price; }, 0);
      q("#cake-price").textContent = inr(p); q("#cake-serves").textContent = s.label + " · " + s.serves; return p;
    }
    function upd() { draw(); price(); }
    cf.addEventListener("input", upd); cf.addEventListener("change", upd); upd();
    q("#cake-add").addEventListener("click", function () {
      var p = price(), s = C.sizes[val("size")], d = days[+cf.day.value];
      var name = s.label + " " + C.flavours[val("flavour")].label.replace(/^(Vanilla|Dark|Red|Coffee|Black)/, function (w) { return w.toLowerCase(); }) + " cake" + (cf.eggless.checked ? " (eggless)" : "");
      bag.push({ id: "cake-" + Date.now(), name: name, price: p, qty: 1, cake: true, day: iso(d), time: cf.time.value, note: (cf.msg.value.trim() ? "“" + cf.msg.value.trim() + "”, " : "") + C.frosting[val("frosting")].label.toLowerCase() + " frosting" });
      saveBag(); say("Cake added. Pickup " + DAYS[d.getDay()] + " " + cf.time.value);
      q("#cake-err").textContent = "";
    });
  }

  /* pickup order */
  var pf = q("#pickup");
  if (pf) {
    function renderBag() {
      var list = q("#bag-list"), tot = 0, n = 0;
      list.innerHTML = bag.map(function (it, k) {
        tot += it.price * it.qty; n += it.qty;
        return "<li><div><b>" + esc(it.name) + "</b>" + (it.note ? "<small>" + esc(it.note) + "</small>" : "<small>" + inr(it.price) + " each</small>") + '</div><div class="qty"><button type="button" data-q="-1" data-k="' + k + '" aria-label="One fewer ' + esc(it.name) + '">−</button><output>' + it.qty + '</output><button type="button" data-q="1" data-k="' + k + '" aria-label="One more ' + esc(it.name) + '">+</button></div><b>' + inr(it.price * it.qty) + "</b></li>";
      }).join("");
      q("#bag-empty").hidden = bag.length > 0; q("#bag-totals").hidden = !bag.length; pf.hidden = !bag.length;
      q("#t-items").textContent = n; q("#t-total").textContent = inr(tot);
      return tot;
    }
    q("#bag-list").addEventListener("click", function (e) {
      var b = e.target.closest("[data-q]"); if (!b) return;
      var it = bag[+b.dataset.k]; it.qty += +b.dataset.q; if (it.qty <= 0) bag.splice(+b.dataset.k, 1);
      saveBag(); renderBag(); days();
    });
    var dayList = [];
    function days() {
      var cake = bag.filter(function (i) { return i.cake; }).map(function (i) { return i.day; }).sort().pop(), now = new Date(), start = now.getHours() >= 19 ? 1 : 0;
      dayList = []; for (var i = start; i < 8; i++) { var d = addDays(i); if (!cake || iso(d) >= cake) dayList.push([d, i]); }
      var keep = pf.day.value;
      pf.day.innerHTML = dayList.map(function (x, k) { return '<option value="' + k + '">' + dayLabel(x[0], x[1]) + "</option>"; }).join("");
      if (keep && +keep < dayList.length) pf.day.value = keep;
      q("#p-day-note").textContent = cake ? "Your cake needs two days, so the earliest pickup is shown first." : "";
      slots();
    }
    function slots() {
      var x = dayList[+pf.day.value], d = x[0], sun = d.getDay() === 0, from = sun ? 12 : 8, to = sun ? 17.5 : 19.5, now = new Date(), html = "";
      for (var t = from; t <= to; t += 0.5) {
        var hh = Math.floor(t), mm = t % 1 ? "30" : "00", lab = ((hh + 11) % 12 + 1) + ":" + mm + (hh >= 12 ? " pm" : " am");
        var past = x[1] === 0 && (hh + (t % 1) * 1) <= now.getHours() + now.getMinutes() / 60 + 0.25, full = (d.getDate() * 5 + t * 2) % 7 === 0;
        html += '<label><input type="radio" name="slot" value="' + lab + '"' + (past || full ? " disabled" : "") + "><span>" + lab + (full && !past ? "<small>Full</small>" : "") + "</span></label>";
      }
      q("#p-slots").innerHTML = html;
    }
    pf.day.addEventListener("change", slots);
    renderBag(); if (bag.length) days();
    pf.addEventListener("submit", function (e) {
      e.preventDefault();
      var s = q('input[name="slot"]:checked', pf);
      q("#p-slot-err").textContent = s ? "" : "Choose a time slot.";
      q("#p-name-err").textContent = pf.name.value.trim().length > 1 ? "" : "Please add your name.";
      q("#p-phone-err").textContent = /^[0-9 +-]{10,15}$/.test(pf.phone.value.trim()) ? "" : "Enter a 10-digit mobile number.";
      if (!s) return (q("#p-slots input:not(:disabled)") || pf.day).focus();
      if (q("#p-name-err").textContent) return pf.name.focus();
      if (q("#p-phone-err").textContent) return pf.phone.focus();
      var tot = renderBag(), x = dayList[+pf.day.value], box = q("#order-ok"), num = "CC-" + (1200 + Math.floor(Math.random() * 700));
      q(".num", box).textContent = num;
      q(".ok-text", box).textContent = "Thank you, " + pf.name.value.trim().split(" ")[0] + ". Pick up " + dayLabel(x[0], x[1]) + " at " + s.value + ". Pay " + inr(tot) + " at the counter. This is a concept site, so nothing was sent.";
      bag = []; saveBag();
      q(".order > .card").hidden = true; pf.hidden = true; box.hidden = false; box.focus();
    });
  }

  /* classes */
  var cform = q("#class-form");
  if (cform) {
    var WD = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 }, seats = 1, left = {};
    qa(".class").forEach(function (c, k) {
      var d = addDays(1); while (d.getDay() !== WD[c.dataset.day]) d.setDate(d.getDate() + 1);
      var cap = +c.dataset.cap, taken = Math.min(cap - 1, (d.getDate() * 3 + k * 2) % cap + 2);
      left[c.dataset.class] = cap - taken;
      q(".next-date", c).textContent = DAYS[d.getDay()] + ", " + d.getDate() + " " + MON[d.getMonth()];
      q(".seats i", c).style.width = (taken / cap * 100) + "%";
      q(".seat-text", c).textContent = (cap - taken) + " of " + cap + " seats left";
      c.dataset.date = q(".next-date", c).textContent;
    });
    function total() {
      var o = cform.cls.selectedOptions[0], max = left[cform.cls.value];
      seats = Math.max(1, Math.min(max, seats)); q("#cf-seats").textContent = seats;
      q("#cf-total").textContent = seats + (seats === 1 ? " seat" : " seats") + " · " + inr(seats * +o.dataset.price);
      var c = q('.class[data-class="' + cform.cls.value + '"]'); q("#cf-sub").textContent = c.dataset.date + ", " + max + " seats left.";
    }
    qa(".pick-class").forEach(function (b) { b.addEventListener("click", function () { cform.cls.value = b.dataset.pick; total(); cform.scrollIntoView({ behavior: "smooth", block: "start" }); q("#cf-title").focus({ preventScroll: true }); }); });
    qa("[data-seat]").forEach(function (b) { b.addEventListener("click", function () { seats += +b.dataset.seat; total(); }); });
    cform.cls.addEventListener("change", total); total();
    cform.addEventListener("submit", function (e) {
      e.preventDefault();
      q("#cf-name-err").textContent = cform.name.value.trim().length > 1 ? "" : "Please add your name.";
      q("#cf-phone-err").textContent = /^[0-9 +-]{10,15}$/.test(cform.phone.value.trim()) ? "" : "Enter a 10-digit mobile number.";
      if (q("#cf-name-err").textContent) return cform.name.focus();
      if (q("#cf-phone-err").textContent) return cform.phone.focus();
      var box = q("#class-ok"), c = q('.class[data-class="' + cform.cls.value + '"]');
      q(".num", box).textContent = seats + (seats === 1 ? " seat" : " seats");
      q(".ok-text", box).textContent = cform.cls.selectedOptions[0].textContent + ", " + c.dataset.date + ". See you there, " + cform.name.value.trim().split(" ")[0] + ". Pay on the day. This is a concept site, so nothing was sent.";
      cform.hidden = true; box.hidden = false; box.focus();
    });
  }
})();
