import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

// The address changes with the content, so a browser never mixes a new page with old styles.
export function asset(path: string): string {
  const content = readFileSync(`public${path}`);
  return `${path}?v=${createHash('sha256').update(content).digest('hex').slice(0, 8)}`;
}
