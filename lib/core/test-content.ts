// Seeded test content stays in the database but is not offered to real people.
// The bio marker matches DEMO_BIO_PREFIX in systems/demo-profiles/generator.ts.
const TEST_BIO_PREFIX = "🧪 Perfil de prueba.";

export function isTestBio(bio: string | null | undefined): boolean {
  return Boolean(bio?.startsWith(TEST_BIO_PREFIX));
}

// Older seeds marked accounts only by ending the name in "Demo".
export function isTestPerson(name: string | null | undefined, bio?: string | null): boolean {
  return isTestBio(bio) || / Demo$/.test(name ?? "");
}

export function isDemoCommunity(community: { slug?: string | null }): boolean {
  return /(^|-)demo(-|$)/.test(community.slug ?? "");
}
