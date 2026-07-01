import { Fragment, type ReactNode } from 'react';

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Renders `text` with any occurrence of the search `tokens` wrapped in <mark>.
 * Splitting on a single capturing group means the matched slices land on odd
 * indices, so we can highlight by position without re-testing each fragment.
 */
export function Highlight({ text, tokens }: { text: string; tokens: string[] }): ReactNode {
  const terms = tokens.filter((token) => token.length >= 2);
  if (terms.length === 0) return text;

  const pattern = new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'ig');
  const parts = text.split(pattern);

  return parts.map((part, index) =>
    index % 2 === 1 ? <mark key={index}>{part}</mark> : <Fragment key={index}>{part}</Fragment>,
  );
}
