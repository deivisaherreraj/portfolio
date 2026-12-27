import { readFileSync } from 'node:fs';
import { join } from 'node:path';

describe('index.html', () => {
  const html = readFileSync(join(__dirname, 'index.html'), 'utf8');

  it('declares a root base href so deep links resolve assets from the site root', () => {
    expect(html).toMatch(/<base href="\/"\s*\/?>/);
  });
});
