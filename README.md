# Blast Radius

Shows a designer what a design system change will touch, before anyone makes it.

It runs on [Blade](https://github.com/razorpay/blade), Razorpay's open source design system. This is an independent project, not made by Razorpay.

## What works today

- Pick Button, Input or Chip and a new corner radius
- Compare two ways to make the change: only that component, or the shared 8px value
- See the affected components, with links to the exact lines in Blade
- See the warnings and the exact code edit

## What it doesn't do yet

- The preview is drawn by hand, not Blade's real components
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
```

Open `index.html`.

## Files

- `scan.mjs` reads Blade's code and writes `data.json`
- `template.html` is the screen
- `build.mjs` puts the data into the screen and writes `index.html`
