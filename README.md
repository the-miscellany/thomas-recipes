# Thomas Family & Friends

Recipes from the Thomas / Valters recipe book, plus the ones family and friends share with us. Live at [recipes.thomasarchive.com](https://recipes.thomasarchive.com), and part of [The Thomas Archive](https://thomasarchive.com).

It's a small static site built with [Astro](https://astro.build). Every recipe is a Markdown file in this repo, so adding one means adding a file.

## What's on the site

- **Home page:** a "Browse all recipes" button (top and bottom), a random featured recipe with a "Something else" shuffle, and a row of category stickers.
- **All recipes (`/recipes/`):** search, a row of category chips, a row of cooks, and a Group by menu (category, cook or A–Z). Each recipe is a card coloured by its category, showing its photo or, without one, its emoji. Filters are kept in the URL, so `/recipes/?by=rae-valters` shows all of Rae's recipes.
- **Recipe pages:** made for cooking from a phone. The header has the category and an emoji badge (or the photo), and the ingredients and method sit on plain cards so they're easy to read at the hob. Ingredients can be ticked off, steps can be tapped as done, quantities scale ½× to 3×, a Metric / Imperial switch converts amounts and temperatures, "Keep screen on" stops the phone from sleeping, and there's a clean print view.

## Running it locally

You need Node 24 (the version in `.nvmrc`, and what Netlify builds with).

```bash
npm install
npm run dev
```

The site runs at http://localhost:4321 and reloads as you edit. If you change the recipe fields in `src/content.config.ts`, restart the dev server; it doesn't pick up new fields until then. To try it on your phone, run `npm run dev -- --host` and open the "Network" address it prints on a phone on the same Wi-Fi.

| Command           | What it does                                   |
| :---------------- | :--------------------------------------------- |
| `npm run dev`     | Start the dev server at `localhost:4321`       |
| `npm run build`   | Build the site to `dist/` and check every recipe |
| `npm run preview` | Serve the built site from `dist/`              |

## Contributing

There are three ways to add or change a recipe. Pick whichever suits you.

1. **Send it to Sam.** A text, an email or a photo of the recipe card is enough. Say who should be credited and include any story or tips that go with it.
2. **Edit on GitHub.** Make the change in your browser on github.com, with nothing to install. The steps are below.
3. **Ask Claude.** If you use Claude Code, open this repo and describe the change, for example "add this photo to the boller recipe" or "add Mum's flapjack recipe from this photo". `CLAUDE.md` tells Claude the house rules.

Whichever way you choose, changes go through a pull request, and the site updates once it's merged into `master`.

### Finding a recipe's file

Each recipe lives in `src/content/recipes/`, and its file is named after the end of its web address. For example, `recipes.thomasarchive.com/recipes/boller/` is `src/content/recipes/boller.md`.

### Adding a new recipe

1. Create `src/content/recipes/<recipe-name>.md`. Use lowercase words separated by hyphens. The file name becomes the web address, so choose it carefully; changing it later breaks links people have shared.
2. Fill it in using the [recipe template](#recipe-template) below. Set `added` to today's date.
3. If you're working locally, run `npm run build`. It fails with a clear message if a field is missing or misspelled.
4. Open a pull request.

On GitHub: go to `src/content/recipes/`, choose **Add file → Create new file**, name it `<recipe-name>.md`, paste in the template and fill it out. Then choose **Commit changes… → Create a new branch… → Propose changes**.

### Updating a recipe

**Adding a photo**
1. Add the photo to `src/content/recipes/images/`, named after the recipe, for example `boller.jpg`. On GitHub, open that folder and use **Add file → Upload files**.
2. In the recipe's file, add two lines to the frontmatter, the section between the `---` lines:
   ```yaml
   image: ./images/boller.jpg
   imageAlt: Golden boller cooling on wire racks
   ```
   `imageAlt` describes the photo for people using screen readers.
3. To replace an existing photo, upload the new one with the same file name.

See the [photo tips](#photo-tips) for sizes and cropping. Phone photos can carry the location where they were taken, so it's worth turning that off or removing it before uploading.

**Adding a story or tips**
- Tips, substitutions and variations go under a `## Notes` heading at the end of the file.
- A story about the recipe, such as where it came from, who made it, or when it gets cooked, goes under its own `## The story` heading after the notes.
- Short notes from another cook can be credited by name, for example `## Notes from Mat Thomas`.

**Changing the recipe**
- **Ingredients:** edit the list under `ingredients:`. Keep the quantity at the start of each line.
- **Steps:** edit the numbered list under `## Steps`. The numbers don't need to be in order, since the site numbers steps itself.
- **Category, tags, times or servings:** edit those fields in the frontmatter.
- **The person credited:** leave `contributor` as it is unless the credit was wrong. If you've changed someone else's recipe a lot, add a line under `## Notes` saying what you changed.
- **Removing a recipe:** delete its file, along with its photo if it has one.

On GitHub: open the recipe's file, click the **pencil icon** (Edit this file), make your change, then choose **Commit changes… → Create a new branch… → Propose changes**.

### Recipe template

```markdown
---
title: Grandma's Cornbread
description: One line shown on the home page and in link previews. # optional
contributor: Jacqui Valters
source: Recipe book, p. 12 # optional
sourceUrl: https://example.com/original # optional, makes the source a link
added: 2026-10-11
category: Breads & doughs
emoji: 🌽 # optional, shown on the recipe card when there's no photo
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

Tips, substitutions and variations.

## The story

Where the recipe came from, who made it, when it gets cooked.
```

**Category** must be one of: Mains, Breakfast, Breads & doughs, Baking & desserts, Sides & sauces, Drinks. The list, and each category's colour and emoji, live in `src/lib/categories.ts`.

**Emoji** is the one emoji that best matches the dish (🥧 for apple pie, 🫘 for beans on toast). It's shown on the recipe's card and page when there's no photo. Leave it out and the category's emoji is used instead.

**Ingredients** should start with the quantity (`2`, `400g`, `1/2`, `1 1/2`, `½` or `2-3`) so the scaler can adjust it. Lines without a leading number, like "Salt and pepper", are left as they are. Only the first number on a line is scaled, so put alternatives on their own line rather than in brackets.

**Units** are converted on the page, so write each recipe in whatever the cook used. Visitors in a US time zone start on Imperial and everyone else on Metric, until they pick one; their choice is remembered in that browser. Converted amounts are rounded. If the cook gives both, write the second in brackets straight after the first, like `2 1/2 cups (625ml) milk`, and the site shows the cook's own numbers for each. Weights become cups only for the ingredients listed in `src/lib/units.ts`; others become ounces. Cups of anything not listed, like chopped coriander, stay as cups.

**Contributor** is the person's full name, spelled the same way every time, because it's used to group and filter recipes.

### Photo tips

Photos go in `src/content/recipes/images/`, named after the recipe. Use a landscape or portrait photo at least 1200px wide. The site serves resized copies with the metadata removed, but the original you upload is public in this repo. The photo is cropped from the centre: wide on the recipe cards and the home page, and 4:3 on the recipe page, so keep the food near the middle.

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
  lib/categories.ts    the category list, with each category's colour and emoji
  lib/quantity.ts      ingredient quantity parsing for the scaler
  lib/units.ts         metric and imperial conversion, and the visitor's saved choice
  pages/index.astro    home page
  pages/recipes/       all-recipes page and individual recipe pages
  pages/about.astro    about page
  components/          recipe card grid and cook avatar
  layouts/Layout.astro page shell, header and footer
  styles/global.css    colours (light and dark), gingham background and shared styles
astro.config.mjs       site URL, sitemap and fonts (Fraunces and Caveat)
```

## Deploying

The site is hosted on Netlify, which builds it from `master` using the settings in `netlify.toml`. Every merge to `master` goes live within a minute or two. Each pull request also gets its own Netlify preview link, posted on the PR, so you can check a change before merging it. DNS for thomasarchive.com is also on Netlify.
