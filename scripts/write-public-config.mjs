// Writes the public runtime configuration the browser app reads at startup.
// Values come from environment variables (Netlify project settings in deploys,
// a local `.env` in development), so no URL or key is committed to the repository.
//
// Usage: node scripts/write-public-config.mjs <output-directory>
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const outputDir = process.argv[2];

if (!outputDir) {
  console.error("Usage: node scripts/write-public-config.mjs <output-directory>");
  process.exit(1);
}

loadDotEnv(resolve(".env"));

const url = (process.env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
const publishableKey = (process.env.SUPABASE_PUBLISHABLE_KEY ?? "").trim();

if (url && !isHttpsUrl(url)) {
  fail("SUPABASE_URL must be an https URL.");
}

if (publishableKey && isPrivilegedKey(publishableKey)) {
  // Never echo the value: it is privileged and must not reach logs either.
  fail("SUPABASE_PUBLISHABLE_KEY holds a secret or service_role key. Use the publishable key only.");
}

if (!url || !publishableKey) {
  console.log(
    "SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY is not set: the site will use its bundled fallback content."
  );
}

mkdirSync(outputDir, { recursive: true });
const file = join(outputDir, "public-config.json");
writeFileSync(file, `${JSON.stringify({ supabase: { url, publishableKey } }, null, 2)}\n`);
console.log(`Wrote ${file}`);

function fail(message) {
  console.error(message);
  process.exit(1);
}

function isHttpsUrl(value) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

/** Secret keys and service_role JWTs bypass Row Level Security and must never ship to a browser. */
function isPrivilegedKey(key) {
  if (key.startsWith("sb_secret_")) {
    return true;
  }

  const [, payload] = key.split(".");
  if (!payload) {
    return false;
  }

  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")).role === "service_role";
  } catch {
    return false;
  }
}

/** Loads KEY=value lines from a local `.env` without overriding variables that are already set. */
function loadDotEnv(path) {
  if (!existsSync(path)) {
    return;
  }

  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match && process.env[match[1]] === undefined) {
      process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, "$2");
    }
  }
}
