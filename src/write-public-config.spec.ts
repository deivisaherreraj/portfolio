import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const script = join(__dirname, '..', 'scripts', 'write-public-config.mjs');
const publishableKey = 'sb_publishable_test_value';
const url = 'https://demo.supabase.co';

/** Builds an unsigned JWT-shaped key with the given role claim. */
function jwtWithRole(role: string): string {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ role, iss: 'supabase' })}.signature`;
}

describe('scripts/write-public-config.mjs', () => {
  let outDir: string;

  beforeEach(() => {
    outDir = mkdtempSync(join(tmpdir(), 'public-config-'));
  });

  afterEach(() => rmSync(outDir, { recursive: true, force: true }));

  function run(env: Record<string, string | undefined>) {
    // Run from the scratch directory so a developer's local `.env` cannot leak into the test.
    const result = spawnSync(process.execPath, [script, outDir], {
      cwd: outDir,
      encoding: 'utf8',
      env: { PATH: process.env['PATH'], ...env }
    });
    const file = join(outDir, 'public-config.json');
    return {
      status: result.status,
      stdout: result.stdout,
      stderr: result.stderr,
      config: existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : undefined
    };
  }

  it('writes the Supabase URL and publishable key from the environment', () => {
    const result = run({ SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: publishableKey });

    expect(result.status).toBe(0);
    expect(result.config).toEqual({ supabase: { url, publishableKey } });
    expect(result.stdout).not.toContain(publishableKey);
  });

  it('accepts the legacy anon JWT key', () => {
    const anonKey = jwtWithRole('anon');
    const result = run({ SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: anonKey });

    expect(result.status).toBe(0);
    expect(result.config.supabase.publishableKey).toBe(anonKey);
  });

  it('writes an empty configuration and succeeds when the variables are missing', () => {
    const result = run({});

    expect(result.status).toBe(0);
    expect(result.config).toEqual({ supabase: { url: '', publishableKey: '' } });
    expect(result.stdout).toContain('SUPABASE_URL');
  });

  it.each([
    ['a secret key', 'sb_secret_abc123'],
    ['a service_role JWT', jwtWithRole('service_role')]
  ])('fails without writing the file when given %s', (_label, key) => {
    const result = run({ SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key });

    expect(result.status).toBe(1);
    expect(result.config).toBeUndefined();
    expect(result.stderr).toContain('SUPABASE_PUBLISHABLE_KEY');
    expect(result.stderr).not.toContain(key);
  });

  it('fails without writing the file when the URL is not https', () => {
    const result = run({ SUPABASE_URL: 'http://demo.supabase.co', SUPABASE_PUBLISHABLE_KEY: publishableKey });

    expect(result.status).toBe(1);
    expect(result.config).toBeUndefined();
    expect(result.stderr).toContain('SUPABASE_URL');
  });

  it('reads the values from a local .env file without overriding the environment', () => {
    writeFileSync(join(outDir, '.env'), `SUPABASE_URL=${url}\nSUPABASE_PUBLISHABLE_KEY="from_dotenv"\n`);

    const fromFile = run({});
    expect(fromFile.config).toEqual({ supabase: { url, publishableKey: 'from_dotenv' } });

    const fromEnv = run({ SUPABASE_PUBLISHABLE_KEY: publishableKey });
    expect(fromEnv.config.supabase.publishableKey).toBe(publishableKey);
  });

  it('trims a trailing slash from the URL', () => {
    const result = run({ SUPABASE_URL: `${url}/`, SUPABASE_PUBLISHABLE_KEY: publishableKey });

    expect(result.config.supabase.url).toBe(url);
  });
});
