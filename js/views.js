/* ============================================================
   views.js — page renderers
   ============================================================ */
'use strict';

var draft = null;

/* ------------------------------------------------------------ shared --- */
function stepper(n) {
  var labels = ['Details', 'Helpers', 'Confirmed'];
  var out = '<div class="stepper">';
  for (var i = 0; i < labels.length; i++) {
    var cls = i + 1 < n ? 's done' : (i + 1 === n ? 's on' : 's');
    out += '<div class="' + cls + '"><i>' + (i + 1 < n ? '\u2713' : (i + 1)) + '</i><span>' + labels[i] + '</span></div>';
    if (i < labels.length - 1) out += '<div class="bar"></div>';
  }
  return out + '</div>';
}

function crewOf(b) {
  return b.crew.map(function (c) {
    return { c: c, h: helperById(c.helperId) };
  }).filter(function (x) { return x.h; });
}

function totalOf(b) {
  return b.crew.reduce(function (s, c) { return s + Number(c.rate || 0); }, 0);
}

function timeline(b) {
  var steps = [
    ['Request created', b.createdAt, true],
    ['Helpers confirmed', b.confirmedAt, b.status !== 'awaiting'],
    ['Work started', b.startedAt, ['started', 'completed', 'paid'].indexOf(b.status) !== -1],
    ['Work completed', b.completedAt, ['completed', 'paid'].indexOf(b.status) !== -1],
    ['Payment settled', b.paidAt, b.status === 'paid']
  ];
  return '<div class="timeline">' + steps.map(function (s) {
    var cls = s[2] ? 'tl done' : 'tl';
    return '<div class="' + cls + '"><b>' + esc(s[0]) + '</b><small>' +
      (s[2] ? esc(s[1] || 'done') : 'pending') + '</small></div>';
  }).join('') + '</div>';
}

