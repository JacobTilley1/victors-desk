import { getAllPeoplePaths } from '@/lib/people';
import { cap } from '@/lib/static-params';
import type { Metadata } from 'next';
import PersonPage, { personMetadata } from '@/components/history/person-page';

/* Regenerate at most once a minute — see the note in app/blog/page.tsx. */
/* Cached for a day — see outputs/retune_ttl.mjs and lib/static-params.ts.
   Edits through the admin UI call revalidatePath and appear at once. */
export const revalidate = 86400;

export async function generateMetadata({
  params,
}: { params: { slug: string } }): Promise<Metadata> {
  return personMetadata('offensive-lineman', params.slug) as Promise<Metadata>;
}

export default function Page({ params }: { params: { slug: string } }) {
  return <PersonPage kind="offensive-lineman" slug={params.slug} />;
}

/*
 * Without this the route is rendered on demand and never cached, whatever
 * `revalidate` says — see lib/static-params.ts for the measurements.
 * Paths beyond the budget still work; they are cached on first request.
 */
export async function generateStaticParams() {
  const people = await getAllPeoplePaths('football');
  return cap(people.filter((p) => p.kind === 'offensive-lineman')).map((p) => ({ slug: p.slug }));
}
