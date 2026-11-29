import { propose, check, validateTransfer, approve } from "./proofloop.mjs";
import { published, correction, holdout, controls } from "./fixtures.mjs";

const candidate = propose(published, correction);
const transfer = validateTransfer(candidate, holdout, controls);
const active = approve(published, candidate, holdout, controls);
console.log(JSON.stringify({
  sourceProject: correction.project,
  holdoutProject: holdout.task.project,
  transfer,
  originalVersion: published.version,
  candidateVersion: candidate.version,
  approvedVersion: active.version,
  approvedContractCount: active.contracts.length,
  holdoutChecks: check(active, holdout.task, holdout.revised).checks,
  negativeControls: controls.map(test => ({ project: test.task.project, verdict: check(active, test.task, test.proposal).verdict }))
}, null, 2));
