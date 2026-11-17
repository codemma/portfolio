import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Each case study lives in src/content/work/<slug>/index.mdx,
// with its images in the same folder.
const work = defineCollection({
  loader: glob({ pattern: '*/index.mdx', base: './src/content/work', generateId: ({ entry }) => entry.split('/')[0] }),
  schema: z.object({
    label: z.string(),
    intro: z.string(),
    tags: z.array(z.string()),
  }),
});

export const collections = { work };
