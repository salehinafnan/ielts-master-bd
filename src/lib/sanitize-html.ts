/**
 * Lightweight, dependency-free HTML sanitizer for trusted passage markup
 * stored in public.tests. Strips active scripts, embedded frames, event
 * handlers, and javascript: / vbscript: URIs consistently on SSR & client.
 */
export function sanitizePassageHtml(html: string): string {
  if (!html) return '';
  return html
    .replace(/<(script|iframe|object|embed|noscript|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|iframe|object|embed|link|meta)\b[^>]*\/?>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src|xlink:href)\s*=\s*(?:"\s*(?:javascript|vbscript):[^"]*"|'\s*(?:javascript|vbscript):[^']*')/gi, '$1="#"');
}
