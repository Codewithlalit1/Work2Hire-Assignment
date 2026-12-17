import { z } from 'zod';

const text = z.string().max(2500);
const optional = text.nullish().transform((value) => value ?? null);
const items = <T extends z.ZodType>(schema: T) => z.array(schema).max(60).default([]);
const dates = { startDate: optional, endDate: optional };
const link = z.object({ label: text, url: text });

export const profileSchema = z.object({
  personalInfo: z.object({
    name: text.trim().min(1).max(160),
    headline: optional,
    email: optional,
    phone: optional,
    location: optional,
    links: items(link),
  }),
  about: optional,
  education: items(z.object({
    institution: text, degree: optional, field: optional, grade: optional, ...dates,
  })),
  experience: items(z.object({
    company: text, role: text, location: optional, ...dates, description: items(text),
    kind: z.enum(['work', 'internship']).default('work'),
  })),
  skills: items(z.object({ category: text, items: items(text) })),
  projects: items(z.object({
    name: text, description: optional, technologies: items(text), githubUrl: optional, liveUrl: optional,
  })),
  certifications: items(z.object({ name: text, issuer: optional, date: optional, url: optional })),
  achievements: items(z.object({ name: text, description: optional, date: optional })),
});

export type Profile = z.output<typeof profileSchema>;
