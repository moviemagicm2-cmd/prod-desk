# Prod Desk

**Write the film. Plan the shoot.**

### ▶ [Use it online, free: moviemagicm2-cmd.github.io/prod-desk/app](https://moviemagicm2-cmd.github.io/prod-desk/app)

Nothing to install. Opens in Chrome or Edge. Or [download it](#how-to-use-it-on-your-own-computer) and run it on your own computer.

Prod Desk is a free film production desk that runs on your own computer. Write the script in English or any of 22 Indian languages, then break it down, build the shot list, plan casting, crew, locations and gear, schedule the shoot and print call sheets.

- **Free and open source** (MIT licence)
- **Works offline.** No account, no sign-up, no internet needed after the first install
- **Private.** Your scripts never leave your computer. Nothing is uploaded anywhere
- **English and 22 Indian languages**: Assamese, Bengali, Bodo, Dogri, Gujarati, Hindi, Kannada, Kashmiri, Konkani, Maithili, Malayalam, Manipuri, Marathi, Nepali, Odia, Punjabi, Sanskrit, Santali, Sindhi, Tamil, Telugu and Urdu

---

## What it does

| Screen | What you get |
|---|---|
| **Script** | Screenplay editor with proper formatting. Open `.txt`, `.fountain`, `.pdf`, `.docx`, `.doc`, `.rtf` or `.odt` files |
| **Breakdown** | Scenes, characters, props, wardrobe and sound effects pulled out of the script |
| **Shots** | Shot list per scene: size, angle, lens, movement, who is in frame |
| **Casting / Crew / Locations / Gear** | Tables you can fill in and edit |
| **Schedule** | Plan shoot days |
| **Call sheets** | Ready-to-print call sheets for each day |
| **Export** | Script as Fountain, Word (.docx / .doc) or plain text; script, shot list, breakdown and call sheets as PDF (print); the full project file |

---

## Versions

| Version | See the code | Download |
|---|---|---|
| **Version 2** (new) | [v2.0.0](https://github.com/moviemagicm2-cmd/prod-desk/tree/v2.0.0) | [ZIP](https://github.com/moviemagicm2-cmd/prod-desk/archive/refs/tags/v2.0.0.zip) |
| **Version 1** (previous) | [v1.0.0](https://github.com/moviemagicm2-cmd/prod-desk/tree/v1.0.0) | [ZIP](https://github.com/moviemagicm2-cmd/prod-desk/archive/refs/tags/v1.0.0.zip) |

The online version is always the newest one. To use version 1, download its ZIP and run it on your own computer.

## New in version 2

- Scripts in 22 Indian languages, with Urdu, Kashmiri and Sindhi set from the right
- Save as PDF on every screen
- A cleaner blue look, with a soft grey dark mode
- Word export (.docx and .doc) in all 22 languages
- Tall letters are no longer cut at PDF page breaks

---

## How to use it online

Open **https://moviemagicm2-cmd.github.io/prod-desk/app** in Chrome or Edge and start writing.

The website only delivers the program. Your scripts are kept in your own browser and are never uploaded, the same as the downloaded version.

---

## How to use it on your own computer

### Step 1: Install Node.js (one time only)

Download and install the **LTS** version from **https://nodejs.org** (version 20 or newer). Click Next through the installer and keep the default options.

### Step 2: Download Prod Desk

On this GitHub page, click the green **Code** button, then **Download ZIP**. Unzip it anywhere, for example on your Desktop.

(If you use git: `git clone` this repository instead.)

### Step 3: Start it

**Windows:** double-click **`Start-Prod-Desk.bat`**

**Mac / Linux:** open a terminal in the folder and run:

```
sh start-prod-desk.sh
```

The first start takes a few minutes, because it downloads the parts it needs (about 150 MB) and builds the app. After that it starts in a few seconds.

Your browser opens **http://localhost:5173/app** by itself. Use **Chrome** or **Edge**.

Keep the black terminal window open while you work. Close it to stop Prod Desk.

### Prefer typing commands?

```
npm install
npm start
```

Then open http://localhost:5173/app

---

## Where is my work saved?

Your production is saved **inside your browser** on this computer, automatically.

- To **back it up** or **move it to another computer**: press **Save** in the top bar. You get a file that ends in `.prod-desk.json`. Keep it safe.
- To **open it again**: use **File → Open** and pick that file.
- If you clear your browser's history and site data, unsaved work in the browser is deleted, so press **Save** often.

---

## Script writing tips

- New scene: `INT. OFFICE - NIGHT`, `EXT. BUS STAND - DAY`
- Character first appearance in capitals with age: `RAVI (28)`
- Dialogue: the NAME in capitals on its own line, then the lines below it
- Sounds in capitals: `Thunder CRASHES.`

---

## For developers

Built with React 18 and Vite 5. No backend: the whole app is static files plus a tiny Node server (`server.mjs`) that serves them.

```
src/tool      the tool itself (screens, script reader, file import and export)
src/site      the landing page
src/theme.css colours, fonts and shared styles
public        the browser tab icon
scripts       a small step that runs after each build
server.mjs    the small server that shows the built app
```

| Command | What it does |
|---|---|
| `npm install` | Download the parts it needs |
| `npm run build` | Build the app into `dist/` (run after every change in `src`) |
| `npm start` | Serve the built app on http://localhost:5173 (builds first if `dist/` is missing) |

Set the `PORT` environment variable to use a different port.

The online version is published by GitHub Pages: `.github/workflows/pages.yml` rebuilds and publishes the site on every push to `main`. To build for a sub-folder yourself, set `BASE_PATH` (for example `BASE_PATH=/prod-desk/ npm run build`).

Contributions and bug reports are welcome. Please open an issue.

---

## Credits

Made with React, Vite, [pdf.js](https://mozilla.github.io/pdf.js/) and fonts from [Fontsource](https://fontsource.org) (Courier Prime, Anek Kannada, Noto Sans Kannada, Tiro Kannada and others). Each keeps its own open licence.

## Licence

[MIT](LICENSE): free to use, change and share.
