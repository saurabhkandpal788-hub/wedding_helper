/* ============================================================
   app.js — router, auth and actions
   ============================================================ */
'use strict';

var ratePick = 0;

var ACCOUNTS = [
  { name: 'Priya Sharma',  email: 'priya@demo.in',  role: 'customer', note: 'Book helpers for a wedding' },
  { name: 'Ramesh Kumar',  email: 'ramesh@demo.in', role: 'helper',   note: 'Accept and decline jobs', helperId: 'h1' },
  { name: 'Project Admin', email: 'admin@demo.in',  role: 'admin',    note: 'Approve helper profiles' }
];

function stamp() {
  var d = new Date();
  return fmtDate(todayISO()) + ', ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

/* ------------------------------------------------------------- auth ---- */
function openSignIn() {
  openModal(
    '<div class="modal-head"><h3>Choose a demo account</h3>' +
    '<p>This prototype has no password. Pick a role to explore that side of the system.</p></div>' +
    '<div class="modal-body">' +
      ACCOUNTS.map(function (a) {
        return '<button class="acct" data-act="pick-account" data-email="' + a.email + '">' +
          '<span class="h-av">' + esc(initials(a.name)) + '</span>' +
          '<span><b>' + esc(a.name) + '</b><small>' + esc(a.role) + ' \u00B7 ' + esc(a.note) + '</small></span>' +
        '</button>';
      }).join('') +
      '<button class="btn btn-ghost btn-block" data-act="close-modal" style="margin-top:8px">Cancel</button>' +
    '</div>'
  );
}

function signIn(email) {
  var a = ACCOUNTS.filter(function (x) { return x.email === email; })[0];
  if (!a) return;
  db.user = { name: a.name, email: a.email, role: a.role, helperId: a.helperId || null };
  saveDB();
  closeModal();
  toast('Signed in as ' + a.name);
  route();
}

function signOut() {
  db.user = null;
  saveDB();
  toast('Signed out');
  location.hash = '#/';
  route();
}

/* ------------------------------------------------------------ gate ----- */
function gate(msg) {
  return '<div class="wrap narrow"><div class="card"><div class="empty">' +
    '<div class="big">\uD83D\uDD10</div><h3>' + esc(msg) + '</h3>' +
    '<p class="small muted" style="margin:8px 0 18px">Sign in to continue. It takes one click.</p>' +
    '<button class="btn btn-primary" data-act="signin">Sign in</button>' +
    '</div></div></div>';
}

/* ----------------------------------------------------------- router ---- */
function route() {
  renderNav();
  var h = location.hash || '#/';
  var app = document.getElementById('app');
  var html;

  if (h === '#/' || h === '#') {
    html = viewHome();
  } else if (h.indexOf('#/booking/') === 0) {
    html = viewBooking(h.slice(10));
  } else if (h === '#/new') {
    html = db.user ? viewNew() : gate('Sign in to book helpers');
  } else if (h === '#/match') {
    html = db.user ? viewMatch() : gate('Sign in to continue');
  } else if (h === '#/dashboard') {
    html = db.user ? viewDashboard() : gate('Sign in to see your bookings');
  } else if (h === '#/helper') {
    html = db.user ? viewHelper() : gate('Sign in as a helper');
  } else if (h === '#/admin') {
    html = db.user ? viewAdmin() : gate('Sign in as an admin');
  } else {
    html = viewHome();
  }

  app.innerHTML = html;
}

/* ---------------------------------------------------------- new form --- */
function onNewSubmit() {
  var date = document.getElementById('f-date').value;
  var venue = document.getElementById('f-venue').value.trim();
  var area = document.getElementById('f-area').value;
  var task = document.getElementById('f-task').value;
  var need = parseInt(document.getElementById('f-need').value, 10);
  var slot = document.getElementById('f-slot').value;

  var bad = false;
  [['f-date', date], ['f-venue', venue], ['f-need', need >= 1 && need <= 20]].forEach(function (chk) {
    var el = document.getElementById(chk[0]);
    el.classList.toggle('field-err', !chk[1]);
    if (!chk[1]) bad = true;
  });
  if (bad) { toast('Please complete the highlighted fields'); return; }

  draft = { date: date, venue: venue, area: area, task: task, need: need, slot: slot, picked: [] };
  location.hash = '#/match';
}

/* -------------------------------------------------------- free text ---- */
function autoFill() {
  var el = document.getElementById('f-text');
  var t = (el.value || '').toLowerCase();
  if (!t.trim()) { toast('Type a sentence first'); return; }

  var found = [];
  AREAS.forEach(function (a) {
    if (t.indexOf(a.toLowerCase()) !== -1) {
      document.getElementById('f-area').value = a;
      found.push('area ' + a);
    }
  });

  var task = null;
  if (/decorat/.test(t)) task = 'Decoration';
  else if (/light/.test(t)) task = 'Lighting';
  else if (/serv/.test(t)) task = 'Serving';
  else if (/clean/.test(t)) task = 'Cleaning';
  else if (/room/.test(t)) task = 'Room setting';
  else if (/shift|furniture|move|shift/.test(t)) task = 'Shifting';
  if (task) { document.getElementById('f-task').value = task; found.push('task ' + task); }

  var m = t.match(/(\d+)\s*(people|helpers?|persons?|workers?|men|guys)/);
  if (!m) m = t.match(/(one|two|three|four|five|six|seven|eight|nine|ten)\s*(people|helpers?|persons?|workers?)/);
  if (m) {
    var words = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
    var n = words[m[1]] || parseInt(m[1], 10);
    if (n) { document.getElementById('f-need').value = n; found.push(n + ' helpers'); }
  }

  var dm = t.match(/(\d{1,2})\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/);
  if (dm) {
    var mon = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].indexOf(dm[2]);
    var y = new Date().getFullYear();
    var cand = new Date(y, mon, parseInt(dm[1], 10));
    if (cand < new Date()) cand = new Date(y + 1, mon, parseInt(dm[1], 10));
    var iso = cand.getFullYear() + '-' + String(cand.getMonth() + 1).padStart(2, '0') + '-' + String(cand.getDate()).padStart(2, '0');
    document.getElementById('f-date').value = iso;
    found.push('date ' + fmtDate(iso));
  }

  toast(found.length ? 'Filled: ' + found.join(' \u00B7 ') : 'No details recognised \u2014 please fill the form');
}

