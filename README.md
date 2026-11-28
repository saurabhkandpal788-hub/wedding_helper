# Wedding Helper Booking System — Website

A working web app where customers book verified helpers for **wedding shifting, room setting and decoration**. Built as the live prototype for a college project (B.Tech CSE, BBDIT Ghaziabad).

> **Live demo:** open `index.html` in any browser — no install, no server, no internet needed.

## Demo accounts (no password — pick a role)

| Role | Name | Email |
|------|------|-------|
| Customer | Priya Sharma | `priya@demo.in` |
| Helper | Ramesh Kumar | `ramesh@demo.in` |
| Admin | Project Admin | `admin@demo.in` |

## How to run

1. Download / clone this repo.
2. Double-click `index.html` — it opens in Edge / Chrome.
3. Or serve the folder: `python -m http.server 8765` and open `http://localhost:8765`.

All data is stored in the visitor's own browser (`localStorage`). Nothing is sent to a server.

## 5-minute walkthrough

1. **Book helpers** → sign in as **Priya Sharma**
2. In *"Or describe it in one sentence"*, type: `Need four people on 12 Nov to shift furniture in Vaishali` → **Read my sentence** → watch the form auto-fill
3. **Find helpers →** → pick 4 → **Lock slots & confirm**
4. On the booking sheet: **Simulate helper responses → Mark work started → Mark work completed → Pay → rate 5 stars**
5. Sign out → **Ramesh Kumar** → **My jobs** → **Accept job**
6. Sign out → **Project Admin** → approve **Naveen Bhatt**
7. **The trick:** book a helper on 12 Nov, then start a second booking for the same date — that helper goes dim and refuses to be picked (exclusive slot lock)

## What's implemented

- Role sign-in for customer, helper and admin
- Job description form + free-text auto-fill (the Grok-style step)
- Discovery filtered by skill, area and **genuine date availability**
- Ranking by rating, completed jobs and distance
- **Exclusive slot lock** — no double booking (unique index on helper + date + slot)
- Booking sheet with crew, per-helper rates and running total
- Helper accept / decline from the helper account
- Admin approval — unapproved helpers stay hidden from customers
- Day timeline: request → confirmed → started → completed → paid
- Hours recorded, payment computed from recorded hours
- Star rating + comment stored against the booking
- Reset button to wipe demo data

## Tech stack (prototype)

- **Frontend:** vanilla HTML, CSS, JavaScript (no build step, no framework)
- **Persistence:** `localStorage` with in-memory fallback
- **Production version** (per the synopsis): React + TypeScript + Node.js + Express + MongoDB, Google OAuth, Grok API for the free-text parser

> Node.js is not installed on the dev machine, so this prototype is a zero-install vanilla build. The behaviour and data model match the academic documents; only the runtime differs.

## Files

```
index.html        app shell
styles.css        maroon + gold theme, responsive
js/data.js        seed helpers, areas, skills, storage
js/ui.js          formatting, navigation, ranking, slot availability
js/views.js       every screen rendered as HTML
js/app.js         routing, sign-in and all button actions
```

## Project

- **Project:** Wedding Helper Booking System — *An Online Marketplace for Event Support Staff*
- **Team:** Saurabh (2500350100061) · Vansh (2500350100070) · Yash (2500350100076)
- **Guide:** Mr. Dev Sir
- **College:** Babu Banarsi Das Institute of Technology, Ghaziabad — Department of CSE (AKTU affiliated)
- **Session:** October 2026

## License

Academic project — free to use for learning and demonstration.
