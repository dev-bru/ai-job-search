/* Job search findings. Reads window.JOB_DATA (dashboard/data.js, written by tools/jobs_db.py export).
   Read-only view: filters, sort, search, detail pane, scrape history. All data goes in as text, never HTML. */
(function () {
  "use strict";

  var DATA = window.JOB_DATA;
  var $ = function (id) { return document.getElementById(id); };
  var SVG = "http://www.w3.org/2000/svg";

  if (!DATA) {
    var n = $("notice");
    n.hidden = false;
    n.textContent = "No data yet. Run: python tools/jobs_db.py export (or record a scrape run), then reload this page.";
    return;
  }

  if (DATA.sample) {
    $("notice").hidden = false;
    $("notice").textContent = "These are made-up sample jobs. Record a search with tools/jobs_db.py to see your own (docs/playbook/dashboard.md).";
  }
  var BANDS = window.JOB_BANDS || {};  // labels for pay bands A, B and C, from bands.js

  /* ---------- helpers ---------- */
  function h(tag, props) {
    var el = document.createElement(tag);
    if (props) Object.keys(props).forEach(function (k) {
      if (k === "class") el.className = props[k];
      else if (k === "text") el.textContent = props[k];
      else if (props[k] !== null && props[k] !== undefined) el.setAttribute(k, props[k]);
    });
    (function add(list) {
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (c === null || c === undefined || c === false) continue;
        if (Array.isArray(c)) add(c);
        else el.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
      }
    })(Array.prototype.slice.call(arguments, 2));
    return el;
  }
  function arrowIcon() {
    var s = document.createElementNS(SVG, "svg");
    s.setAttribute("viewBox", "0 0 16 16"); s.setAttribute("aria-hidden", "true");
    var p = document.createElementNS(SVG, "path");
    p.setAttribute("d", "M5 11L11 5M6 5h5v5");
    p.setAttribute("fill", "none"); p.setAttribute("stroke", "currentColor");
    p.setAttribute("stroke-width", "1.6"); p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round");
    s.appendChild(p);
    return s;
  }
  function fmtDate(d, withYear) {
    if (!d) return "";
    var dt = new Date(String(d).slice(0, 10) + "T00:00:00");
    if (isNaN(dt)) return d;
    var o = { day: "numeric", month: "short" };
    if (withYear || dt.getFullYear() !== new Date().getFullYear()) o.year = "numeric";
    return dt.toLocaleDateString("en-GB", o);
  }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

  /* ---------- model ---------- */
  var FIT_RANK = { high: 0, medium: 1, low: 2 };
  var CLOSED = { skipped: 1, dismissed: 1, rejected: 1 };
  var ACTED = { applied: 1, interview: 1, offer: 1 };  // already sent: not "to do", so hidden from the Open view
  var jobs = DATA.jobs.slice();
  var runs = DATA.runs.slice();

  function bandKey(j) {
    if (j.band === "A") return "A";
    if (j.band === "B") return "B";
    if (j.band === "A/B") return "AB";
    if (j.band === "C") return "C";
    return "other";
  }
  function bandLabelFor(k) { return BANDS[k] ? k + " " + BANDS[k] : k; }
  function matchesBand(j, f) {
    if (f === "all") return true;
    var k = bandKey(j);
    if (f === "A") return k === "A" || k === "AB";
    if (f === "B") return k === "B" || k === "AB";
    if (f === "C") return k === "C";
    return k === "other";
  }

  var state = {
    fit: "all", band: "all", status: "open", portal: "all", run: "all",
    sort: "fit", q: "", selected: null, view: "jobs"
  };

  var portals = Array.from(new Set(jobs.map(function (j) { return j.portal; }).filter(Boolean))).sort();
  var statuses = Array.from(new Set(jobs.map(function (j) { return j.status; }).filter(Boolean)));

  function passes(j, skip) {
    if (skip !== "fit" && state.fit !== "all" && j.fit !== state.fit) return false;
    if (skip !== "band" && !matchesBand(j, state.band)) return false;
    if (skip !== "status") {
      if (state.status === "open" && (CLOSED[j.status] || ACTED[j.status])) return false;
      if (state.status !== "open" && state.status !== "all" && j.status !== state.status) return false;
    }
    if (state.portal !== "all" && j.portal !== state.portal) return false;
    if (state.run !== "all" && (j.runs || []).indexOf(Number(state.run)) === -1) return false;
    if (state.q) {
      var hay = [j.title, j.company, j.location, j.experience_asked, j.company_notes].join(" ").toLowerCase();
      if (hay.indexOf(state.q.toLowerCase()) === -1) return false;
    }
    return true;
  }
  function visible() {
    var out = jobs.filter(function (j) { return passes(j); });
    var s = state.sort;
    out.sort(function (a, b) {
      if (s === "fit") {
        var ca = CLOSED[a.status] || ACTED[a.status] ? 1 : 0, cb = CLOSED[b.status] || ACTED[b.status] ? 1 : 0;
        if (ca !== cb) return ca - cb;
        var sa = a.score != null ? a.score : -1, sb = b.score != null ? b.score : -1;
        if (sa !== sb) return sb - sa;
        var d = (FIT_RANK[a.fit] != null ? FIT_RANK[a.fit] : 9) - (FIT_RANK[b.fit] != null ? FIT_RANK[b.fit] : 9);
        if (d) return d;
        return String(b.posted_date || "").localeCompare(String(a.posted_date || ""));
      }
      if (s === "posted") return String(b.posted_date || "").localeCompare(String(a.posted_date || ""));
      if (s === "seen") return String(b.first_seen || "").localeCompare(String(a.first_seen || ""));
      return String(a.company || "").localeCompare(String(b.company || ""));
    });
    return out;
  }

  /* ---------- controls ---------- */
  function segment(name, label, options) {
    var fs = h("fieldset", { class: "seg" }, h("legend", { text: label }));
    var row = h("div", { class: "seg-row" });
    options.forEach(function (o) {
      var input = h("input", { type: "radio", name: name, value: o.value });
      if (state[name] === o.value) input.checked = true;
      input.addEventListener("change", function () { state[name] = o.value; render(); });
      var span = h("span", null, o.label, o.count != null ? h("small", { text: String(o.count) }) : null);
      row.appendChild(h("label", null, input, span));
    });
    fs.appendChild(row);
    return fs;
  }
  function selectField(id, label, options, key, grow) {
    var sel = h("select", { id: id });
    options.forEach(function (o) {
      var opt = h("option", { value: o.value, text: o.label });
      if (String(state[key]) === String(o.value)) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener("change", function () { state[key] = sel.value; render(); });
    return h("div", { class: "field" + (grow ? " grow" : "") }, h("label", { for: id, text: label }), sel);
  }
  function countWhere(skip, test) {
    return jobs.filter(function (j) { return passes(j, skip) && test(j); }).length;
  }

  function renderControls() {
    var c = $("controls");
    var active = document.activeElement && document.activeElement.id;
    var focusName = document.activeElement && document.activeElement.name;
    var focusVal = document.activeElement && document.activeElement.value;
    c.textContent = "";

    c.appendChild(segment("fit", "Fit", [
      { value: "all", label: "All", count: countWhere("fit", function () { return true; }) },
      { value: "high", label: "High", count: countWhere("fit", function (j) { return j.fit === "high"; }) },
      { value: "medium", label: "Medium", count: countWhere("fit", function (j) { return j.fit === "medium"; }) },
      { value: "low", label: "Low", count: countWhere("fit", function (j) { return j.fit === "low"; }) }
    ]));
    c.appendChild(segment("band", "Pay band", [
      { value: "all", label: "All" },
      { value: "A", label: bandLabelFor("A"), count: countWhere("band", function (j) { return matchesBand(j, "A"); }) },
      { value: "B", label: bandLabelFor("B"), count: countWhere("band", function (j) { return matchesBand(j, "B"); }) },
      { value: "C", label: bandLabelFor("C"), count: countWhere("band", function (j) { return matchesBand(j, "C"); }) },
      { value: "other", label: "Unclear", count: countWhere("band", function (j) { return matchesBand(j, "other"); }) }
    ]));
    var stOpts = [
      { value: "open", label: "To apply", count: countWhere("status", function (j) { return !CLOSED[j.status] && !ACTED[j.status]; }) },
      { value: "all", label: "All", count: countWhere("status", function () { return true; }) }
    ];
    statuses.forEach(function (s) {
      stOpts.push({ value: s, label: cap(s), count: countWhere("status", function (j) { return j.status === s; }) });
    });
    c.appendChild(segment("status", "Status", stOpts));

    var runOpts = [{ value: "all", label: "All scrapes" }].concat(runs.map(function (r) {
      return { value: String(r.id), label: "Scrape " + r.id + " (" + fmtDate(r.started_at) + ")" };
    }));
    c.appendChild(selectField("f-run", "Scrape", runOpts, "run"));
    c.appendChild(selectField("f-portal", "Portal", [{ value: "all", label: "All portals" }].concat(
      portals.map(function (p) { return { value: p, label: p.replace("-search", "") }; })), "portal"));
    c.appendChild(selectField("f-sort", "Sort by", [
      { value: "fit", label: "Best fit (score)" }, { value: "posted", label: "Newest posted" },
      { value: "seen", label: "Recently found" }, { value: "company", label: "Company A-Z" }], "sort"));

    var q = h("input", { id: "f-q", type: "search", placeholder: "Title, company, city", autocomplete: "off" });
    q.value = state.q;
    q.addEventListener("input", function () { state.q = q.value; renderList(); renderControlsCountsOnly(); });
    c.appendChild(h("div", { class: "field grow" }, h("label", { for: "f-q", text: "Search" }), q));

    // Restore keyboard focus after the rebuild.
    if (active) {
      var el = document.getElementById(active);
      if (el) el.focus();
    } else if (focusName) {
      var r = c.querySelector('input[name="' + focusName + '"][value="' + focusVal + '"]');
      if (r) r.focus();
    }
  }
  /* While typing in search, update counts without rebuilding (and losing) the input. */
  function renderControlsCountsOnly() {
    var focus = document.activeElement;
    var keep = focus && focus.id === "f-q" ? { s: focus.selectionStart, e: focus.selectionEnd } : null;
    var q = $("f-q");
    var val = q ? q.value : "";
    renderControls();
    var q2 = $("f-q");
    if (q2) { q2.value = val; if (keep) { q2.focus(); q2.setSelectionRange(keep.s, keep.e); } }
  }

  /* ---------- list ---------- */
  function fitPill(j) {
    var f = j.fit || "low";
    return h("span", { class: "fit fit-" + f }, h("span", { class: "shape", "aria-hidden": "true" }), cap(f));
  }
  function bandChip(j) {
    var k = bandKey(j);
    if (k === "other") {
      return h("span", { class: "band none", title: j.band_basis || "Pay band unclear" }, j.band && j.band !== "unknown" ? j.band : "Band ?");
    }
    var est = j.band_basis && j.band_basis.indexOf("stated") === -1;
    return h("span", { class: "band" + (est ? " est" : ""), title: est ? "Estimated, pay not posted" : "Pay stated in the posting" },
      "Band " + j.band + (est ? " est." : ""));
  }

  function renderList() {
    var list = $("list");
    var items = visible();
    list.textContent = "";
    $("empty").hidden = items.length > 0;
    $("count").textContent = items.length + " of " + jobs.length + " jobs";
    items.forEach(function (j) {
      var sub = [j.company, j.location, j.experience_asked].filter(Boolean).join("  ·  ");
      var btn = h("button", { type: "button", class: "row" + (CLOSED[j.status] ? " is-skipped" : ""), "data-key": j.key },
        h("span", { class: "row-title", text: j.title || "Untitled" }),
        h("span", { class: "row-sub", text: sub }),
        h("span", { class: "row-side" },
          h("span", { class: "score", title: j.confidence ? "Fit score out of 100 (" + j.confidence + " confidence)" : "Fit score out of 100", text: j.score != null ? String(j.score) : "" }),
          fitPill(j), bandChip(j),
          h("span", { class: "posted", text: fmtDate(j.posted_date) })));
      if (state.selected === j.key) btn.setAttribute("aria-current", "true");
      btn.addEventListener("click", function () { select(j.key, true); });
      list.appendChild(h("li", null, btn));
    });
  }

  /* ---------- detail ---------- */
  function liUrl(kw) {
    return "https://www.linkedin.com/search/results/people/?keywords=" + encodeURIComponent(kw) + "&origin=GLOBAL_SEARCH_HEADER";
  }
  function fact(dl, term, value, extra) {
    if (!value) return;
    dl.appendChild(h("dt", { text: term }));
    dl.appendChild(h("dd", null, value, extra ? h("span", { class: "basis", text: extra }) : null));
  }
  function block(title, cls, items) {
    return h("section", { class: "block " + (cls || "") }, h("h3", { text: title }),
      h("ul", null, items.map(function (t) { return h("li", { text: t }); })));
  }

  function renderDetail(animate) {
    var d = $("detail");
    d.textContent = "";
    d.classList.remove("enter");
    var j = jobs.filter(function (x) { return x.key === state.selected; })[0];
    if (!j) {
      d.appendChild(h("p", { class: "detail-empty", text: "Select a job to see why it fits, what to watch for, and the links." }));
      return;
    }
    var back = h("button", { type: "button", class: "ghost back", text: "Back to list" });
    back.addEventListener("click", function () { $("split").classList.remove("show-detail"); focusRow(j.key); });
    d.appendChild(back);
    d.appendChild(h("h2", { text: j.title }));
    d.appendChild(h("p", { class: "co", text: [j.company, j.location].filter(Boolean).join("  ·  ") }));

    var actions = h("div", { class: "actions" });
    if (/^https?:\/\//i.test(j.url || "")) actions.appendChild(h("a", { class: "btn", href: j.url, target: "_blank", rel: "noopener noreferrer" }, "Open posting", arrowIcon()));
    if (j.company) {
      actions.appendChild(h("a", { class: "link", href: liUrl(j.company + " recruiter"), target: "_blank", rel: "noopener noreferrer" }, "Recruiters on LinkedIn", arrowIcon()));
      var role = (j.title || "").split(/\s+/).slice(0, 4).join(" ");
      actions.appendChild(h("a", { class: "link", href: liUrl(j.company + " " + role), target: "_blank", rel: "noopener noreferrer" }, "Team peers", arrowIcon()));
    }
    d.appendChild(actions);

    var dl = h("dl", { class: "facts" });
    fact(dl, "Fit", cap(j.fit), j.score != null ? "Score " + j.score + " out of 100" + (j.confidence ? ", " + j.confidence + " confidence in the data" : "") : null);
    var bandLabel = j.band ? ("Band " + j.band + (j.band === "A/B" ? " (could land in either)" : BANDS[j.band] ? " (" + BANDS[j.band] + ")" : "")) : null;
    fact(dl, "Pay band", bandLabel, j.band_basis ? cap(j.band_basis) : null);
    fact(dl, "Pay posted", j.pay_text);
    fact(dl, "Experience asked", j.experience_asked);
    fact(dl, "Location", j.location);
    fact(dl, "Posted", fmtDate(j.posted_date, true));
    fact(dl, "Found", fmtDate(j.first_seen, true));
    fact(dl, "Status", cap(j.status));
    fact(dl, "Source", j.portal ? cap(j.portal.replace("-search", "")) + (j.source === "cli" ? " search CLI" : " web search") : null);
    fact(dl, "Scrapes", (j.runs || []).length ? "In scrape " + j.runs.join(", ") : null);
    d.appendChild(dl);

    if (j.highlights && j.highlights.length) d.appendChild(block("Why it fits", "", j.highlights));
    if (j.watchouts && j.watchouts.length) d.appendChild(block("Watch-outs", "watch", j.watchouts));
    if (j.company_notes) d.appendChild(h("section", { class: "block" }, h("h3", { text: "Company" }), h("p", { text: j.company_notes })));
    if (j.note) d.appendChild(h("section", { class: "block" }, h("h3", { text: "Note" }), h("p", { text: j.note })));
    d.appendChild(h("p", { class: "note-line", text: "Links open LinkedIn searches for you to browse. Nothing is looked up or scraped automatically. Change a status with tools/jobs_db.py set-status, or ask your assistant." }));
    if (animate) { void d.offsetWidth; d.classList.add("enter"); }
  }

  function focusRow(key) {
    var el = document.querySelector('.row[data-key="' + (window.CSS && CSS.escape ? CSS.escape(key) : key) + '"]');
    if (el) el.focus();
  }
  var narrow = window.matchMedia("(max-width: 62rem)");
  function select(key, fromUser) {
    state.selected = key;
    try { history.replaceState(null, "", key ? "#job=" + encodeURIComponent(key) : location.pathname); } catch (e) {}
    renderList();
    renderDetail(true);
    if (fromUser && narrow.matches) {
      $("split").classList.add("show-detail");
      $("detail").focus();
      window.scrollTo(0, 0);
    } else if (fromUser) {
      focusRow(key);
    }
  }

  /* ---------- runs view ---------- */
  function renderRuns() {
    var box = $("runs");
    box.textContent = "";
    if (!runs.length) { box.appendChild(h("p", { class: "empty", text: "No scrapes recorded yet." })); return; }
    var thead = h("thead", null, h("tr", null,
      h("th", { scope: "col", text: "Scrape" }), h("th", { scope: "col", text: "Date" }), h("th", { scope: "col", text: "Mode" }),
      h("th", { scope: "col", text: "Portals" }), h("th", { scope: "col", class: "num", text: "Found" }),
      h("th", { scope: "col", class: "num", text: "New" }), h("th", { scope: "col" }, h("span", { class: "sr", text: "Action" }))));
    var tbody = h("tbody");
    runs.forEach(function (r) {
      var btn = h("button", { type: "button", class: "linkbtn", text: "Show jobs" });
      btn.addEventListener("click", function () { state.run = String(r.id); state.status = "all"; setView("jobs"); render(); });
      tbody.appendChild(h("tr", null,
        h("td", { text: String(r.id) }),
        h("td", null, fmtDate(r.started_at, true), r.notes ? h("small", { text: r.notes }) : null),
        h("td", { text: r.mode || "" }),
        h("td", null, (r.portals || []).map(function (p) { return p.replace("-search", ""); }).join(", "),
          r.queries && r.queries.length ? h("small", { text: "Queries: " + r.queries.join("; ") }) : null),
        h("td", { class: "num", text: String(r.found != null ? r.found : "") }),
        h("td", { class: "num", text: String(r.new_count != null ? r.new_count : "") }),
        h("td", null, btn)));
    });
    box.appendChild(h("div", { class: "runs-wrap" },
      h("table", null, h("caption", { text: "Every scrape is kept. Raw results are saved as JSON next to the database." }), thead, tbody)));
  }

  /* ---------- view, theme, boot ---------- */
  function setView(v) {
    state.view = v;
    $("view-jobs").hidden = v !== "jobs";
    $("view-runs").hidden = v !== "runs";
    $("tab-jobs").setAttribute("aria-pressed", String(v === "jobs"));
    $("tab-runs").setAttribute("aria-pressed", String(v === "runs"));
    if (v === "runs") renderRuns();
  }
  $("tab-jobs").addEventListener("click", function () { setView("jobs"); });
  $("tab-runs").addEventListener("click", function () { setView("runs"); });

  var THEMES = ["auto", "light", "dark"];
  function currentTheme() {
    var t = document.documentElement.dataset.theme;
    return t === "light" || t === "dark" ? t : "auto";
  }
  function showTheme() { $("theme-label").textContent = currentTheme(); }
  $("theme").addEventListener("click", function () {
    var next = THEMES[(THEMES.indexOf(currentTheme()) + 1) % THEMES.length];
    if (next === "auto") delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = next;
    try { if (next === "auto") localStorage.removeItem("jobs-theme"); else localStorage.setItem("jobs-theme", next); } catch (e) {}
    showTheme();
  });

  function render() { renderControls(); renderList(); renderDetail(false); }

  (function boot() {
    var gen = DATA.generated ? new Date(DATA.generated) : null;
    var when = gen && !isNaN(gen) ? gen.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
    $("meta").textContent = (when ? "Updated " + when + "  ·  " : "") + jobs.length + " jobs from " + runs.length + (runs.length === 1 ? " scrape" : " scrapes");
    showTheme();
    var m = /#job=([^&]+)/.exec(location.hash);
    if (m) { try { state.selected = decodeURIComponent(m[1]); } catch (e) {} }
    if (!state.selected) {
      var first = visible()[0];
      if (first) state.selected = first.key;
    }
    render();
    if (state.selected && narrow.matches && m) $("split").classList.add("show-detail");
    if (/[#&]view=runs/.test(location.hash)) setView("runs");
  })();
})();