/* --------------------------------------------------------- actions ----- */
function onPick(id) {
  if (!draft) return;
  var i = draft.picked.indexOf(id);
  if (i !== -1) {
    draft.picked.splice(i, 1);
  } else {
    if (draft.picked.length >= draft.need) { toast('You only need ' + draft.need + ' helpers'); return; }
    var r = rankHelpers(draft.date, draft.area, draft.task).filter(function (x) { return x.h.id === id; })[0];
    if (r && !r.free) { toast('This helper is already booked on that date'); return; }
    draft.picked.push(id);
  }

  var card = document.querySelector('.helper[data-id="' + id + '"]');
  if (card) card.classList.toggle('picked', draft.picked.indexOf(id) !== -1);

  var box = document.getElementById('summaryBox');
  if (box) box.innerHTML = summaryBody();
}

function confirmBooking() {
  if (!draft || draft.picked.length !== draft.need) return;
  var id = nextBookingId();
  var b = {
    id: id,
    customer: db.user.name,
    customerEmail: db.user.email,
    createdAt: stamp(),
    date: draft.date,
    venue: draft.venue,
    area: draft.area,
    task: draft.task,
    slot: draft.slot,
    status: 'awaiting',
    crew: draft.picked.map(function (hid) {
      var h = helperById(hid);
      return { helperId: hid, rate: h.rate, status: 'pending' };
    }),
    hours: null,
    paid: false,
    paidAt: null,
    confirmedAt: null,
    startedAt: null,
    completedAt: null,
    rating: null,
    comment: ''
  };
  db.bookings.push(b);
  saveDB();
  toast('Slots locked \u2014 ' + id);
  location.hash = '#/booking/' + id;
}

