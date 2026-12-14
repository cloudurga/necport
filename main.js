(function () {
  "use strict";
  var D = window.PORTFOLIO;
  if (!D) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };

  function h(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }

  /* ---------- nav ---------- */
  var sections = [
    ["about", "About"], ["experience", "Experience"], ["work", "Work"],
    ["skills", "Skills"], ["training", "Teaching"], ["contact", "Contact"]
  ];
  var nav = $("nav");
  sections.forEach(function (s) {
    nav.appendChild(h("a", { href: "#" + s[0], "data-id": s[0], text: s[1] }));
  });
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        nav.querySelectorAll("a").forEach(function (a) {
          a.classList.toggle("on", a.dataset.id === e.target.id);
        });
      }
    });
  }, { rootMargin: "-35% 0px -60% 0px" });
  sections.forEach(function (s) { var el = $(s[0]); if (el) spy.observe(el); });

  /* ---------- theme ---------- */
  var themeBtn = $("themeBtn"), themeIcon = $("themeIcon");
  var MOON = "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z";
  var SUN = "M12 4.5a1 1 0 0 1-1-1V2a1 1 0 1 1 2 0v1.5a1 1 0 0 1-1 1zm0 15a1 1 0 0 1 1 1V22a1 1 0 1 1-2 0v-1.5a1 1 0 0 1 1-1zM4.5 12a1 1 0 0 1-1 1H2a1 1 0 1 1 0-2h1.5a1 1 0 0 1 1 1zm15 0a1 1 0 0 1 1-1H22a1 1 0 1 1 0 2h-1.5a1 1 0 0 1-1-1zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z";
  function paintTheme() {
    var dark = document.documentElement.dataset.theme === "dark";
    themeIcon.setAttribute("d", dark ? SUN : MOON);
    themeBtn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  }
  themeBtn.addEventListener("click", function () {
    var next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
    paintTheme();
  });
  paintTheme();

  /* ---------- rotating role ---------- */
  var rotor = $("rotor"), ri = 0;
  if (!reduce && D.rotatingRoles.length > 1) {
    setInterval(function () {
      rotor.classList.add("out");
      setTimeout(function () {
        ri = (ri + 1) % D.rotatingRoles.length;
        rotor.textContent = D.rotatingRoles[ri];
        rotor.classList.remove("out");
      }, 260);
    }, 2600);
  }

  /* ---------- approach pipeline ---------- */
  var tabs = $("pipeTabs"), panel = $("pipePanel"), pipe = $("pipe"), fill = $("pipeFill");
  var cur = 0, auto = null;
  D.approach.forEach(function (s, i) {
    var b = h("button", { type: "button", role: "tab", id: "tab" + i, "aria-controls": "pipePanel" }, [
      h("i", { text: String(i + 1) }), h("span", { text: s.name })
    ]);
    b.addEventListener("click", function () { stopAuto(); select(i); });
    b.addEventListener("keydown", function (e) {
      var n = null;
      if (e.key === "ArrowRight") n = Math.min(i + 1, D.approach.length - 1);
      if (e.key === "ArrowLeft") n = Math.max(i - 1, 0);
      if (n !== null) { e.preventDefault(); stopAuto(); select(n); $("tab" + n).focus(); }
    });
    tabs.appendChild(b);
  });
  function select(i) {
    cur = i;
    var bs = tabs.querySelectorAll("button");
    bs.forEach(function (b, j) {
      b.setAttribute("aria-selected", j === i ? "true" : "false");
      b.setAttribute("tabindex", j === i ? "0" : "-1");
      b.classList.toggle("done", j < i);
    });
    pipe.style.setProperty("--i", i);
    panel.setAttribute("aria-labelledby", "tab" + i);
    panel.innerHTML = "";
    panel.appendChild(h("h3", { text: D.approach[i].title }));
    panel.appendChild(h("p", { text: D.approach[i].text }));
  }
  function stopAuto() { if (auto) { clearInterval(auto); auto = null; } }
  select(0);
  // One guided walkthrough when the section first scrolls into view, then it stays put.
  if (!reduce) {
    var seen = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) {
        seen.disconnect();
        auto = setInterval(function () {
          if (cur >= D.approach.length - 1) { stopAuto(); return; }
          select(cur + 1);
        }, 2600);
      }
    }, { threshold: 0.6 });
    seen.observe(pipe);
  }

  /* ---------- facts ---------- */
  D.facts.forEach(function (f) {
    $("facts").appendChild(h("div", {}, [h("dt", { text: f[0] }), h("dd", { text: f[1] })]));
  });

  /* ---------- experience ---------- */
  D.experience.forEach(function (x) {
    var li = h("li", {}, [h("h3", { text: x.role }), h("p", { class: "org", text: x.org })]);
    if (x.period) li.appendChild(h("p", { class: "when", text: x.period }));
    li.appendChild(h("p", { class: "txt", text: x.text }));
    $("timeline").appendChild(li);
  });

  /* ---------- work + filter ---------- */
  var tagSet = ["All"];
  D.work.forEach(function (w) { w.tags.forEach(function (t) { if (tagSet.indexOf(t) < 0) tagSet.push(t); }); });
  var items = [];
  D.work.forEach(function (w) {
    var li = h("li", {}, [h("p", { class: "kind", text: w.kind }), h("h3", { text: w.title }), h("p", { text: w.text })]);
    if (w.link) li.appendChild(h("a", { href: w.link, target: "_blank", rel: "noopener", text: "View project" }));
    li.dataset.tags = w.tags.join("|");
    items.push(li);
    $("workList").appendChild(li);
  });
  tagSet.forEach(function (t, i) {
    var b = h("button", { type: "button", class: "chip", "aria-pressed": i === 0 ? "true" : "false", text: t });
    b.addEventListener("click", function () {
      $("filters").querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", c === b ? "true" : "false"); });
      items.forEach(function (li) {
        li.hidden = !(t === "All" || li.dataset.tags.split("|").indexOf(t) >= 0);
      });
    });
    $("filters").appendChild(b);
  });

  /* ---------- skills ---------- */
  D.skills.forEach(function (g) {
    var tags = h("div", { class: "tags" }, g[1].map(function (s) { return h("span", { text: s }); }));
    $("skillList").appendChild(h("div", { class: "skill-row" }, [h("h3", { text: g[0] }), tags]));
  });

  /* ---------- training / stats ---------- */
  $("trainIntro").textContent = D.training.intro;
  var counters = [];
  D.training.stats.forEach(function (s) {
    var b = h("b", { text: reduce ? s.value + s.suffix : "0" + s.suffix });
    counters.push({ el: b, s: s });
    $("stats").appendChild(h("div", { class: "stat" }, [b, h("span", { text: s.label })]));
  });
  if (!reduce) {
    var cObs = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      cObs.disconnect();
      var t0 = performance.now(), dur = 1100;
      (function tick(now) {
        var p = Math.min((now - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
        counters.forEach(function (c) { c.el.textContent = Math.round(c.s.value * e) + c.s.suffix; });
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }, { threshold: 0.5 });
    cObs.observe($("stats"));
  }
  D.training.clients.forEach(function (c) { $("clients").appendChild(h("li", { text: c })); });

  /* ---------- credentials ---------- */
  D.credentials.forEach(function (c) {
    var right = h("span", { text: c.note ? c.by + ", " + c.note : c.by });
    $("creds").appendChild(h("li", {}, [h("b", { text: c.title }), right]));
  });

  /* ---------- contact ---------- */
  var C = D.contact, box = $("contactLinks");
  if (C.email) {
    var cb = h("button", { type: "button", text: "Email " + C.email });
    cb.addEventListener("click", function () {
      var done = function () { cb.textContent = "Email copied"; setTimeout(function () { cb.textContent = "Email " + C.email; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(C.email).then(done, function () { location.href = "mailto:" + C.email; });
      else location.href = "mailto:" + C.email;
    });
    box.appendChild(cb);
  }
  [["linkedin", "LinkedIn"], ["github", "GitHub"], ["website", "AITrustED"]].forEach(function (p) {
    if (C[p[0]]) box.appendChild(h("a", { href: C[p[0]], target: "_blank", rel: "noopener", text: p[1] }));
  });
  if (!box.children.length) $("contact").style.display = "none";

  $("year").textContent = "\u00A9 " + new Date().getFullYear();
})();
