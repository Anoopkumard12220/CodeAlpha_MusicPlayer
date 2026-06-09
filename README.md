# Wavify — Music Player 🎵

A music player web app I built as part of my Frontend Developer internship at **CodeAlpha** (Task 2).

Honestly started as a simple player but then I kept adding stuff and it turned into something I'm actually pretty proud of. The vinyl spin animation alone took me way too long to get right lol.

---

## What it looks like

Split-screen layout — left side has the spinning vinyl record with a live audio visualizer, right side has all the controls and the queue. Dark theme with a purple-pink gradient accent throughout.

---

## Features

- Spinning vinyl disc animation while playing
- Real-time audio frequency visualizer (Web Audio API + Canvas)
- Play / Pause / Previous / Next
- Seekable progress bar (click or drag)
- Volume control + mute toggle
- Shuffle mode
- Repeat mode
- Dynamic playlist with animated "now playing" bars
- Toast notifications on track change
- iTunes API integration with fallback tracks if API fails
- Keyboard shortcuts: `Space` play/pause, `←` `→` prev/next, `M` mute
- Fully responsive (works on mobile too)

---

## Tech used

- HTML5
- CSS3 (no frameworks, just vanilla CSS)
- Vanilla JavaScript (ES6)
- Web Audio API for the visualizer
- Canvas API for drawing the frequency bars
- iTunes Search API (free, no key needed)

No React, no libraries, no build tools. Just three files.

---

## Project structure

```
CodeAlpha_MusicPlayer/
├── index.html
├── style.css
└── script.js
```

---

## How to run

Just open `index.html` in a browser. That's it.

No npm install, no setup, no config. It fetches tracks from the iTunes preview API on load. If that fails (network issue or no results), it falls back to a hardcoded list of tracks automatically.

---

## A few things I learned

- Working with the Web Audio API is tricky at first — browsers block AudioContext until a user gesture happens, so I had to wire up the analyser node only after the first play click
- CSS `repeating-radial-gradient` for the vinyl grooves effect was something I'd never used before, turned out really clean
- Drag-to-seek on a progress bar sounds simple but handling `mousedown` → `mousemove` → `mouseup` across the whole document (not just the element) is one of those things you only figure out by breaking it first

---

## Internship

Built during my **Frontend Developer Internship at CodeAlpha**.

---

*Built by Anoop Dubey 🚀*
