# CLAUDE.md

A static Astro site of family recipes from the Thomas / Valters recipe book, live at recipes.thomasarchive.com. Read `README.md` for the recipe template, project layout and commands. This file covers how to work on the repo.

## People

- Sam Thomas owns the site. Call them Sam on the site and in docs, never Samuel.
- Recurring contributors: Sam Thomas, Rae Valters (Sam's wife), Jacqui Valters, Michael Valters, Angela Thomas (with notes from Mat Thomas).
- The `contributor` field must match an existing spelling exactly, because it drives grouping, filtering and the `?by=` URLs. If a recipe's author is unclear, ask rather than guess.

## Adding recipes from photos or text

Contributors usually hand over a photo of a handwritten page, a note, or a link. To turn one into a recipe:

1. Read the whole source, including margin notes and following pages. If a page is cut off or a step is missing, say so rather than filling the gap.
2. Transcribe family recipes as written. Tidy spelling and grammar only. Keep the cook's own measurements (cups, °F, sticks), and put their tips and stories under `## Notes`.
3. Don't invent quantities, temperatures or steps. If the source contradicts itself (an ingredient never used, two different amounts), keep it as written and tell the user.
4. For recipes from published sources (books, websites, videos, TV chefs), keep the ingredient list, reword the method in your own words, and credit it with `source` and `sourceUrl`. The site is public, so never copy a published method word for word.
5. Write in British English: aubergine, courgette, coriander, plain flour, bicarbonate of soda, tomato purée, chilli, hob, worktop, -ise spellings. Write "chopped coriander" when ground coriander is also in the recipe.
6. Choose a `category` from `src/lib/categories.ts`, and an `emoji` that best matches the dish (shown on the card when there's no photo). Ask before adding a new category; a new one also needs a colour and emoji in `CATEGORY_STYLE`.
7. Start ingredient lines with the quantity, and put alternatives on their own line, so the scaler works (see `src/lib/quantity.ts`).
8. If a recipe has no method at all, don't publish it. Tell the user what's missing.

## Updating recipes

Find the file from the recipe's URL: `/recipes/boller/` is `src/content/recipes/boller.md`.

- **Photo:** follow the Photos section below. Replacing a photo means overwriting the file with the same name, then updating `imageAlt` if the new photo shows something different.
- **Story:** put it under a `## The story` heading after `## Notes`, in the contributor's own words, lightly tidied. Don't embellish or add details they didn't give.
- **Tips from another cook:** add them under `## Notes`, or under `## Notes from <name>` to credit them.
- **Corrections and changes:** make only the change asked for, and keep the cook's voice and measurements. Leave `contributor` and `added` alone unless the credit or date was wrong. If the change resolves a contradiction in the original, mention that in the PR.
- **Don't rename a recipe file.** The file name is the public URL, and renaming it breaks shared links. Change `title` instead.
- **Removing a recipe:** delete its Markdown file and its photo, then make sure `npm run build` still passes.

## Photos

- Save photos to `src/content/recipes/images/<recipe-id>.<ext>` and set `image` and `imageAlt` in the frontmatter.
- Before adding a photo, check it for GPS data (`mdls -name kMDItemLatitude <file>` on macOS) and tell the user if it has any. The original file is committed to a public repo even though the site serves stripped copies.
- Prefer photos at least 1200px wide. Smaller ones are never upscaled, but they look soft.
- HEIC photos must be converted first, for example `sips -s format jpeg -Z 2000 in.heic --out out.jpg`.

## Code

- Astro 7, TypeScript, plain CSS with custom properties in `src/styles/global.css`. There's no CSS framework and no client-side framework; interactivity is small inline `<script>` blocks.
- Pages must work well on a phone first. Check changes at about 375px wide, in both light and dark mode.
- Filtering on `/recipes/` happens in the browser and reads its state from the URL (`q`, `category`, `by`, `tag`, `group`). Keep links that use these parameters working.
- Keep comments sparse and match the existing style.

## Checking your work

- `npm run build` checks every recipe's frontmatter against `src/content.config.ts` and must pass before you open a PR.
- `npm run dev` serves the site at http://localhost:4321. In the Claude desktop app, `.claude/launch.json` starts it for the preview pane.
- After changing layout or styles, look at the home page, `/recipes/` and one recipe page at phone width.

## Git

- Never commit directly to `master`; it deploys to the live site on Netlify. Work on a branch and open a pull request.
- Use conventional commit messages (`feat:`, `fix:`, `docs:`, `style:`).
- Only commit, push or open a PR when asked.
