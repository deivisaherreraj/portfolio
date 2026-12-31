import { readFileSync } from 'node:fs';
import { join } from 'node:path';

describe('environment files', () => {
  it.each(['environment.ts', 'environment.prod.ts'])(
    '%s should not hold Supabase settings, which come from deploy variables',
    (file) => {
      const source = readFileSync(join(__dirname, file), 'utf8');

      expect(source).not.toMatch(/supabase\s*:/);
      expect(source).not.toMatch(/sb_(publishable|secret)_/);
      expect(source).not.toMatch(/\.supabase\.co/);
    }
  );
});
