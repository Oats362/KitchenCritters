# Kitchen Critters Timer

A cooking timer where a critter hatches from an egg and evolves while your food cooks. When the timer ends, your critter reaches its final form, a chime plays, and the critter is added to your collection.

Built with plain HTML, CSS and JavaScript. No frameworks and no image files: every critter is drawn with SVG code.

## Features

- Preset timers for common foods (eggs, pasta, rice, cookies, resting steak), plus custom times
- Three original critter species, each with four evolution stages (egg, baby, grown, final form)
- A progress ring that fills as the food cooks
- Start, pause, resume and reset
- A chime made with the Web Audio API when the food is ready
- The remaining time shows in the browser tab title
- A collection of every critter you have fully evolved, saved in your browser

## How to run it

Open `index.html` in any web browser. That's it.

To put it online for free with GitHub Pages: in your repository, go to **Settings > Pages**, set the source to the `main` branch, and save. GitHub gives you a link you can share.

## How it works

| File | What it does |
| --- | --- |
| `index.html` | Page layout: preset buttons, custom time form, the critter stage and the controls |
| `style.css` | Colors, layout and the wobble, bounce and flash animations |
| `critters.js` | Critter data (names, colors) and the functions that draw each species as SVG |
| `app.js` | Timer logic, button handling, sound and the saved collection |

**Accurate timing.** The timer saves the exact time it should end instead of subtracting one second per tick. Browsers slow down timers in background tabs, so counting ticks drifts over a long cook. Comparing the current time to the end time is always correct.

**Evolution.** `stageForProgress()` turns the fraction of time passed into a stage: under 25% is the egg, 25–60% is the baby, 60–100% is grown, and 100% is the final form. Each time the stage changes, the critter is redrawn with a short flash animation.

**Drawing.** Each species has its own drawing function that builds an SVG string. The body gets bigger at each stage, and details are added as it grows, like more dumpling pleats, longer noodle hair, a cherry and finally a chef hat.

**Saving.** The collection is stored in `localStorage` as a small JSON object. Reads and writes are wrapped in `try/catch` so the app still works if the browser blocks storage.

## Ideas for next steps

- Run several timers at once, for cooking a full meal
- Add more species and let the user choose which egg to hatch
- Send a browser notification when the food is ready

## Note

This project was built with AI assistance. All critters are original designs.
