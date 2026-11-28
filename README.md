WEDDING HELPER BOOKING SYSTEM â€” WORKING WEB APP
===============================================
Babu Banarsi Das Institute of Technology, Ghaziabad â€” Department of CSE
Saurabh (2500350100061) . Vansh (2500350100070) . Yash (2500350100076)
Guide: Mr. Dev Sir


1. HOW TO RUN IT
----------------
Double-click either of these two files. It opens in Edge / Chrome. That is it.

   Wedding_App\index.html                            <- the app itself
   Wedding_Helper_Booking_System_App.html            <- the SAME app as ONE file

No installation. No server. No internet connection. Nothing to configure.


2. WHICH ONE SHOULD I SEND TO SOMEONE?
--------------------------------------
Wedding_Helper_Booking_System_App.html  (65 KB, everything inside one file)

Send that single file over WhatsApp, e-mail, pen drive or Google Drive. Whoever
receives it double-clicks it and the full app runs on their machine.


3. HOW TO GET A PROPER PUBLIC LINK  (about 30 seconds, free)
------------------------------------------------------------
Netlify Drop â€” no account needed to start:

   1. Open  https://app.netlify.com/drop
   2. Drag the whole  Wedding_App  folder onto the page
   3. Wait ~10 seconds. Netlify shows a link like
         https://cheerful-cat-1a2b3c.netlify.app
   4. Send that link to anyone.

GitHub Pages (if you already have a GitHub account):

   1. Create a public repository, e.g.  wedding-helper-booking
   2. Upload index.html, styles.css and the js folder
   3. Settings > Pages > Branch: main > / (root) > Save
   4. Your link:  https://<username>.github.io/wedding-helper-booking/

OneDrive (you already have it â€” the project is inside OneDrive):

   1. Right-click Wedding_Helper_Booking_System_App.html
   2. Share > Anyone with the link > Copy link
   3. Send it. The receiver downloads the file and opens it.

NOTE: a public link only serves the files. The app still keeps every booking in
the visitor's own browser, so each person sees their own data. That is intended
for a demo â€” the synopsis describes the MongoDB version for real deployment.


4. DEMO ACCOUNTS  (no password â€” pick a role)
---------------------------------------------
Customer   Priya Sharma    priya@demo.in     books helpers
Helper     Ramesh Kumar    ramesh@demo.in    accepts / declines jobs
Admin      Project Admin   admin@demo.in     approves helper profiles


5. THE DEMO WALKTHROUGH  (5 minutes, in this order)
---------------------------------------------------
  a. Home                 -> Book helpers
  b. Sign in              -> Priya Sharma
  c. Describe the job     -> keep the defaults, or type a sentence and press
                             "Read my sentence" to watch it auto-fill
  d. Available helpers    -> pick 4. Only helpers who are free on that date and
                             work in that area appear, ranked by rating + distance
  e. Confirm              -> "Lock slots & confirm" creates a booking number
  f. Booking sheet        -> Simulate helper responses -> Mark work started ->
                             Mark work completed -> Pay -> give a star rating
  g. Sign out, sign in as Ramesh Kumar -> My jobs: Accept job (or Decline)
  h. Sign out, sign in as Project Admin -> approve Naveen Bhatt, then go and book
                             again: he now appears in the results
  i. Admin page -> "Reset demo data" puts everything back to a clean state

Useful thing to show a examiner: book a helper on a date, then start a second
booking on the SAME date â€” that helper is dimmed and refuses to be picked. That
is the exclusive slot lock, the main technical idea in the synopsis.


6. WHAT IS IMPLEMENTED
----------------------
  - role sign-in for customer, helper and admin
  - job description form + free-text auto-fill (the Grok-style step)
  - discovery filtered by skill, area and genuine date availability
  - ranking by rating, completed jobs and distance
  - exclusive slot lock, with double-booking refused
  - booking sheet with crew, per-helper rates and a running total
  - helper accept / decline from the helper account
  - admin approval, and unapproved helpers stay hidden from customers
  - day timeline: request, confirmed, started, completed, paid
  - hours recorded and payment computed from those hours
  - star rating + comment stored against the booking
  - all data saved in localStorage, and a reset button to start over


7. FILES
--------
  index.html        app shell
  styles.css        maroon + gold theme, responsive
  js\data.js        seed helpers, areas, skills, storage
  js\ui.js          formatting, navigation, ranking, slot availability
  js\views.js       every screen rendered as HTML
  js\app.js         routing, sign-in and all button actions
  ..\make_wedding_app.py   rebuilds the single-file version
  ..\build_wedding.ps1     rebuilds the documents, decks and this app

