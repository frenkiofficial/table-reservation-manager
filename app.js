// Built by @frenkiofficial — https://github.com/frenkiofficial
"use strict";
const K_STATUSES = ["All", "Confirmed", "Seated", "Pending", "Waitlist", "Completed", "Cancelled"];
let kRows = [];
let kFilter = "All";
let kQuery = "";
let kSelectedId = null;
let kWalkInAdded = false;

function kStats(rows) {
  const active = rows.filter(r => r.status !== "Cancelled" && r.status !== "Completed");
  return {
    bookings: active.length,
    guests: active.reduce((s, r) => s + r.party, 0),
    seated: rows.filter(r => r.status === "Seated").length,
    pending: rows.filter(r => r.status === "Pending" || r.status === "Waitlist").length,
    largest: active.reduce((m, r) => Math.max(m, r.party), 0)
  };
}
function kVisible(rows, filter, query) {
  const q = query.trim().toLowerCase();
  return rows.filter(r =>
    (filter === "All" || r.status === filter) &&
    (!q || (r.guest + " " + r.area + " " + r.table + " " + r.occasion).toLowerCase().includes(q)));
}
function kNextAction(status) {
  return { Pending: "Confirm booking", Waitlist: "Offer a table", Confirmed: "Seat guests", Seated: "Complete visit" }[status] || null;
}
function kAdvance(status) {
  return { Pending: "Confirmed", Waitlist: "Confirmed", Confirmed: "Seated", Seated: "Completed" }[status] || status;
}

if (typeof document !== "undefined") {
  const $ = id => document.getElementById(id);
  function render() {
    const s = kStats(kRows);
    $("statBookings").textContent = s.bookings;
    $("statGuests").textContent = s.guests;
    $("statSeated").textContent = s.seated;
    $("statPending").textContent = s.pending;
    $("statLargest").textContent = s.largest;
    document.querySelectorAll(".chip").forEach(c => c.classList.toggle("active", c.dataset.filter === kFilter));
    const list = kVisible(kRows, kFilter, kQuery);
    $("countLine").textContent = list.length + " of " + kRows.length + " reservations shown";
    $("list").innerHTML = list.length ? list.map(r =>
      '<button class="row' + (r.id === kSelectedId ? " selected" : "") + '" data-id="' + r.id + '">' +
      '<span class="time">' + r.time + '</span>' +
      '<span class="who"><strong>' + r.guest + '</strong><small>' + r.area + " · Table " + r.table + " · " + r.occasion + '</small></span>' +
      '<span class="party">' + r.party + ' guests</span>' +
      '<span class="badge b-' + r.status.toLowerCase() + '">' + r.status + '</span></button>'
    ).join("") : '<p class="empty">No reservations match this filter.</p>';
    document.querySelectorAll(".row").forEach(el => el.addEventListener("click", () => { kSelectedId = el.dataset.id; render(); }));
    const r = kRows.find(x => x.id === kSelectedId);
    if (!r) { $("detail").innerHTML = '<p class="empty">Select a reservation to see details and actions.</p>'; return; }
    const action = kNextAction(r.status);
    $("detail").innerHTML =
      "<h2>" + r.guest + "</h2>" +
      '<p class="sub">' + r.id + " · " + r.time + " · " + r.party + " guests</p>" +
      '<dl><dt>Table</dt><dd>' + r.table + " (" + r.area + ')</dd>' +
      "<dt>Occasion</dt><dd>" + r.occasion + "</dd>" +
      "<dt>Phone</dt><dd>" + r.phone + "</dd>" +
      "<dt>Status</dt><dd>" + r.status + "</dd>" +
      "<dt>Note</dt><dd>" + r.note + "</dd></dl>" +
      (action ? '<button class="primary" id="advanceBtn">' + action + "</button>" : "") +
      (r.status !== "Cancelled" && r.status !== "Completed" ? '<button class="ghost" id="cancelBtn">Cancel booking</button>' : "") +
      '<p class="note" id="actionNote"></p>';
    const adv = $("advanceBtn"), can = $("cancelBtn");
    if (adv) adv.addEventListener("click", () => {
      r.status = kAdvance(r.status); render();
      const n = $("actionNote"); if (n) n.textContent = r.guest + " is now " + r.status + ".";
    });
    if (can) can.addEventListener("click", () => {
      r.status = "Cancelled"; render();
      const n = $("actionNote"); if (n) n.textContent = "Booking for " + r.guest + " cancelled.";
    });
  }
  document.addEventListener("DOMContentLoaded", () => {
    kRows = DATA.reservations.map(r => Object.assign({}, r));
    kSelectedId = "R-103";
    $("filters").innerHTML = K_STATUSES.map(s =>
      '<button class="chip" data-filter="' + s + '">' + s + "</button>").join("");
    document.querySelectorAll(".chip").forEach(c => c.addEventListener("click", () => { kFilter = c.dataset.filter; render(); }));
    $("search").addEventListener("input", e => { kQuery = e.target.value; render(); });
    $("walkInBtn").addEventListener("click", () => {
      if (kWalkInAdded) return;
      kWalkInAdded = true;
      const w = Object.assign({ id: "R-111" }, DATA.walkIn);
      kRows.push(w); kRows.sort((a, b) => a.time.localeCompare(b.time));
      kSelectedId = w.id; kFilter = "All"; render();
      $("walkInBtn").textContent = "Walk-in added ✓";
      $("walkInBtn").disabled = true;
    });
    $("resetBtn").addEventListener("click", () => {
      kRows = DATA.reservations.map(r => Object.assign({}, r));
      kWalkInAdded = false; kFilter = "All"; kQuery = ""; $("search").value = "";
      kSelectedId = "R-103";
      $("walkInBtn").textContent = "Add sample walk-in"; $("walkInBtn").disabled = false;
      render();
    });
    render();
  });
}
if (typeof module !== "undefined") module.exports = { kStats, kVisible, kNextAction, kAdvance };
