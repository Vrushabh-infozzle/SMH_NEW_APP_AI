import type { FaqDto, LegalDocDto } from '../dto/support.dto';
import type { FaqItem, LegalDoc } from '../../domain/entities/support';

export const toFaq = (d: FaqDto): FaqItem[] =>
  d.items.map((i) => ({ category: i.category, q: i.q, a: i.a }));

export const toLegalDoc = (d: LegalDocDto): LegalDoc => ({
  title: d.title,
  updated: d.updated,
  sections: d.sections.map((s) => ({ heading: s.heading, body: s.body })),
});