function withBooking(id, fn) {
  var b = bookingById(id);
  if (!b) return;
  fn(b);
  saveDB();
  route();
}

/* ----------------------------------------------------------- events ---- */
document.addEventListener('click', function (e) {
  var t = e.target.closest ? e.target.closest('[data-act]') : null;
  if (!t) return;
  var act = t.getAttribute('data-act');
  var id = t.getAttribute('data-id');

  switch (act) {
    case 'signin':
      openSignIn();
      break;
    case 'pick-account':
      signIn(t.getAttribute('data-email'));
      break;
    case 'close-modal':
      closeModal();
      break;
    case 'signout':
      signOut();
      break;
    case 'scroll-how':
      var how = document.getElementById('how');
      if (how) how.scrollIntoView({ behavior: 'smooth' });
      break;
    case 'autofill':
      autoFill();
      break;
    case 'pick':
      onPick(id);
      break;
    case 'confirm':
      confirmBooking();
      break;

    case 'simulate-accept':
      withBooking(id, function (b) {
        b.crew.forEach(function (c) { if (c.status === 'pending') c.status = 'accepted'; });
        b.status = 'confirmed';
        b.confirmedAt = stamp();
        toast('All helpers accepted');
      });
      break;

    case 'start':
      withBooking(id, function (b) {
        b.status = 'started';
        b.startedAt = stamp();
        toast('Work started');
      });
      break;

    case 'complete':
      withBooking(id, function (b) {
        b.status = 'completed';
        b.completedAt = stamp();
        b.hours = 8;
        toast('Work completed \u2014 8 hours recorded');
      });
      break;

    case 'pay':
      withBooking(id, function (b) {
        b.status = 'paid';
        b.paid = true;
        b.paidAt = stamp();
        toast('Payment settled');
      });
      break;

    case 'cancel':
      withBooking(id, function (b) {
        b.status = 'cancelled';
        toast('Booking cancelled');
      });
      break;

    case 'helper-accept':
      withBooking(id, function (b) {
        var c = b.crew.filter(function (x) { return x.helperId === db.user.helperId; })[0];
        if (c) c.status = 'accepted';
        if (b.crew.every(function (x) { return x.status === 'accepted'; })) {
          b.status = 'confirmed';
          b.confirmedAt = stamp();
        }
        toast('Job accepted');
      });
      break;

    case 'helper-decline':
      withBooking(id, function (b) {
        var c = b.crew.filter(function (x) { return x.helperId === db.user.helperId; })[0];
        if (c) c.status = 'declined';
        toast('Job declined');
      });
      break;

    case 'rate-pick':
      ratePick = parseInt(t.getAttribute('data-n'), 10);
      var seg = document.getElementById('rateSeg');
      if (seg) {
        Array.prototype.forEach.call(seg.children, function (btn, i) {
          btn.classList.toggle('on', i < ratePick);
        });
      }
      break;

    case 'rate-submit':
      if (!ratePick) { toast('Pick a star rating first'); break; }
      var cm = document.getElementById('rateComment');
      withBooking(id, function (b) {
        b.rating = ratePick;
        b.comment = cm ? cm.value.trim() : '';
        toast('Thanks for the rating');
      });
      ratePick = 0;
      break;

    case 'approve':
      var h = helperById(id);
      if (h) {
        h.approved = true;
        saveDB();
        toast(h.name + ' approved');
        route();
      }
      break;

    case 'reset':
      if (confirm('Reset all demo data? This clears every booking and restores the seed helpers.')) {
        resetDB();
        toast('Demo data reset');
        location.hash = '#/';
        route();
      }
      break;
  }
});

document.addEventListener('submit', function (e) {
  if (e.target && e.target.id === 'newForm') {
    e.preventDefault();
    onNewSubmit();
  }
});

/* ------------------------------------------------------------- boot ---- */
db = loadDB();
if (!location.hash) location.hash = '#/';
window.addEventListener('hashchange', route);
route();

if (!storageOk) {
  toast('This browser is blocking local storage, so demo data will reset on reload.');
}