/* --------------------------------------------------------------- home --- */
function viewHome() {
  var examples = db.helpers.filter(function (h) { return h.approved; }).slice(0, 3);
  return '' +
  '<section class="hero">' +
    '<div class="hero-inner">' +
      '<div>' +
        '<span class="eyebrow" style="color:#E3C46A">Wedding staffing, made dependable</span>' +
        '<h1>Book verified helpers for your <em>wedding</em> \u2014 in minutes.</h1>' +
        '<p class="lede">Shifting, room setting and decoration. See who is genuinely free on your date, lock the slot so nobody else can take them, and pay only for the hours actually worked.</p>' +
        '<div class="cta">' +
          '<a class="btn btn-gold btn-lg" href="#/new">Book helpers</a>' +
          '<button type="button" class="btn btn-white btn-lg" data-act="scroll-how">How it works</button>' +
        '</div>' +
        '<div class="hero-stats">' +
          '<div><b>' + db.helpers.filter(function (h) { return h.approved; }).length + '</b><span>Verified helpers</span></div>' +
          '<div><b>' + AREAS.length + '</b><span>Service areas</span></div>' +
          '<div><b>' + SKILLS.length + '</b><span>Task categories</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="hero-card">' +
        '<div style="color:#E8C9D5;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;margin-bottom:10px">Available on 12 Nov \u00B7 Vaishali</div>' +
        examples.map(function (h) {
          return '<div class="mini-row">' +
            '<span class="mini-av">' + esc(initials(h.name)) + '</span>' +
            '<span class="mini-main"><b>' + esc(h.name) + '</b><small>' +
              esc(h.skills[0]) + ' \u00B7 ' + h.distance + ' km</small></span>' +
            '<span class="score">' + money(h.rate) + '</span>' +
          '</div>';
        }).join('') +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;color:#E8C9D5;font-size:11.5px">' +
          '<span>Ranked by rating &amp; distance</span><span class="dots"><i></i><i></i><i></i></span>' +
        '</div>' +
      '</div>' +
    '</div>' +
  '</section>' +

  '<div class="wrap" id="how">' +
    '<div class="page-head" style="text-align:center;margin-bottom:30px">' +
      '<span class="eyebrow">How it works</span>' +
      '<h1>Four steps, one fixed date</h1>' +
      '<p>No phone calls, no verbal rates, no crew that never arrives.</p>' +
    '</div>' +
    '<div class="grid g4">' +
      [
        ['1', 'Describe the job', 'Date, venue, task and how many people you need.'],
        ['2', 'Pick your helpers', 'Only people who are free that day and work in your area.'],
        ['3', 'Lock the slot', 'The slot is held exclusively \u2014 nobody else can book them.'],
        ['4', 'Pay for hours worked', 'Both sides timestamp the day, then you settle.']
      ].map(function (s) {
        return '<div class="tile"><div class="stat"><b>' + s[0] + '</b><span>' + esc(s[1]) + '</span></div>' +
          '<p class="small muted" style="margin-top:10px">' + esc(s[2]) + '</p></div>';
      }).join('') +
    '</div>' +

    '<div class="card" style="margin-top:34px">' +
      '<div class="card-head"><b>What you get</b><span class="k">Included</span></div>' +
      '<div class="card-body grid g2">' +
        '<ul class="list-clean">' +
          '<li><span class="ic">\u2713</span> Availability checked against your exact date</li>' +
          '<li><span class="ic">\u2713</span> Transparent daily rates before you book</li>' +
          '<li><span class="ic">\u2713</span> Ratings from real completed jobs</li>' +
        '</ul>' +
        '<ul class="list-clean">' +
          '<li><span class="ic">\u2713</span> Exclusive slot lock \u2014 no double booking</li>' +
          '<li><span class="ic">\u2713</span> Timestamped start and finish</li>' +
          '<li><span class="ic">\u2713</span> Payment computed from recorded hours</li>' +
        '</ul>' +
      '</div>' +
    '</div>' +

    '<div class="note" style="margin-top:26px">' +
      '<b>Demo build.</b> This is a working prototype for the college project. ' +
      'Sign in as a customer, a helper or an admin from the sign-in window to see every side of the system. ' +
      'All data stays in this browser.' +
    '</div>' +
  '</div>';
}

/* ---------------------------------------------------------- dashboard --- */
function viewDashboard() {
  if (!db.user) return viewHome();
  var mine = db.bookings.filter(function (b) { return b.customerEmail === db.user.email; })
                       .sort(function (a, b) { return b.createdAt.localeCompare(a.createdAt); });

  var head = '<div class="page-head between">' +
    '<div><span class="eyebrow">Customer</span><h1>My bookings</h1>' +
    '<p>' + (mine.length ? mine.length + ' booking' + (mine.length > 1 ? 's' : '') + ' on this device' : 'No bookings yet') + '</p></div>' +
    '<a class="btn btn-primary" href="#/new">+ New booking</a></div>';

  if (!mine.length) {
    return '<div class="wrap">' + head +
      '<div class="card"><div class="empty"><div class="big">\uD83D\uDC70</div>' +
      '<h3>Nothing booked yet</h3>' +
      '<p class="small muted" style="margin:8px 0 18px">Start with a date and a venue \u2014 we will show you who is free.</p>' +
      '<a class="btn btn-gold" href="#/new">Book helpers</a></div></div></div>';
  }

  return '<div class="wrap">' + head +
    '<div class="grid g2">' + mine.map(function (b) {
      var crew = crewOf(b);
      return '<a class="card" href="#/booking/' + b.id + '">' +
        '<div class="card-body">' +
          '<div class="between" style="margin-bottom:12px">' +
            '<b style="font-family:Georgia,serif;font-size:17px;color:var(--maroon-3)">' + esc(b.id) + '</b>' +
            badge(b.status) +
          '</div>' +
          '<div class="kv"><span>Date</span><b>' + fmtDate(b.date) + '</b></div>' +
          '<div class="kv"><span>Venue</span><b>' + esc(b.venue) + ', ' + esc(b.area) + '</b></div>' +
          '<div class="kv"><span>Task</span><b>' + esc(b.task) + '</b></div>' +
          '<div class="kv"><span>Helpers</span><b>' + crew.length + ' \u00B7 ' + money(totalOf(b)) + '</b></div>' +
        '</div>' +
      '</a>';
    }).join('') + '</div></div>';
}

