"use strict";
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(Boolean)); return n; };
const SUGGEST = ["When are the final exams?", "How do I renew my visa?", "How do I drop a course?", "Library opening hours", "متى العطلة؟", "كيف بسجل على التدريب؟"];
const day = (s) => new Date(s + "T00:00:00");
const short = (s) => day(s).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

function renderTimeline(calendar) {
  terms = calendar;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  $("timeline").replaceChildren(...calendar.map((p) => {
    const toStart = Math.round((day(p.start) - today) / 864e5), toEnd = Math.round((day(p.end) - today) / 864e5);
    const status = toStart > 0 ? `in ${toStart} days` : toEnd >= 0 ? `now · ${toEnd} days left` : "finished";
    return el("div", { className: toStart <= 0 && toEnd >= 0 ? "step now" : "step" },
      el("b", { textContent: p.label }), `${short(p.start)} – ${short(p.end)}`, el("strong", { textContent: status }));
  }));
}

function calendarFile(calendar) {
  const stamp = (d) => d.replace(/-/g, "");
  const after = (d) => { const n = new Date(d + "T00:00:00Z"); n.setUTCDate(n.getUTCDate() + 1); return stamp(n.toISOString().slice(0, 10)); };
  const events = calendar.flatMap((p) => ["BEGIN:VEVENT", `UID:${stamp(p.start)}-${p.label.replace(/\W/g, "")}@campusmate`, "DTSTAMP:20260101T000000Z",
    `DTSTART;VALUE=DATE:${stamp(p.start)}`, `DTEND;VALUE=DATE:${after(p.end)}`, `SUMMARY:MMU ${p.label} (check official dates)`,
    ...["-P7D", "-P1D"].flatMap((t) => ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:MMU ${p.label}`, `TRIGGER:${t}`, "END:VALARM"]), "END:VEVENT"]);
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//CampusMate//unofficial//EN", ...events, "END:VCALENDAR", ""].join("\r\n");
}
async function saveFile(name, text) {
  const link = el("a", { href: URL.createObjectURL(new Blob([text], { type: "text/calendar" })), download: name });
  link.click(); URL.revokeObjectURL(link.href);
}
let terms = [];
$("ics").addEventListener("click", async () => {
  if (!terms.length) return;
  try { await saveFile("mmu-term-dates.ics", calendarFile(terms)); $("ics-note").textContent = "Open the file to add the dates, with reminders."; }
  catch { $("ics-note").textContent = "Could not save the file here."; }
});

function add(node) { $("chat").append(node); node.scrollIntoView({ behavior: "smooth", block: "nearest" }); }

async function ask(question, topic) {
  add(el("div", { className: "msg me", dir: "auto", textContent: question }));
  try {
    const response = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question, topic }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    add(el("div", { className: "msg", dir: data.arabic ? "rtl" : "ltr" },
      data.title && el("h3", { textContent: data.title }),
      el("p", { textContent: data.answer }),
      data.note && el("p", { className: "note", dir: "ltr", textContent: "⚠ " + data.note }),
      ...data.sources.map((s) => el("p", { className: "src" }, el("a", { href: s.url, target: "_blank", rel: "noopener noreferrer", textContent: (data.found ? "Source: " : "🔎 ") + s.label }))),
      ...(data.related || []).map((r) => el("button", { type: "button", className: "rel", textContent: r.title, onclick: () => ask(r.title, r.id) }))));
    if (!data.sensitive && !topic && typeof offerAI === "function") offerAI(question, data);
  } catch {
    add(el("div", { className: "msg", textContent: "Something went wrong. Please try again." }));
  }
}

$("form").addEventListener("submit", (event) => { event.preventDefault(); const q = $("q").value.trim(); if (q) ask(q); $("q").value = ""; });
$("chips").replaceChildren(...SUGGEST.map((s) => el("button", { type: "button", dir: "auto", textContent: s, onclick: () => ask(s) })));
fetch("/api/home").then((r) => r.json()).then((data) => { renderTimeline(data.calendar); $("cal-source").href = data.calendar_source; $("checked").textContent = data.checked; renderTopics(data.topics); });

function renderTopics(groups) {
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  $("topics").replaceChildren(el("h2", { textContent: `Browse ${total} topics` }), ...groups.map((g) => el("details", {},
    el("summary", { textContent: `${g.category} (${g.items.length})` }),
    el("div", { className: "chips" }, ...g.items.map((t) => el("button", { type: "button", textContent: t.title, onclick: () => ask(t.title, t.id) }))))));
}
