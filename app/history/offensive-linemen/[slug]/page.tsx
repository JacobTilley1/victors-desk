import type { Metadata } from 'next';
import PersonPage, { personMetadata } from '@/components/history/person-page';

/* Regenerate at most once a minute — see the note in app/blog/page.tsx. */
export const revalidate = 60;

export async function generateMetadata({
  params,
}: { params: { slug: string } }): Promise<Metadata> {
  return personMetadata('offensive-lineman', params.slug) as Promise<Metadata>;
}

export default function Page({ params }: { params: { slug: string } }) {
  return <PersonPage kind="offensive-lineman" slug={params.slug} />;
}
