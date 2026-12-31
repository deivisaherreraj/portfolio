/** Validate the shared, dependency-free scalar proposal metadata contract. */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const statuses = ["proposed", "reviewed", "accepted", "in_progress", "implemented", "verified", "deferred", "rejected", "superseded"];
const kinds = ["radar", "improvement", "test", "architecture"];
const keys = ["id", "title", "kind", "status", "created_at", "updated_at", "reviewed_by", "reviewed_at", "base_commit", "implementation_pr", "implementation_commit", "verification"];
const nonempty = (value) => typeof value === "string" && value.trim().length > 0;
const isoDate = (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !value.startsWith("0000-") && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
const sha = (value) => typeof value === "string" && /^[0-9a-f]{40}$/.test(value);

/** Accept only the YAML scalar subset used by the cross-project contract. */
function metadata(text, path) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, path + ": missing YAML frontmatter");
  const data = Object.create(null);
  for (const line of match[1].split(/\r?\n/)) {
    const field = line.match(/^([a-z_]+): (.+)$/);
    assert.ok(field, path + ": expected one scalar per line");
    const [, key, raw] = field;
    assert.ok(!Object.hasOwn(data, key), path + ": duplicate key " + key);
    if (raw === "null") {
      data[key] = null;
    } else if (["kind", "status"].includes(key) && /^[a-z_]+$/.test(raw)) {
      data[key] = raw;
    } else {
      assert.ok(raw.startsWith('"'), path + ": expected quoted string or null for " + key);
      const parsed = JSON.parse(raw);
      assert.ok(nonempty(parsed) && !/[\r\n\t]/.test(parsed), path + ": expected nonempty single-line string for " + key);
      data[key] = parsed;
    }
  }
  assert.deepEqual(Object.keys(data).sort(), [...keys].sort(), path + ": missing or unexpected keys");
  return data;
}

function validate(data, path, ids) {
  assert.match(path, /^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*\.es\.md$/);
  assert.ok(nonempty(data.id) && !data.id.includes("YYYY-MM-DD") && !ids.has(data.id), path + ": missing, placeholder or duplicate ID");
  assert.ok(nonempty(data.title), path);
  assert.ok(kinds.includes(String(data.kind)), path);
  assert.ok(statuses.includes(String(data.status)), path);
  assert.ok(isoDate(data.created_at) && isoDate(data.updated_at) && data.created_at <= data.updated_at, path + ": dates");
  assert.equal(path.slice(0, 10), data.created_at, path);
  assert.ok(sha(data.base_commit), path + ": full base SHA required");
  assert.ok(data.reviewed_by === null || nonempty(data.reviewed_by), path);
  assert.ok(data.reviewed_at === null || (isoDate(data.reviewed_at) && data.created_at <= data.reviewed_at && data.reviewed_at <= data.updated_at), path + ": review date outside proposal lifetime");
  assert.equal(data.reviewed_by === null, data.reviewed_at === null, path + ": reviewer and date must be paired");
  assert.ok(data.implementation_pr === null || nonempty(data.implementation_pr), path);
  assert.ok(data.implementation_commit === null || sha(data.implementation_commit), path);
  if (["reviewed", "accepted", "in_progress", "implemented", "verified"].includes(String(data.status))) {
    assert.ok(nonempty(data.reviewed_by) && isoDate(data.reviewed_at), path + ": review evidence required");
  }
  if (data.status === "implemented") {
    assert.ok(nonempty(data.implementation_pr) || sha(data.implementation_commit), path + ": implementation evidence required");
  }
  if (data.verification !== null) {
    assert.match(data.verification, /^(passed|failed|blocked): \S[^\r\n\t]*$/, path + ": expected result prefix and evidence reference");
  }
  if (data.status === "verified") {
    assert.ok(sha(data.implementation_commit), path + ": integrated commit required");
    assert.ok(data.verification?.startsWith("passed: "), path + ": passed verification required");
  }
  ids.add(data.id);
}

function fixtures() {
  const path = "2026-12-30-fixture.es.md";
  const base = {
    id: "PORT-fixture", title: "Fixture", kind: "improvement", status: "proposed",
    created_at: "2026-12-30", updated_at: "2026-12-31",
    reviewed_by: null, reviewed_at: null, base_commit: "a".repeat(40),
    implementation_pr: null, implementation_commit: null, verification: null,
  };
  const reviewed = { ...base, status: "reviewed", reviewed_by: "agent", reviewed_at: "2026-12-30" };
  const implemented = { ...reviewed, status: "implemented", implementation_pr: "https://example.invalid/pr/1" };
  const verified = { ...implemented, status: "verified", implementation_commit: "b".repeat(40), verification: "passed: PR #1 acceptance log" };
  const document = (data) => "---\n" + Object.entries(data).map(([k, v]) =>
    k + ": " + (["kind", "status"].includes(k) ? v : JSON.stringify(v))).join("\n") + "\n---\n";
  let count = 0;
  const check = (source, ok, ids = new Set()) => {
    const run = () => validate(metadata(source, path), path, ids);
    if (ok) assert.doesNotThrow(run); else assert.throws(run);
    count++;
  };
  for (const valid of [base, reviewed, { ...reviewed, status: "accepted" }, implemented, verified, { ...implemented, verification: "failed: CI log" }, { ...implemented, verification: "blocked: runner unavailable" }]) {
    check(document(valid), true);
  }
  for (const invalid of [
    { ...reviewed, reviewed_by: null },
    { ...base, status: "accepted" },
    { ...base, status: "in_progress" },
    { ...reviewed, reviewed_at: "2026-12-29" },
    { ...reviewed, reviewed_at: "2027-01-01" },
    { ...base, base_commit: null },
    { ...implemented, implementation_pr: null },
    { ...verified, implementation_commit: null },
    { ...verified, verification: null },
    { ...verified, verification: "failed: CI log" },
    { ...verified, verification: "blocked: runner unavailable" },
    { ...verified, verification: "passed: " },
    { ...verified, verification: "CI passed" },
  ]) check(document(invalid), false);
  check(document(base).replace("status: proposed", "status: proposed\nstatus: verified"), false);
  check(document(base).replace("status: proposed\n", ""), false);
  check(document(base).replace("status: proposed", "status: proposed\nextra: null"), false);
  check(document(base).replace("verification: null", "verification: {command: test, result: passed}"), false);
  check(document(base).replace("verification: null", "verification: passed: CI log"), false);
  check(document(base).replace("verification: null", 'verification: "passed: test\\nlog"'), false);
  const ids = new Set();
  check(document(base), true, ids);
  check(document(base), false, ids);
  return count;
}


