// Seeded test content stays in the database but is not offered to real people.
// The bio marker matches DEMO_BIO_PREFIX in systems/demo-profiles/generator.ts.
const TEST_BIO_PREFIX = "🧪 Perfil de prueba.";

export function isTestBio(bio: string | null | undefined): boolean {
  return Boolean(bio?.startsWith(TEST_BIO_PREFIX));
}

export function isDemoCommunity(community: { slug?: string | null }): boolean {
  return /(^|-)demo(-|$)/.test(community.slug ?? "");
}
