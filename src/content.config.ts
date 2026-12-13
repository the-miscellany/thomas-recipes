import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORIES } from './lib/categories';

const ingredientGroup = z.object({
  section: z.string(),
  items: z.array(z.string()),
});

const recipes = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/recipes' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string().optional(),
      contributor: z.string(),
      source: z.string().optional(),
      sourceUrl: z.url().optional(),
      added: z.coerce.date(),
      category: z.enum(CATEGORIES),
      emoji: z.string().optional(),
      servings: z.number().optional(),
      yield: z.string().optional(),
      prepTime: z.string().optional(),
      cookTime: z.string().optional(),
      tags: z.array(z.string()).default([]),
      image: image().optional(),
      imageAlt: z.string().optional(),
      ingredients: z.array(z.union([z.string(), ingredientGroup])),
    }),
});

export const collections = { recipes };
