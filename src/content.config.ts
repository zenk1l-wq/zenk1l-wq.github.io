import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Projects: one Markdown file per project in src/content/projects/.
 * Add a project by adding a new .md file. Images (when added) go next to the file.
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      subtitle: z.string(),
      context: z.string(), // e.g. "Final Year Project, APU"
      date: z.string(), // display date, e.g. "Aug 2026"
      order: z.number().int(), // sort order on the home page
      // Optional one-line hook, shown big under the subtitle on the project page.
      hook: z.string().optional(),
      problem: z.string(),
      // Optional short benefit lines ("Why it matters"), shown after the problem.
      benefits: z.array(z.string()).optional(),
      built: z.array(z.string()).min(1),
      // Optional: heading for the "built" section (default "What I built") and the role it was done in.
      builtTitle: z.string().optional(),
      role: z.object({ title: z.string(), org: z.string(), dates: z.string() }).optional(),
      tools: z.array(z.string()).min(1),
      results: z.array(z.string()).min(1),
      // Optional resume-only wording. The /resume page (and its PDF) uses these when set,
      // so project-page copy can change without touching the resume.
      resumeProblem: z.string().optional(),
      resumeResults: z.array(z.string()).optional(),
      // Card (home page) fields
      summary: z.string(), // one-line plain-language description
      facts: z.array(z.object({ value: z.string(), label: z.string() })).max(3).default([]),
      tags: z.array(z.string()), // short tool chips on the card
      metaRight: z.string().optional(), // small label top-right of the card
      planet: z.object({ light: z.string(), dark: z.string() }), // sphere gradient colours
      // Card (home page) fields
      summary: z.string(), // one-line plain-language description
      facts: z.array(z.object({ value: z.string(), label: z.string() })).max(3).default([]),
      tags: z.array(z.string()), // short tool chips on the card
      metaRight: z.string().optional(), // small label top-right of the card
      planet: z.object({ light: z.string(), dark: z.string() }), // sphere gradient colours
      cover: image().optional(), // TODO: add real images later
      coverAlt: z.string().optional(),
      coverCaption: z.string().optional(),
      // Optional decorative backdrop behind the project page header.
      backdrop: z.enum(['worldmap']).optional(),
      page: z.boolean().default(false), // has its own detail page (DeepDrill rig)
      resume: z.boolean().default(true), // listed on the /resume page (false keeps the resume unchanged)
      draft: z.boolean().default(false),
    }),
});

/**
 * Profile: public data only. Never add phone, home address or CGPA.
 */
const profile = defineCollection({
  loader: file('./src/data/profile.json'),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    pitch: z.string(),
    location: z.string(),
    lookingFor: z.string(),
    email: z.email(),
    linkedin: z.url(),
    github: z.url(),
    photo: z.string().nullable(), // TODO: photo placeholder, add later
    resumeUrl: z.string().nullable(), // The downloadable resume: the owner's own PDF in public/, served unchanged
    about: z.array(z.string()).min(1),
    education: z.array(
      z.object({
        degree: z.string(),
        dates: z.string(),
        institutions: z.array(z.string()),
        coursework: z.array(z.string()),
      }),
    ),
    experience: z.array(
      z.object({
        role: z.string(),
        company: z.string(),
        dates: z.string(),
        points: z.array(z.string()),
      }),
    ),
    skills: z.array(
      z.object({
        group: z.string(),
        items: z.array(z.string()),
      }),
    ),
  }),
});

export const collections = { projects, profile };
