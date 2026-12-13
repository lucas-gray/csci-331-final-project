# CSCI 331 Fall 2026 Final Project

Bike Builder — pick parts for a bike and check if they fit.

Live site: https://lucas-gray.github.io/csci-331-final-project/

## Features

- 15 part categories, from Frame to Brake Rotor
- Pick one part per category; each pick is remembered
- Interfacing parts compatibility check
- All part data lives in `app/builder/parts.json` — adding a part means editing one file

## Tech stack

- Next.js 16 (App Router, client components)
- CSS modules, no backend
- Deployed to GitHub Pages via static export (served from the `docs/` folder)

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000

## Data sources

- Bike data (modified): © Bike Index and Bike Book contributors, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- Seatpost specs: [Ritchey Logic](https://ritcheylogic.com/bike/seatposts/comp-2-bolt-seatpost)
