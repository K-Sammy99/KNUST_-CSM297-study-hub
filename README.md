# CSM 297 Study Hub with Santa 🎅

A static website (plain HTML, CSS and JavaScript). There is no build step and no server code.

## Put it on Vercel (pick one)

**A. Drag and drop (easiest)**
1. Unzip this folder.
2. Go to vercel.com → Add New → Project → "Deploy" an existing folder (or use the Vercel CLI below).

**B. Vercel CLI**
```
npm i -g vercel
cd csm297-hub
vercel          # answer the questions; Framework = "Other", no build command, output = "."
vercel --prod
```

**C. GitHub**
Push this folder to a GitHub repo, then on vercel.com choose Add New → Project → Import that repo.
Set Framework Preset = Other, Build Command = (empty), Output Directory = `.`

## What's inside
- `index.html`, `style.css`: the page
- `js/`: lessons (m1–m5), Santa's board (board.js), live sessions (projects.js, specs.js), SQL lab and ER builder (lab.js), prize game (game.js), exams and extras (extras.js)
- `vendor/`: sql.js (SQLite compiled to WebAssembly), loaded only when the SQL lab opens
- `audio/`: two royalty-free Pixabay tracks and the Santa laugh, loaded only when played
- `fonts/`: Atkinson Hyperlegible (an easy-to-read font)

Progress is stored in each visitor's own browser (localStorage). Nobody needs to sign in.