/* ---------------------------------------------------------- new booking -- */
function viewNew() {
  return '<div class="wrap narrow">' +
    stepper(1) +
    '<div class="page-head"><h1>Describe the job</h1>' +
    '<p>Tell us the date, the place and the work. We will find helpers who are actually free.</p></div>' +

    '<div class="card"><div class="card-body">' +
      '<form id="newForm" novalidate>' +
        '<div class="grid g2">' +
          '<div class="field"><label for="f-date">Date</label>' +
            '<input id="f-date" type="date" min="' + todayISO() + '" value="' + addDays(1) + '" required></div>' +
          '<div class="field"><label for="f-area">Area</label>' +
            '<select id="f-area">' + AREAS.map(function (a) { return '<option>' + a + '</option>'; }).join('') + '</select></div>' +
        '</div>' +

        '<div class="field"><label for="f-venue">Venue / address</label>' +
          '<input id="f-venue" type="text" placeholder="House no., street, landmark" value="Sector 4, Vaishali" required></div>' +

        '<div class="field"><label for="f-task">Task category</label>' +
          '<select id="f-task">' + SKILLS.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select></div>' +

        '<div class="grid g2">' +
          '<div class="field"><label for="f-need">Helpers required</label>' +
            '<input id="f-need" type="number" min="1" max="20" value="4" required></div>' +
          '<div class="field"><label for="f-slot">Time slot</label>' +
            '<select id="f-slot">' + SLOTS.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select></div>' +
        '</div>' +

        '<div class="divider"></div>' +

        '<div class="field"><label for="f-text">Or describe it in one sentence (optional)</label>' +
          '<textarea id="f-text" placeholder="Need four people on 12 Nov to shift furniture and set up the hall in Vaishali"></textarea>' +
          '<div class="hint">We will read the details and fill the form above.</div></div>' +

        '<div class="row" style="justify-content:flex-end;margin-top:6px">' +
          '<button type="button" class="btn btn-ghost" data-act="autofill">Read my sentence</button>' +
          '<button type="submit" class="btn btn-primary">Find helpers \u2192</button>' +
        '</div>' +
      '</form>' +
    '</div></div>' +
  '</div>';
}

function addDays(n) {
  var d = new Date();
  d.setDate(d.getDate() + n);
  var m = String(d.getMonth() + 1).padStart(2, '0');
  var day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + day;
}

