import { emailAddress, phoneNumber, safeUrl, type Profile } from '@folio/shared';

/** Compare canonical links against the document before publishing provider-supplied URLs. */
export function groundContact(profile: Profile, source: string): Profile {
  const supported = new Set(
    [...source.matchAll(/(?:https?:\/\/|www\.)[^\s<>"'\u005D]+/giu)].flatMap(([token]) => {
      const raw = token.startsWith('www.') ? `https://${token}` : token;
      return [safeUrl(raw), safeUrl(raw.replace(/[).,;]+$/u, ''))];
    }),
  );
  const verifyUrl = (value: string | null) => {
    const candidate = safeUrl(value);
    return candidate && supported.has(candidate) ? candidate : null;
  };
  const info = profile.personalInfo;
  const email = emailAddress(info.email);
  const phone = phoneNumber(info.phone);
  const seen = new Set<string>();

  return {
    ...profile,
    personalInfo: {
      ...info,
      email: email && source.toLowerCase().includes(email.toLowerCase()) ? email : null,
      phone: phone && source.replace(/[^\d+]/gu, '').includes(phone.replace(/[^\d+]/gu, '')) ? phone : null,
      links: info.links.flatMap(({ label, url }) => {
        const safe = verifyUrl(url);
        if (!safe || !label?.trim() || seen.has(safe)) return [];
        seen.add(safe);
        return [{ label: label.trim(), url: safe }];
      }),
    },
    projects: profile.projects.map((project) => ({
      ...project, githubUrl: verifyUrl(project.githubUrl), liveUrl: verifyUrl(project.liveUrl),
    })),
    certifications: profile.certifications.map((cert) => ({ ...cert, url: verifyUrl(cert.url) })),
  };
}
