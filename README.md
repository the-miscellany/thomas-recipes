# Thomas Family Recipes

Recipes from the Thomas / Valters recipe book, plus the ones family and friends share with us. Live at [recipes.thomasarchive.com](https://recipes.thomasarchive.com), and part of [The Thomas Archive](https://thomasarchive.com).

It's a small static site built with [Astro](https://astro.build). Every recipe is a Markdown file in this repo, so adding one means adding a file.

## What's on the site

- **Home page:** a random featured recipe, browsing by category and by cook, and a link to every recipe.
- **All recipes (`/recipes/`):** search, category and cook filters, and grouping by category, cook or A–Z. Filters are kept in the URL, so `/recipes/?by=rae-valters` shows all of Rae's recipes.
- **Recipe pages:** made for cooking from a phone. Ingredients can be ticked off, steps can be tapped as done, quantities scale ½× to 3×, "Keep screen on" stops the phone from sleeping, and there's a clean print view.

## Running it locally

You need Node 22.12 or later.

```bash
npm install
npm run dev
```

The site runs at http://localhost:4321 and reloads as you edit. To try it on your phone, run `npm run dev -- --host` and open the "Network" address it prints on a phone on the same Wi-Fi.

| Command           | What it does                                   |
| :---------------- | :--------------------------------------------- |
| `npm run dev`     | Start the dev server at `localhost:4321`       |
| `npm run build`   | Build the site to `dist/` and check every recipe |
| `npm run preview` | Serve the built site from `dist/`              |

## Adding a recipe

1. Create `src/content/recipes/<recipe-name>.md`. Use lowercase words separated by hyphens; the file name becomes the URL (`/recipes/<recipe-name>/`).
2. Fill it in using the template below.
3. Run `npm run build`. It fails with a clear message if a field is missing or misspelled.
4. Open a pull request. Merging to `master` publishes the site.

```markdown
---
title: Grandma's Cornbread
description: One line shown on the home page and in link previews. # optional
contributor: Jacqui Valters
source: Recipe book, p. 12 # optional
sourceUrl: https://example.com/original # optional, makes the source a link
added: 2026-10-11
category: Breads & doughs
servings: 8 # optional, shown and scaled on the page
yield: One 9-inch pan # optional, for things that aren't "servings"
prepTime: 10 min # optional
cookTime: 25 min # optional
tags: [bread, side]
image: ./images/cornbread.jpg # optional
imageAlt: Cornbread in a cast iron pan # optional, describes the photo
ingredients:
  - 1 cup cornmeal
  - 1 cup flour
  - section: Topping # optional groups
    items:
      - 2 tbsp honey
---

## Steps

1. Each step is a numbered list item.
2. Use several `##` headings with their own numbered lists for recipes in parts.

## Notes

Stories, substitutions and tips.
```

**Category** must be one of: Mains, Breakfast, Breads & doughs, Baking & desserts, Sides & sauces, Drinks. The list lives in `src/lib/categories.ts`.

**Ingredients** should start with the quantity (`2`, `400g`, `1/2`, `1 1/2`, `½` or `2-3`) so the scaler can adjust it. Lines without a leading number, like "Salt and pepper", are left as they are. Only the first number on a line is scaled, so put alternatives on their own line rather than in brackets.

**Contributor** is the person's full name, spelled the same way every time, because it's used to group and filter recipes.

**Photos** go in `src/content/recipes/images/`, named after the recipe. Use a landscape or portrait photo at least 1200px wide. The site resizes it and strips its metadata. The photo is cropped to 4:3 at the top of the recipe page and 3:2 when featured, so keep the food near the middle.

## Writing style

- **British English:** aubergine, courgette, coriander, plain flour, tomato purée, chilli, hob.
- **Keep each cook's own measurements:** cups, °F or grams, whatever they wrote.
- **Credit published sources and reword them.** If a recipe comes from a book, website or video, say so in `source` and link it in `sourceUrl`. Write the steps in your own words rather than copying them, because the site is public. Ingredient lists are fine to keep.

## Project layout

```text
src/
  content/recipes/     one Markdown file per recipe
  content/recipes/images/  recipe photos
  content.config.ts    the recipe fields and their rules
  lib/categories.ts    the category list
  lib/quantity.ts      ingredient quantity parsing for the scaler
  pages/index.astro    home page
  pages/recipes/       all-recipes page and individual recipe pages
  pages/about.astro    about page
  components/          recipe list and cook avatar
  layouts/Layout.astro page shell, header and footer
  styles/global.css    colours, fonts and shared styles
```

## Deploying

The site is hosted on Netlify, which builds it from `master` using the settings in `netlify.toml`. Every merge to `master` goes live within a minute or two. With deploy previews turned on in Netlify, each pull request also gets its own preview link. DNS for thomasarchive.com is also on Netlify.
