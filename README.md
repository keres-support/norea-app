# noREA App

A working prototype of the noREA real estate platform: homes listed by their owners for a flat $799 fee instead of a 5 to 6% agent commission.

**Live demo:** https://keres-support.github.io/norea-app/

## What it does

Switch between a **Buyer** and a **Seller** account at the top of the page.

- **Buyer:** landing page with a commission calculator, map search, listing pages, showing booking on a calendar synced with the seller, offers and counter-offers, market insights, a marketplace of closing professionals, and support tickets.
- **Seller:** property portfolio with a deal room (timeline, milestones, document vault), an AI listing assistant with a photo editor, showing requests, leads, and an offer comparison table.

Everything runs in the browser. Changes are saved in the browser's local storage; use **Reset demo data** in the footer to start over.

## Notes

- Listings, people, firms, statistics and rates are sample data for a fictional metro. No payments are collected.
- On GitHub Pages the listing description is written by the built-in template writer (the Claude-powered writer only runs inside the Claude artifact version).
- No build step: open `index.html` or serve the folder with any static server.
