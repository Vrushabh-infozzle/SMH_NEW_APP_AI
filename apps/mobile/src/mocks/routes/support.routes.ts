import { type Route, path } from './types';
import { faqFixture, termsFixture, privacyFixture } from '../fixtures/support.fixtures';

export const supportRoutes: Route[] = [
  // FAQ list.
  { method: 'GET', pattern: path('/support/faq'), handle: () => ({ data: faqFixture }) },

  // Legal documents — terms | privacy.
  {
    method: 'GET',
    pattern: path('/support/legal/:kind'),
    handle: (ctx) => ({ data: ctx.params.kind === 'privacy' ? privacyFixture : termsFixture }),
  },
];
