/* ============================================================
   data.js — seed data + persistence
   ============================================================ */
'use strict';

var DB_KEY = 'whbs_v1';

var SKILLS = ['Shifting', 'Room setting', 'Decoration', 'Lighting', 'Serving', 'Cleaning'];

var AREAS = ['Vaishali', 'Indirapuram', 'Kaushambi', 'Raj Nagar', 'Vasundhara',
             'Crossings Republik', 'Mohan Nagar', 'Sahibabad'];

var SLOTS = ['08:00 - 18:00', '09:00 - 17:00', '12:00 - 22:00', '06:00 - 14:00'];

var SEED = [
  { name: 'Ramesh Kumar',   skills: ['Shifting', 'Room setting'],                 areas: ['Vaishali', 'Indirapuram'],      rate: 800, rating: 4.8, jobs: 64, distance: 2 },
  { name: 'Suresh Yadav',   skills: ['Shifting'],                                  areas: ['Vaishali', 'Kaushambi'],         rate: 750, rating: 4.6, jobs: 41, distance: 4 },
  { name: 'Mohan Lal',      skills: ['Decoration', 'Lighting'],                    areas: ['Vaishali', 'Vasundhara'],        rate: 900, rating: 4.4, jobs: 28, distance: 6 },
  { name: 'Dinesh Singh',   skills: ['Room setting', 'Shifting'],                  areas: ['Vaishali', 'Sahibabad'],         rate: 700, rating: 3.9, jobs: 12, distance: 9 },
  { name: 'Anil Verma',     skills: ['Shifting', 'Cleaning'],                      areas: ['Indirapuram', 'Vaishali'],       rate: 780, rating: 4.7, jobs: 53, distance: 3 },
  { name: 'Rajesh Gupta',   skills: ['Decoration'],                                areas: ['Indirapuram', 'Kaushambi'],      rate: 950, rating: 4.5, jobs: 37, distance: 5 },
  { name: 'Vikas Sharma',   skills: ['Serving', 'Cleaning'],                       areas: ['Vaishali', 'Indirapuram'],       rate: 650, rating: 4.2, jobs: 22, distance: 2 },
  { name: 'Sunil Prasad',   skills: ['Shifting', 'Lighting'],                      areas: ['Kaushambi', 'Vaishali'],         rate: 720, rating: 4.1, jobs: 19, distance: 7 },
  { name: 'Mahesh Chauhan', skills: ['Room setting', 'Decoration'],                areas: ['Vasundhara', 'Vaishali'],        rate: 850, rating: 4.3, jobs: 31, distance: 5 },
  { name: 'Arjun Nair',     skills: ['Shifting'],                                  areas: ['Raj Nagar', 'Vasundhara'],       rate: 800, rating: 4.9, jobs: 72, distance: 8 },
  { name: 'Pankaj Rana',    skills: ['Decoration', 'Lighting'],                    areas: ['Raj Nagar', 'Mohan Nagar'],      rate: 880, rating: 4.0, jobs: 16, distance: 10 },
  { name: 'Deepak Kumar',   skills: ['Serving', 'Room setting'],                   areas: ['Mohan Nagar', 'Vaishali'],       rate: 700, rating: 4.4, jobs: 26, distance: 6 },
  { name: 'Santosh Yadav',  skills: ['Shifting', 'Cleaning'],                      areas: ['Crossings Republik', 'Vaishali'], rate: 760, rating: 4.2, jobs: 34, distance: 11 },
  { name: 'Harish Meena',   skills: ['Lighting', 'Decoration'],                    areas: ['Sahibabad', 'Vaishali'],         rate: 820, rating: 4.6, jobs: 45, distance: 7 },
  { name: 'Naveen Bhatt',   skills: ['Room setting', 'Serving'],                   areas: ['Crossings Republik', 'Indirapuram'], rate: 690, rating: 3.8, jobs: 9, distance: 12 },
  { name: 'Om Prakash',     skills: ['Shifting', 'Decoration', 'Lighting'],        areas: ['Vaishali', 'Vasundhara'],        rate: 900, rating: 4.7, jobs: 58, distance: 4 }
];

var db = null;
var storageOk = true;

function freshDB() {
  return {
    user: null,
    helpers: SEED.map(function (h, i) {
      return {
        id: 'h' + (i + 1),
        name: h.name,
        skills: h.skills.slice(),
        areas: h.areas.slice(),
        rate: h.rate,
        rating: h.rating,
        jobs: h.jobs,
        distance: h.distance,
        approved: i !== 14          /* one helper starts unapproved for the admin demo */
      };
    }),
    bookings: [],
    seq: 8842
  };
}

function loadDB() {
  try {
    var raw = localStorage.getItem(DB_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.helpers && parsed.helpers.length) return parsed;
    }
  } catch (e) { storageOk = false; }
  return freshDB();
}

function saveDB() {
  try { localStorage.setItem(DB_KEY, JSON.stringify(db)); }
  catch (e) { storageOk = false; }
}

function resetDB() {
  db = freshDB();
  saveDB();
}

function helperById(id) {
  for (var i = 0; i < db.helpers.length; i++) if (db.helpers[i].id === id) return db.helpers[i];
  return null;
}

function bookingById(id) {
  for (var i = 0; i < db.bookings.length; i++) if (db.bookings[i].id === id) return db.bookings[i];
  return null;
}

function nextBookingId() {
  db.seq += 1;
  return 'BK-' + db.seq;
}