/* -------------------------------------------------------------- match ---- */
function viewMatch() {
  if (!draft) { location.hash = '#/new'; return ''; }
  var ranked = rankHelpers(draft.date, draft.area, draft.task);
  var picked = draft.picked || [];
  var enough = ranked.filter(function (r) { return r.free; }).length >= draft.need;

  var list = ranked.length ? ranked.map(function (r) {
    var on = picked.indexOf(r.h.id) !== -1;
    var cls = 'helper' + (on ? ' picked' : '') + (r.free ? '' : ' dim');
    return '<div class="' + cls + '" data-act="pick" data-id="' + r.h.id + '">' +
      '<span class="h-av">' + esc(initials(r.h.name)) + '</span>' +
      '<span class="h-main"><b>' + esc(r.h.name) + '</b>' +
        '<span class="meta">' + r.dist + ' km \u00B7 ' + r.h.jobs + ' jobs completed' +
          (r.free ? '' : ' \u00B7 <b style="color:var(--red)">busy on this date</b>') + '</span>' +
        '<span class="skills">' + r.h.skills.map(function (s) {
          return '<span class="pill' + (s === draft.task ? ' gold' : '') + '">' + esc(s) + '</span>';
        }).join('') + '</span>' +
      '</span>' +
      '<span class="h-right">' +
        '<span class="rate">' + money(r.h.rate) + '<small>/day</small></span><br>' +
        '<span class="stars">' + stars(r.h.rating) + '</span> ' +
        '<span class="rv">' + r.h.rating.toFixed(1) + '</span>' +
      '</span>' +
      '<span class="tick">\u2713</span>' +
    '</div>';
  }).join('') : '';

  return '<div class="wrap">' + stepper(2) +
    '<div class="page-head between">' +
      '<div><h1>Available helpers</h1>' +
      '<p>' + fmtDate(draft.date) + ' \u00B7 ' + esc(draft.task) + ' \u00B7 ' + esc(draft.area) +
      ' \u00B7 choose ' + draft.need + '</p></div>' +
      '<a class="btn btn-ghost btn-sm" href="#/new">\u2190 Edit details</a>' +
    '</div>' +

    (!enough ? '<div class="note" style="margin-bottom:18px">Fewer helpers are free than you asked for. Reduce the number needed, change the date, or widen the area.</div>' : '') +

    '<div class="split">' +
      '<div><div class="grid" style="gap:10px">' + (list || '<div class="card"><div class="empty">No approved helpers cover this task in this area yet.</div></div>') + '</div></div>' +

      '<div class="card summary"><div class="card-head"><b>Booking summary</b><span class="k">Draft</span></div>' +
        '<div class="card-body" id="summaryBox">' + summaryBody() + '</div>' +
      '</div>' +
    '</div>' +
  '</div>';
}

/* inner HTML of the summary panel — re-rendered in place when a helper is picked */
function summaryBody() {
  if (!draft) return '';
  var ranked = rankHelpers(draft.date, draft.area, draft.task);
  var picked = draft.picked || [];
  var total = picked.reduce(function (sum, id) {
    var r = ranked.filter(function (x) { return x.h.id === id; })[0];
    return sum + (r ? r.h.rate : 0);
  }, 0);

  return '' +
    '<div class="sum-row"><span>Date</span><b>' + fmtDate(draft.date) + '</b></div>' +
    '<div class="sum-row"><span>Area</span><b>' + esc(draft.area) + '</b></div>' +
    '<div class="sum-row"><span>Task</span><b>' + esc(draft.task) + '</b></div>' +
    '<div class="sum-row"><span>Time slot</span><b>' + esc(draft.slot) + '</b></div>' +
    '<div class="sum-row"><span>Helpers selected</span><b>' + picked.length + ' / ' + draft.need + '</b></div>' +
    '<div class="sum-total"><span class="muted small">Estimated total</span><b>' + money(total) + '</b></div>' +
    '<button class="btn btn-primary btn-block" style="margin-top:16px" data-act="confirm" ' +
      (picked.length !== draft.need ? 'disabled' : '') + '>Lock slots &amp; confirm</button>' +
    '<p class="tiny muted" style="margin-top:10px;text-align:center">Slots are held exclusively for 10 minutes while helpers accept.</p>';
}

