# Tarikh Calculator Widget

A minimalist floating desktop widget built with **Tauri + Vite + Vanilla JS** for calculating target dates from a start date and day offset, automatically adjusting forward to the next working day for Sabah weekends (Saturday & Sunday) and Sabah 2027 public holidays.

## Features

- Floating, frameless widget (`460 × 380`), pinned always-on-top by default with a **Pin to Top** toggle.
- **Light / Dark Mode** toggle persisted in `localStorage`.
- Instant calculation on every input change (`Tarikh Mula` + `Jumlah Hari`, supporting negative offsets).
- Automatic forward adjustment for Sabah weekends (Saturday & Sunday) and Sabah 2027 public holidays.
- One-line Malay result display (e.g., `Isnin, 8 Mac`) with adjustment details below.
- Quick **Salin Tarikh** (copy to clipboard) and **Hari Ini / Reset** buttons.

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Rust & Cargo](https://www.rust-lang.org/tools/install)
- [Tauri v2 system dependencies](https://v2.tauri.app/start/prerequisites/) for your OS

## Development

Install dependencies and launch the Tauri widget in development mode:

```bash
npm install
npm run tauri dev
```

## Build

Build the standalone desktop application bundle:

```bash
npm run tauri build
```
