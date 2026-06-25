/** Contract for the custom axios mock adapter's route table. */
export type MockCtx = {
  url: string;
  method: string;
  body: unknown;
  params: Record<string, string>;
};

export type MockResult = { status?: number; data: unknown };

export interface Route {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  pattern: RegExp;
  handle: (ctx: MockCtx) => MockResult;
}

/**
 * Build a tail-anchored regex from a path template with `:params`.
 *   path('/content/:id')  matches  https://api…/content/123  (params.id === '123')
 *   path('/content')      matches  https://api…/content?category=x
 * Put specific paths before generic ones in the route array.
 */
export function path(template: string): RegExp {
  const parts = template.split('/').map((seg) =>
    seg.startsWith(':')
      ? `(?<${seg.slice(1)}>[^/?]+)`
      : seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
  );
  return new RegExp(parts.join('/') + '(?:\\?.*)?$');
}

/** Read a query-string param from a full URL (for endpoints like /content?category=x). */
export function query(url: string, key: string): string | undefined {
  const m = url.match(new RegExp(`[?&]${key}=([^&]+)`));
  return m ? decodeURIComponent(m[1]) : undefined;
}