/* ------------------------------------------------------------ booking ---- */
function viewBooking(id) {
  var b = bookingById(id);
  if (!b) return '<div class="wrap"><div class="card"><div class="empty">Booking not found.</div></div></div>';
  var crew = crewOf(b);
  var total = totalOf(b);
  var isCustomer = db.user && db.user.email === b.customerEmail;

  var crewRows = crew.map(function (x) {
    var st = x.c.status;
    var cls = st === 'accepted' ? 'b-green' : (st === 'declined' ? 'b-red' : 'b-amber');
    var label = st === 'accepted' ? 'Accepted' : (st === 'declined' ? 'Declined' : 'Awaiting');
    return '<div class="helper" style="cursor:default">' +
      '<span class="h-av">' + esc(initials(x.h.name)) + '</span>' +
      '<span class="h-main"><b>' + esc(x.h.name) + '</b>' +
        '<span class="meta">' + esc(x.h.skills[0]) + ' \u00B7 ' + x.h.distance + ' km \u00B7 ' + money(x.c.rate) + '/day</span></span>' +
      '<span class="badge ' + cls + '">' + label + '</span>' +
    '</div>';
  }).join('');

  var actions = '';
  if (isCustomer) {
    if (b.status === 'awaiting') {
      actions = '<button class="btn btn-primary" data-act="simulate-accept" data-id="' + b.id + '">Simulate helper responses</button>' +
                '<button class="btn btn-ghost" data-act="cancel" data-id="' + b.id + '">Cancel booking</button>';
    } else if (b.status === 'confirmed') {
      actions = '<button class="btn btn-primary" data-act="start" data-id="' + b.id + '">Mark work started</button>';
    } else if (b.status === 'started') {
      actions = '<button class="btn btn-primary" data-act="complete" data-id="' + b.id + '">Mark work completed</button>';
    } else if (b.status === 'completed') {
      actions = '<button class="btn btn-gold" data-act="pay" data-id="' + b.id + '">Pay ' + money(total) + '</button>';
    }
  }

  var ratingBox = '';
  if (b.status === 'paid') {
    if (b.rating) {
      ratingBox = '<div class="card" style="margin-top:18px"><div class="card-body">' +
        '<b style="font-family:Georgia,serif;color:var(--maroon-3)">Your rating</b>' +
        '<div class="stars" style="font-size:18px;margin:6px 0">' + stars(b.rating) + '</div>' +
        (b.comment ? '<p class="small muted">\u201C' + esc(b.comment) + '\u201D</p>' : '') +
        '</div></div>';
    } else if (isCustomer) {
      ratingBox = '<div class="card" style="margin-top:18px"><div class="card-head"><b>Rate this booking</b></div>' +
        '<div class="card-body"><div class="seg" id="rateSeg">' +
          [1, 2, 3, 4, 5].map(function (n) {
            return '<button type="button" data-act="rate-pick" data-n="' + n + '">' + stars(n) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="field" style="margin-top:14px"><label>Comment (optional)</label>' +
          '<input id="rateComment" type="text" placeholder="How did the crew do?"></div>' +
        '<button class="btn btn-primary btn-block" data-act="rate-submit" data-id="' + b.id + '">Submit rating</button>' +
        '</div></div>';
    }
  }

  var payRows = crew.map(function (x) {
    return '<tr><td>' + esc(x.h.name) + '</td><td class="r">' + money(x.c.rate) + '</td>' +
      '<td class="r">' + (b.hours || 8) + ' h</td><td class="r"><b>' + money(x.c.rate) + '</b></td></tr>';
  }).join('');

  return '<div class="wrap">' + stepper(3) +
    '<div class="page-head between">' +
      '<div><span class="eyebrow">' + esc(b.id) + '</span><h1>' + esc(b.task) + ' \u00B7 ' + fmtDate(b.date) + '</h1>' +
      '<p>' + esc(b.venue) + ', ' + esc(b.area) + ' \u00B7 ' + esc(b.slot) + '</p></div>' +
      badge(b.status) +
    '</div>' +

    '<div class="split">' +
      '<div>' +
        '<div class="card"><div class="card-head"><b>Crew</b><span class="k">' + crew.length + ' helpers</span></div>' +
          '<div class="card-body"><div class="grid" style="gap:10px">' + crewRows + '</div></div></div>' +

        '<div class="card" style="margin-top:18px"><div class="card-head"><b>Payment</b><span class="k">' +
          (b.status === 'paid' ? 'Settled' : 'Estimated') + '</span></div>' +
          '<div class="card-body" style="padding:0">' +
            '<table class="t"><thead><tr><th>Helper</th><th class="r">Rate</th><th class="r">Hours</th><th class="r">Amount</th></tr></thead>' +
            '<tbody>' + payRows + '</tbody>' +
            '<tfoot><tr><td colspan="3" class="r"><b>Total</b></td><td class="r"><b style="color:var(--maroon);font-size:15px">' + money(total) + '</b></td></tr></tfoot></table>' +
          '</div></div>' +

        (actions ? '<div class="row" style="margin-top:18px">' + actions + '</div>' : '') +
        ratingBox +
      '</div>' +

      '<div class="card summary"><div class="card-head"><b>Status</b></div><div class="card-body">' +
        timeline(b) +
        '<div class="divider"></div>' +
        '<div class="kv"><span>Booking</span><b>' + esc(b.id) + '</b></div>' +
        '<div class="kv"><span>Requested by</span><b>' + esc(b.customer) + '</b></div>' +
        '<div class="kv"><span>Hours recorded</span><b>' + (b.hours || '\u2014') + '</b></div>' +
      '</div></div>' +
    '</div>' +
  '</div>';
}

/* ------------------------------------------------------------- helper ---- */
function viewHelper() {
  if (!db.user || db.user.role !== 'helper') return viewHome();
  var hid = db.user.helperId;
  var mine = db.bookings.filter(function (b) {
    return b.crew.some(function (c) { return c.helperId === hid; });
  }).sort(function (a, b) { return a.date.localeCompare(b.date); });

  var total = mine.reduce(function (s, b) {
    var c = b.crew.filter(function (x) { return x.helperId === hid; })[0];
    return s + (c && b.status === 'paid' ? c.rate : 0);
  }, 0);

  return '<div class="wrap">' +
    '<div class="page-head"><span class="eyebrow">Helper</span><h1>My jobs</h1>' +
    '<p>Accept or decline requests, then follow the day as it happens.</p></div>' +

    '<div class="grid g3" style="margin-bottom:22px">' +
      '<div class="tile stat"><b>' + mine.length + '</b><span>Jobs offered</span></div>' +
      '<div class="tile stat"><b>' + mine.filter(function (b) { return b.status === 'paid'; }).length + '</b><span>Completed &amp; paid</span></div>' +
      '<div class="tile stat"><b>' + money(total) + '</b><span>Earned</span></div>' +
    '</div>' +

    (mine.length ? '<div class="grid" style="gap:14px">' + mine.map(function (b) {
      var c = b.crew.filter(function (x) { return x.helperId === hid; })[0];
      var pending = c.status === 'pending';
      return '<div class="card"><div class="card-body">' +
        '<div class="between" style="margin-bottom:10px"><b style="font-family:Georgia,serif;font-size:17px">' + esc(b.id) + '</b>' + badge(b.status) + '</div>' +
        '<div class="grid g3" style="gap:12px">' +
          '<div><div class="tiny muted">Date</div><b>' + fmtDate(b.date) + '</b></div>' +
          '<div><div class="tiny muted">Venue</div><b>' + esc(b.venue) + ', ' + esc(b.area) + '</b></div>' +
          '<div><div class="tiny muted">Your rate</div><b>' + money(c.rate) + '</b></div>' +
        '</div>' +
        '<p class="small muted" style="margin-top:12px">' + esc(b.task) + ' \u00B7 ' + esc(b.slot) + '</p>' +
        (pending ? '<div class="row" style="margin-top:14px">' +
          '<button class="btn btn-primary btn-sm" data-act="helper-accept" data-id="' + b.id + '">Accept job</button>' +
          '<button class="btn btn-ghost btn-sm" data-act="helper-decline" data-id="' + b.id + '">Decline</button>' +
        '</div>' : '') +
      '</div></div>';
    }).join('') + '</div>'
    : '<div class="card"><div class="empty"><div class="big">\uD83D\uDD14</div><h3>No jobs offered yet</h3>' +
      '<p class="small muted">New booking requests will appear here.</p></div></div>') +
  '</div>';
}

/* -------------------------------------------------------------- admin ---- */
function viewAdmin() {
  if (!db.user || db.user.role !== 'admin') return viewHome();
  var pending = db.helpers.filter(function (h) { return !h.approved; });
  var approved = db.helpers.filter(function (h) { return h.approved; });

  return '<div class="wrap">' +
    '<div class="page-head"><span class="eyebrow">Admin</span><h1>Helper approval</h1>' +
    '<p>Only approved helpers appear in customer search results.</p></div>' +

    '<div class="grid g4" style="margin-bottom:24px">' +
      '<div class="tile stat"><b>' + db.helpers.length + '</b><span>Helper profiles</span></div>' +
      '<div class="tile stat"><b>' + approved.length + '</b><span>Approved</span></div>' +
      '<div class="tile stat"><b>' + pending.length + '</b><span>Awaiting approval</span></div>' +
      '<div class="tile stat"><b>' + db.bookings.length + '</b><span>Bookings</span></div>' +
    '</div>' +

    (pending.length ? '<div class="card" style="margin-bottom:20px"><div class="card-head"><b>Awaiting approval</b></div>' +
      '<div class="card-body"><div class="grid" style="gap:10px">' + pending.map(function (h) {
        return '<div class="helper" style="cursor:default">' +
          '<span class="h-av">' + esc(initials(h.name)) + '</span>' +
          '<span class="h-main"><b>' + esc(h.name) + '</b>' +
            '<span class="meta">' + esc(h.skills.join(' \u00B7 ')) + ' \u00B7 ' + esc(h.areas.join(', ')) + '</span></span>' +
          '<button class="btn btn-primary btn-sm" data-act="approve" data-id="' + h.id + '">Approve</button>' +
        '</div>';
      }).join('') + '</div></div></div>' : '') +

    '<div class="card"><div class="card-head"><b>All helpers</b><span class="k">' + approved.length + ' active</span></div>' +
      '<div class="card-body" style="padding:0"><table class="t">' +
      '<thead><tr><th>Helper</th><th>Skills</th><th>Areas</th><th class="r">Rate</th><th class="r">Rating</th><th class="r">Jobs</th></tr></thead><tbody>' +
      approved.map(function (h) {
        return '<tr><td><b>' + esc(h.name) + '</b></td><td class="small">' + esc(h.skills.join(', ')) + '</td>' +
          '<td class="small">' + esc(h.areas.join(', ')) + '</td>' +
          '<td class="r">' + money(h.rate) + '</td><td class="r">' + h.rating.toFixed(1) + '</td><td class="r">' + h.jobs + '</td></tr>';
      }).join('') + '</tbody></table></div></div>' +

    '<div class="card" style="margin-top:20px"><div class="card-head"><b>All bookings</b></div>' +
      '<div class="card-body" style="padding:0">' +
      (db.bookings.length ? '<table class="t"><thead><tr><th>ID</th><th>Date</th><th>Customer</th><th>Task</th><th class="r">Total</th><th class="r">Status</th></tr></thead><tbody>' +
        db.bookings.map(function (b) {
          return '<tr><td>' + esc(b.id) + '</td><td>' + fmtDate(b.date) + '</td><td>' + esc(b.customer) + '</td>' +
            '<td>' + esc(b.task) + '</td><td class="r">' + money(totalOf(b)) + '</td>' +
            '<td class="r">' + badge(b.status) + '</td></tr>';
        }).join('') + '</tbody></table>'
        : '<div class="empty">No bookings yet.</div>') +
      '</div></div>' +

    '<div class="row" style="margin-top:22px"><button class="btn btn-ghost" data-act="reset">Reset demo data</button></div>' +
  '</div>';
}
