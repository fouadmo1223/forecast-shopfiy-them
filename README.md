# Forecast

Shopify theme for the Forecast store (forecast-isrtsv7u). Prices are in EGP, English is the main language and Arabic is under `/ar`.

## What is inside

- `sections/fc-*`, `sections/fz-*` - the Forecast sections (home, product, collection, cart, pages)
- `snippets/fc-*`, `snippets/fz-*` - product card, images, header menu panels
- `assets/fc*`, `assets/fx*`, `assets/fz*` - styles and scripts for the animations and interactions
- `templates/*.json` - which sections each page shows, and in what order
- `locales/en.default.json`, `locales/ar.json` - the theme's own English and Arabic text

## Editing

Online Store > Themes > Customize. Pick a section to change its images, titles, text, links and collection.

## Arabic

- Fixed words (buttons, labels) live in the two locale files.
- Text typed into the editor, products, collections and menus are translated with Shopify's Translate & Adapt app.

## Working on the code

```
shopify theme dev --store forecast-isrtsv7u.myshopify.com
shopify theme push --store forecast-isrtsv7u.myshopify.com
```
