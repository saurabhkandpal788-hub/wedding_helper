/* ============================================================
   ui.js — formatting helpers, nav, toast, modal, ranking
   ============================================================ */
'use strict';

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function initials(name) {
  var p = String(name || '?').trim().split(/\s+/);
  return (p[0][0] + (p[1] ? p[1][0] : '')).toUpperCase();
}

function money(n) {
  return '\u20B9' + Number(n || 0).toLocaleString('en-IN');
}

var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function fmtDate(iso) {
  if (!iso) return '\u2014';
  var d = new Date(iso + 'T00:00:00');
  if (isNaN(d)) return iso;
  return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
}

function todayISO() {
  var d = new Date();
  var m = String(d.getMonth() + 1).padStart(2, '0');
  var day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + day;
}

function stars(r) {
  var full = Math.round(Number(r) || 0);
  var s = '';
  for (var i = 0; i < 5; i++) s += i < full ? '\u2605' : '\u2606';
  return s;
}

var STATUS = {
  awaiting:  { cls: 'b-amber',  label: 'Awaiting helpers' },
  confirmed: { cls: 'b-maroon', label: 'Confirmed' },
  started:   { cls: 'b-green',  label: 'Work in progress' },
  completed: { cls: 'b-green',  label: 'Work completed' },
  paid:      { cls: 'b-green',  label: 'Paid' }
};

function badge(status) {
  var s = STATUS[status] || { cls: 'b-grey', label: status };
  return '<span class="badge ' + s.cls + '">' + esc(s.label) + '</span>';
}

/* ------------------------------------------------------------- toast --- */
var toastTimer = null;
function toast(msg) {
  var el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
}

/* ------------------------------------------------------------- modal --- */
function openModal(html) {
  var m = document.getElementById('modal');
  m.innerHTML = '<div class="modal">' + html + '</div>';
  m.hidden = false;
}
function closeModal() {
  var m = document.getElementById('modal');
  m.hidden = true;
  m.innerHTML = '';
}

/* --------------------------------------------------------------- nav --- */
function renderNav() {
  var links = document.getElementById('navLinks');
  var userBox = document.getElementById('navUser');
  var hash = location.hash || '#/';
  var items = [['#/', 'Home']];

  if (db.user) {
    if (db.user.role === 'helper') items.push(['#/helper', 'My jobs']);
    else if (db.user.role === 'admin') items.push(['#/admin', 'Admin']);
    else items.push(['#/dashboard', 'My bookings']);
    items.push(['#/new', 'Book helpers']);
  }

  links.innerHTML = items.map(function (it) {
    var on = (it[0] === hash || (it[0] !== '#/' && hash.indexOf(it[0]) === 0)) ? ' class="on"' : '';
    return '<a href="' + it[0] + '"' + on + '>' + it[1] + '</a>';
  }).join('');

  if (db.user) {
    userBox.innerHTML =
      '<span class="avatar">' + esc(initials(db.user.name)) + '</span>' +
      '<span class="who"><b>' + esc(db.user.name) + '</b>' +
      '<small>' + esc(db.user.role) + '</small></span>' +
      '<button class="btn btn-sm btn-ghost" data-act="signout" style="color:#F0D6E0;border-color:rgba(255,255,255,.28)">Sign out</button>';
  } else {
    userBox.innerHTML = '<button class="btn btn-gold btn-sm" data-act="signin">Sign in</button>';
  }
}

/* ---------------------------------------------------------- ranking ---- */
function isBusy(helperId, date) {
  return db.bookings.some(function (b) {
    if (b.date !== date) return false;
    if (b.status === 'cancelled') return false;
    return b.crew.some(function (c) { return c.helperId === helperId && c.status !== 'declined'; });
  });
}

function rankHelpers(date, area, task) {
  var pool = db.helpers.filter(function (h) {
    return h.approved && h.skills.indexOf(task) !== -1 && h.areas.indexOf(area) !== -1;
  });
  var maxJobs = 1;
  db.helpers.forEach(function (h) { if (h.jobs > maxJobs) maxJobs = h.jobs; });

  return pool.map(function (h) {
    var dist = h.areas[0] === area ? h.distance : h.distance + 3;
    var score = (0.5 * (h.rating / 5)) + (0.3 * (h.jobs / maxJobs)) + (0.2 * (1 - Math.min(dist, 15) / 15));
    return {
      h: h, dist: dist, score: score,
      free: !isBusy(h.id, date)
    };
  }).sort(function (a, b) { return b.score - a.score; });
}
