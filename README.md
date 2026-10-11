# Thomas Family Recipes

Family recipes from our recipe book, published at [recipes.thomasarchive.com](https://recipes.thomasarchive.com). Part of [The Thomas Archive](https://thomasarchive.com).

Built with [Astro](https://astro.build). Each recipe is a Markdown file, and the site is fully static.

## Commands

| Command           | Action                                   |
| :---------------- | :--------------------------------------- |
| `npm install`     | Install dependencies                     |
| `npm run dev`     | Start the dev server at `localhost:4321` |
| `npm run build`   | Build the site to `./dist/`              |
| `npm run preview` | Preview the production build             |

## Adding a recipe

Create `src/content/recipes/<recipe-name>.md`. The file name becomes the URL (`/recipes/<recipe-name>/`).

```markdown
---
title: Grandma's Cornbread
description: One line shown in the recipe list. # optional
contributor: Grandma Thomas
source: Recipe book, p. 12 # optional
sourceUrl: https://example.com/original # optional, links the source
added: 2026-10-11
category: Breads & doughs # one of: Mains, Breakfast, Breads & doughs, Baking & desserts, Sides & sauces, Drinks
servings: 8 # optional, enables the servings count in the scaler
yield: One 9-inch pan # optional
prepTime: 10 min # optional
cookTime: 25 min # optional
tags: [bread, side]
image: ./images/cornbread.jpg # optional, relative to this file
imageAlt: Cornbread in a cast iron pan # optional
ingredients:
  - 1 cup cornmeal
  - 1 cup flour
  # or group them:
  # - section: Topping
  #   items:
  #     - 2 tbsp honey
---

## Steps

1. Each step is a numbered list item.
2. Steps can be tapped off while cooking.

## Notes

Stories, substitutions, tips.
```

Start each ingredient with its quantity (`2`, `1/2`, `1 1/2`, `½` or `2-3`) so the ½×/2×/3× scaler can adjust it. Lines without a leading number are left unchanged.

Put photos in `src/content/recipes/images/`. They're resized automatically.
