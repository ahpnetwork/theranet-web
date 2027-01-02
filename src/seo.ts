/** Structured data that tells search engines what a page holds. Only what the page itself says. */
import { SITE } from './site';

export type QA = readonly [question: string, answer: string];

/** The page's questions and answers, as Google reads them. */
export const faqSchema = (questions: readonly QA[]) => ({
  '@type': 'FAQPage',
  mainEntity: questions.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

/** Home › this page, so results can show where the page sits. `path` has slashes at both ends. */
export const breadcrumbSchema = (name: string, path: string) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: SITE.name, item: `${SITE.url}/` },
    { '@type': 'ListItem', position: 2, name, item: `${SITE.url}${path}` },
  ],
});

/** Several pieces of structured data in one script. */
export const graph = (...parts: object[]) => ({ '@context': 'https://schema.org', '@graph': parts });
