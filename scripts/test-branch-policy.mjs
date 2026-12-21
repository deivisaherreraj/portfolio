// Ejecuta el shell que se despliega, no una segunda implementación de la regla.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

const workflow = Bun.YAML.parse(await Bun.file(
  new URL("../.github/workflows/origen-promocion.yml", import.meta.url)
).text());
const { validate: job } = workflow.jobs;
const [prod, dev] = job.steps;
assert.deepEqual(Object.keys(workflow.jobs), ["validate"]);
assert.equal(job.steps.length, 2);
assert.deepEqual(workflow.permissions, {});
assert.deepEqual(workflow.on.pull_request_target.branches, ["main", "develop"]);
assert.equal(job.name, "${{ github.base_ref == 'main' && 'Origen de promoción' || 'Nombre de rama de integración' }}");
assert.equal(prod.if, "github.base_ref == 'main'");
assert.equal(dev.if, "github.base_ref == 'develop'");

const repo = "deivisaherreraj/portfolio";
const fork = "colaborador/portfolio";
const cases = [
  [dev, "feature/ui/menu-movil", repo, true],
  [dev, "feature/release/v1.2.0", repo, true],
  [dev, "feature/ci/2fa", fork, true],
  [dev, "feature/foo", repo, false],
  [dev, "feature/ui/", repo, false],
  [dev, "feature//tema", repo, false],
  [dev, "feature/ui/menu/movil", repo, false],
  [dev, "Feature/ui/menu-movil", repo, false],
  [dev, "feature/UI/menu-movil", repo, false],
  [dev, "feature/ui/Menu", repo, false],
  [dev, "feature/ui/menu--movil", repo, false],
  [dev, "feature/-ui/menu", repo, false],
  [dev, "feature/ui/menu-", repo, false],
  [dev, "feature/ui/menu_movil", repo, false],
  [dev, "feature/release/v1..2", repo, false],
  [dev, "feature/release/v1.2.", repo, false],
  [dev, "feature/re.lease/v1.2.0", repo, false],
  [dev, "feature/ui/menú", repo, false],
  [dev, "feature/ui/menu\nfeature/ui/otro", repo, false],
  [dev, "release/v1-2-0", repo, false],
  [dev, "develop", repo, false],
  [prod, "develop", repo, true],
  [prod, "develop", fork, false],
  [prod, "feature/ui/menu-movil", repo, false],
  [prod, "Develop", repo, false],
];

assert.deepEqual(Object.keys(dev.env), ["HEAD_REF"]);
for (const [step, headRef, headRepo, allowed] of cases) {
  assert.equal(step.shell, "sh");
  assert.equal(step.uses, undefined);
  const { status, error } = spawnSync("/bin/sh", ["-c", step.run], {
    env: { PATH: process.env.PATH, BASE_REPO: repo, HEAD_REF: headRef, HEAD_REPO: headRepo },
  });
  assert.ifError(error);
  assert.equal(status, allowed ? 0 : 1, `${step.name}: ${headRepo}:${JSON.stringify(headRef)}`);
}
console.log(`Política de ramas: ${cases.length} casos aprobados.`);
