const identifier = /^[a-z][a-z0-9-]{0,63}$/;
const slug = value => typeof value === "string" && identifier.test(value);
const scopeKey = ({ owner, taskKind }) => JSON.stringify([owner, taskKind]);
const sameScope = (left, right) => scopeKey(left) === scopeKey(right);
const copy = value => JSON.parse(JSON.stringify(value));

export function propose(profile, correction) {
  if (!profile || !Number.isSafeInteger(profile.version) || profile.version < 0 || !Array.isArray(profile.contracts)) {
    throw new Error("An existing profile is required.");
  }
  if (!slug(correction?.caseId) || !slug(correction?.project) ||
      !slug(correction?.scope?.owner) || !slug(correction?.scope?.taskKind) ||
      typeof correction?.evidence !== "string" || !correction.evidence.trim() ||
      correction.evidence.length > 500 || correction?.repeat !== true ||
      !slug(correction?.criterion?.check) || !slug(correction?.criterion?.expect) ||
      !slug(correction?.criterion?.keep) ||
      correction.criterion.check === correction.criterion.keep) {
    throw new Error("A durable correction needs an explicit scope, evidence, and executable criterion.");
  }
  if (profile.contracts.some(item => item.source.caseId === correction.caseId)) {
    throw new Error("This correction is already active.");
  }
  const next = {
    scope: copy(correction.scope),
    criterion: copy(correction.criterion),
    source: { caseId: correction.caseId, project: correction.project, evidence: correction.evidence }
  };
  return {
    status: "candidate",
    parentVersion: profile.version,
    version: profile.version + 1,
    contracts: [...profile.contracts.filter(item => !sameScope(item.scope, next.scope)).map(copy), next]
  };
}

export function check(profile, task, proposal) {
  const contract = profile.contracts.find(item => sameScope(item.scope, task.scope));
  if (!contract) return { verdict: "not_applicable", checks: [] };
  const { check: key, expect, keep } = contract.criterion;
  if (![proposal?.[key], proposal?.[keep], task?.baseline?.[keep]].every(slug)) {
    return { verdict: "insufficient_evidence", checks: [] };
  }
  const checks = [
    { key, expected: expect, actual: proposal[key], pass: proposal[key] === expect },
    { key: keep, expected: task.baseline[keep], actual: proposal[keep], pass: proposal[keep] === task.baseline[keep] }
  ];
  return { verdict: checks.every(item => item.pass) ? "pass" : "fail", checks };
}

export function validateTransfer(candidate, holdout, controls) {
  const sourceProjects = new Set(candidate.contracts.map(contract => contract.source.project));
  if (!holdout?.task?.project || sourceProjects.has(holdout.task.project)) {
    throw new Error("The holdout must be a different project from the correction source.");
  }
  if (!Array.isArray(controls) || controls.length < 1) throw new Error("An out-of-scope control is required.");
  const baseline = check(candidate, holdout.task, holdout.baseline).verdict;
  const revised = check(candidate, holdout.task, holdout.revised).verdict;
  const exclusions = controls.map(control => check(candidate, control.task, control.proposal).verdict);
  return { baseline, revised, exclusions, pass: baseline === "fail" && revised === "pass" && exclusions.every(x => x === "not_applicable") };
}

export function approve(current, candidate, holdout, controls) {
  if (candidate.status !== "candidate" || candidate.parentVersion !== current.version ||
      candidate.version !== current.version + 1) throw new Error("Stale or invalid candidate.");
  // Recompute the required gate; never accept a boolean supplied by a caller as proof.
  if (!validateTransfer(candidate, holdout, controls).pass) throw new Error("Transfer checks did not pass.");
  return { version: candidate.version, contracts: copy(candidate.contracts) };
}
