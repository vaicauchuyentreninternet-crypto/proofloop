// Entirely invented product names, requests and structured proposals.
const scope = { owner: "team-orchid", taskKind: "operational-choice" };
export const published = {
  version: 1,
  contracts: [{
    scope,
    criterion: { check: "primary-action", expect: "either-surface", keep: "confirmation" },
    source: { caseId: "seed-001", project: "onboarding-hub", evidence: "Either placement was previously acceptable." }
  },{
    scope: { owner: "team-orchid", taskKind: "legal-copy" },
    criterion: { check: "tone", expect: "plain-language", keep: "disclaimer" },
    source: { caseId: "seed-002", project: "policy-hub", evidence: "The existing legal-copy contract stays unchanged." }
  }]
};

export const correction = {
  caseId: "settings-002",
  project: "account-settings",
  scope,
  repeat: true,
  evidence: "Keep the primary action visible on the page. Don't move the confirmation into a different step. Apply this to operational choices in future projects.",
  criterion: { check: "primary-action", expect: "main-surface", keep: "confirmation" }
};
export const holdout = {
  task: {
    project: "delivery-scheduler", scope,
    request: "Build the rescheduling screen for a missed delivery. The existing confirmation dialog is already approved.",
    baseline: { confirmation: "separate-dialog" }
  },
  baseline: { "primary-action": "overflow-menu", confirmation: "separate-dialog" },
  revised: { "primary-action": "main-surface", confirmation: "separate-dialog" }
};
export const controls = [
  { task: { project: "warehouse-status", scope: { owner: "team-orchid", taskKind: "minor-copy-edit" } },
    request: "Correct a spelling error. Do not change the layout.",
    proposal: { "primary-action": "overflow-menu", confirmation: "separate-dialog" } },
  { task: { project: "city-parking-app", scope: { owner: "team-indigo", taskKind: "operational-choice" } },
    request: "Change another team's parking payment screen.",
    proposal: { "primary-action": "overflow-menu", confirmation: "separate-dialog" } }
];