/** The index is navigation only; proposal YAML is the sole status authority. */
function validateIndex(source, expected) {
  const normalized = source.replace(/\r\n/g, "\n");
  const heading = normalized.indexOf("## Índice\n");
  assert.ok(heading >= 0, "missing proposal index");
  const next = normalized.indexOf("\n## ", heading + 1);
  const index = normalized.slice(heading, next < 0 ? undefined : next);
  const rows = index.split("\n").filter((line) => line.startsWith("|"));
  assert.deepEqual(rows.slice(0, 2), ["| ID | Propuesta |", "| --- | --- |"], "index must not duplicate status");
  const indexed = new Map();
  for (const row of rows.slice(2)) {
    const match = row.match(/^\| ([^|]+) \| \[[^\]]+\]\(([^)]+\.es\.md)\) \|$/);
    assert.ok(match, "invalid index row: " + row);
    assert.ok(!indexed.has(match[1]), "duplicate indexed ID: " + match[1]);
    indexed.set(match[1], match[2]);
  }
  assert.deepEqual([...indexed].sort(), [...expected].sort(), "index must cover every proposal exactly once");
}

function indexFixtures() {
  const index = "## Índice\n\n| ID | Propuesta |\n| --- | --- |\n| PORT-fixture | [Fixture](2026-12-30-fixture.es.md) |\n\n## Next\n";
  const expected = new Map([["PORT-fixture", "2026-12-30-fixture.es.md"]]);
  assert.doesNotThrow(() => validateIndex(index, expected));
  for (const invalid of [
    index.replace("| ID | Propuesta |", "| ID | Propuesta | Status |"),
    index.replace(" PORT-fixture |", " WRONG |"),
    index.replace("[Fixture](2026-12-30-fixture.es.md)", "[Fixture](2026-12-30-missing.es.md)"),
    index.replace("| PORT-fixture | [Fixture](2026-12-30-fixture.es.md) |", ""),
    index.replace("\n\n## Next", "\n| PORT-fixture | [Fixture](2026-12-30-fixture.es.md) |\n\n## Next"),
    index.replace("fixture.es.md) |", "fixture.es.md) | proposed |"),
  ]) assert.throws(() => validateIndex(invalid, expected));
  return 7;
}

/** Check portable packaging, not semantic compliance by any particular model. */
function validateSkill() {
  const root = new URL("../.agents/skills/proposal-workflow/", import.meta.url);
  const source = readFileSync(new URL("SKILL.md", root), "utf8");
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, "skill frontmatter required");
  const name = match[1].match(/^name: ([a-z0-9-]+)$/m)?.[1];
  const descriptionLine = match[1].match(/^description: (.+)$/m)?.[1];
  const description = descriptionLine && JSON.parse(descriptionLine);
  assert.equal(name, "proposal-workflow");
  assert.ok(nonempty(description) && description.length <= 1024, "invalid skill description");
  assert.ok(!/^allowed-tools:/m.test(match[1]), "no preapproved tools");
  const references = [...source.matchAll(/\]\((references\/[a-z-]+\.md)\)/g)].map((match) => match[1]);
  assert.equal(new Set(references).size, 3, "expected three distinct routed references");
  for (const reference of new Set(references)) {
    assert.ok(nonempty(readFileSync(new URL(reference, root), "utf8")), "empty skill reference");
  }
  assert.ok(source.split(/\r?\n/).length <= 500, "keep entry point concise");
}

const fixtureCount = fixtures();
const indexFixtureCount = indexFixtures();
validateSkill();
const root = new URL("../docs/proposals/", import.meta.url);
const ids = new Set();
const paths = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith(".md") && !["README.md", "TEMPLATE.es.md"].includes(entry.name))
  .map((entry) => entry.name).sort();
const expected = new Map();
for (const path of paths) {
  const data = metadata(readFileSync(new URL(path, root), "utf8"), path);
  validate(data, path, ids);
  assert.ok(nonempty(data.id), path);
  expected.set(data.id, path);
}
validateIndex(readFileSync(new URL("README.md", root), "utf8"), expected);
console.log("Proposal metadata: " + fixtureCount + " fixtures and " + paths.length + " document(s) passed; " + indexFixtureCount + " index fixtures and skill packaging passed.");
