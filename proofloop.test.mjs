import test from "node:test";
import assert from "node:assert/strict";
import { propose, check, validateTransfer, approve } from "./proofloop.mjs";
import { published, correction, holdout, controls } from "./fixtures.mjs";

const make = () => propose(published, correction);
test("one scoped replacement; published profile and unrelated scope remain unchanged", () => {
  const original = JSON.stringify(published);
  const candidate = make();
  assert.equal(candidate.status, "candidate");
  assert.equal(candidate.version, 2);
  assert.equal(candidate.contracts.length, published.contracts.length);
  assert.equal(candidate.contracts.filter(x => x.scope.taskKind === "operational-choice").length, 1);
  const unchanged = candidate.contracts.find(x => x.scope.taskKind === "legal-copy");
  assert.deepEqual(unchanged, published.contracts[1]);
  assert.notEqual(unchanged, published.contracts[1]);
  assert.equal(JSON.stringify(published), original);
});
test("one-off and ambiguous corrections cannot become contracts", () => {
  assert.throws(() => propose(published, { ...correction, repeat: false }), /durable correction/);
  assert.throws(() => propose(published, { ...correction, scope: { owner: "team-orchid" } }), /scope/);
});
test("holdout and exclusions produce different verdicts", () => {
  const candidate = make();
  const result = validateTransfer(candidate, holdout, controls);
  assert.deepEqual(result, { baseline: "fail", revised: "pass", exclusions: ["not_applicable", "not_applicable"], pass: true });
  assert.equal(approve(published, candidate, holdout, controls).version, 2);
});
test("preserve is enforced independently of the primary action", () => {
  assert.equal(check(make(), holdout.task, { "primary-action": "main-surface", confirmation: "inline" }).verdict, "fail");
  assert.equal(check(make(), holdout.task, { "primary-action": "main-surface" }).verdict, "insufficient_evidence");
});
test("published version and evidence are enforced before approval", () => {
  assert.throws(() => approve({ ...published, version: 8 }, make(), holdout, controls), /stale/i);
  assert.throws(() => approve(published, make(), { ...holdout, revised: holdout.baseline }, controls), /did not pass/);
  assert.throws(() => validateTransfer(make(), { ...holdout, task: { ...holdout.task, project: correction.project } }, controls), /different project/);
  assert.throws(() => validateTransfer(make(), holdout, []), /control/);
});
