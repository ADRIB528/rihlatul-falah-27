RIHLATUL FALAH 27 — MISSION 80

Files:
- index.html: the complete app
- manifest.webmanifest: installable-app metadata
- sw.js: offline cache for HTTPS hosting
- icon.svg: app icon

Quick start:
1. Open index.html in a modern browser. The daily tracker works locally.
2. For install/offline PWA support, host this folder on HTTPS (for example GitHub Pages), then open the hosted URL in Chrome and choose “Install app” / “Add to Home screen”.

Data:
- All study logs, prayer records, discipline breaks, penalty choices and notes are saved in this browser's local storage.
- There is no account, cloud sync or automatic cross-device backup.
- Use Mission rules → Export backup regularly. Restore it on another device using Import.

Study logic:
- The carry-forward balance uses 11 hours per project day. Each completed deficit hour adds one deficit penalty unit; fractions remain in the balance until a full hour accumulates. Extra study reduces the balance, never below zero.
- One discipline break adds one unit. The total is capped at 3 penalty units per day.
- Weekly goal is 80 hours in each seven-day project week starting 1 Jan 2027. Monthly goal is 350 hours per calendar month.
