/** A single frequently-asked question with its category and answer. */
export interface FaqItem {
  category: string;
  q: string;
  a: string;
}

/** One titled section within a legal document. */
export interface LegalSection {
  heading: string;
  body: string;
}

/** Which legal document to fetch. */
export type LegalKind = 'terms' | 'privacy';

/** A legal document (Terms & Conditions or Privacy Policy). */
export interface LegalDoc {
  title: string;
  updated: string;
  sections: LegalSection[];
}
