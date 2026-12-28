# Blast Radius

Shows a designer what a design system change will touch, before anyone makes it.

It runs on [Blade](https://github.com/razorpay/blade), Razorpay's open source design system. This is an independent project, not made by Razorpay.

## What works today

- Type a request like "make buttons rounder", or pick Button, Input or Chip and a new corner size. Typed requests are matched with simple rules, not AI
- Play a short demo that drives the real tool
- Compare two ways to make the change: only that component, or the shared 8px value
- See the affected components, with links to the exact lines in Blade
- See a before and after built from Blade's real Button, TextInput and Chip
- See the warnings and the exact code edit

## What it doesn't do yet

- It covers corner radius only
- It finds direct uses, not components further down the chain
- It scans the React code only, not Svelte
- It doesn't change any code

## Run it

Clone Blade next to this folder, then:

```
npm install
npm run scan
npm run build
npm run preview
```

Open `index.html`.

## Files

- `scan.mjs` reads Blade's code and writes `data.json`
- `template.html` is the screen
- `preview/` bundles Blade's published package (12.131.0) into `blade-preview.js`
- `build.mjs` puts the data into the screen and writes `index.html`
