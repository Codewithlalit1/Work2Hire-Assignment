import type { Profile } from '@folio/shared';

const clean = (value: string) => value.replace(/[^\S\r\n]+/gu, ' ').trim();
const optional = (value: string | null) => (value && clean(value)) || null;

function cleanRecord<T extends object>(item: T): T {
  return Object.fromEntries(Object.entries(item).map(([key, value]) => [
    key, typeof value === 'string' ? optional(value) : value,
  ])) as T;
}

function uniqueText(items: string[]) {
  const seen = new Set<string>();
  return items.map(clean).filter((item) => {
    const key = item.toLowerCase();
    if (!item || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function normalizeSkills(skills: Profile['skills']) {
  const groups = new Map<string, Profile['skills'][number]>();
  for (const group of skills) {
    const category = clean(group.category);
    if (!category) continue;
    const key = category.toLowerCase();
    const previous = groups.get(key);
    const items = uniqueText([...(previous?.items ?? []), ...group.items]);
    if (items.length) groups.set(key, { category: previous?.category ?? category, items });
  }
  return [...groups.values()];
}

export function normalizeProfile(profile: Profile): Profile {
  return {
    personalInfo: cleanRecord(profile.personalInfo),
    about: optional(profile.about),
    education: profile.education.map(cleanRecord).filter((entry) => entry.institution),
    experience: profile.experience
      .map((entry) => ({ ...cleanRecord(entry), description: uniqueText(entry.description) }))
      .filter((entry) => entry.company && entry.role),
    skills: normalizeSkills(profile.skills),
    projects: profile.projects
      .map((entry) => ({ ...cleanRecord(entry), technologies: uniqueText(entry.technologies) }))
      .filter((entry) => entry.name),
    certifications: profile.certifications.map(cleanRecord).filter((entry) => entry.name),
    achievements: profile.achievements.map(cleanRecord).filter((entry) => entry.name),
  };
}
