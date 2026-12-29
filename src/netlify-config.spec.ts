import { readFileSync } from 'node:fs';
import { join } from 'node:path';

describe('netlify.toml', () => {
  const config = readFileSync(join(__dirname, '..', 'netlify.toml'), 'utf8');

  it('rewrites every unknown path to index.html so Angular routes survive a reload', () => {
    expect(config).toMatch(
      /\[\[redirects\]\]\s+from\s*=\s*"\/\*"\s+to\s*=\s*"\/index\.html"\s+status\s*=\s*200(?!\s*force)/
    );
  });

  it('writes the public runtime config into the published folder after every build', () => {
    const { scripts } = JSON.parse(readFileSync(join(__dirname, '..', 'package.json'), 'utf8'));

    // Netlify runs `bun run build`, which runs `postbuild` right after it.
    expect(config).toContain('bun run build');
    expect(scripts.postbuild).toBe('node scripts/write-public-config.mjs dist/portfolio-frontend/assets/config');
    expect(config).toContain('publish = "dist/portfolio-frontend"');
  });

  it('keeps the existing build command and publish directory', () => {
    expect(config).toContain(
      'command = "bun install --frozen-lockfile && bun run build --configuration production"'
    );
    expect(config).toContain('publish = "dist/portfolio-frontend"');
  });
});
