#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const version = readFileSync(join(repoRoot, "CONTRACT_VERSION"), "utf8").trim();
assert(/^\d+\.\d+\.\d+$/u.test(version), "CONTRACT_VERSION must be SemVer");

const rootAgents = readFileSync(join(repoRoot, "AGENTS.md"), "utf8");
assert(
  !rootAgents.includes("<!-- BEGIN managed by solid-stats/agent-instructions -->"),
  "canonical AGENTS.md must not self-materialize the consumer block",
);
for (const pointer of [
  "shared/AGENTS.md",
  "shared/MEMORY.md",
  "shared/GSD.md",
  "CONTRACT_VERSION",
]) {
  assert(rootAgents.includes(pointer), `canonical AGENTS.md is missing ${pointer}`);
}

const bridgeTemplate = readFileSync(join(repoRoot, "templates", "AGENTS.bridge.md"), "utf8");
assert(
  bridgeTemplate.includes(".agent-instructions/solidstats/AGENTS.md"),
  "thin bridge must route to the committed companion AGENTS.md",
);
assert(
  !bridgeTemplate.includes("{{SOLIDSTATS_"),
  "thin bridge must not carry repository metadata",
);

const sharedAgents = readFileSync(join(repoRoot, "shared", "AGENTS.md"), "utf8");
for (const path of [
  "{{SOLIDSTATS_AGENT_CONTRACT_PATH}}",
  "{{SOLIDSTATS_CONTRACT_VERSION_PATH}}",
  "{{SOLIDSTATS_MEMORY_CONTRACT_PATH}}",
  "{{SOLIDSTATS_GSD_CONTRACT_PATH}}",
]) {
  assert(sharedAgents.includes(path), `shared AGENTS.md is missing bundle member ${path}`);
}
assert(
  sharedAgents.includes("stop product work"),
  "incomplete companion bundles must block product work",
);

const manifestLines = readFileSync(join(repoRoot, "config", "repositories.tsv"), "utf8")
  .trimEnd()
  .split(/\r?\n/u);
assert(
  manifestLines.shift() ===
    "# repository\ttier\tgsd_config_sync\tmemory_wing\tarchive_wing",
  "unexpected repository manifest header",
);

const expected = new Map([
  ["solid-stats/agent-instructions", ["supporting", "no", "common", "none"]],
  ["solid-stats/server-2", ["platform", "yes", "backend", "server-2-archive"]],
  ["solid-stats/replays-fetcher", ["platform", "yes", "fetcher", "replays-fetcher-archive"]],
  ["solid-stats/replay-parser-2", ["platform", "yes", "backend", "replay-parser-2-archive"]],
  ["solid-stats/web", ["platform", "yes", "frontend", "web-archive"]],
  ["solid-stats/infrastructure", ["platform", "yes", "devops", "infrastructure-archive"]],
  ["solid-stats/plans", ["supporting", "no", "common", "none"]],
  ["solid-stats/skills", ["supporting", "no", "common", "none"]],
  ["solid-stats/ts-toolchain", ["supporting", "no", "common", "none"]],
]);

for (const line of manifestLines) {
  const [repository, ...fields] = line.split("\t");
  assert(expected.has(repository), `unexpected repository ${repository}`);
  assert(JSON.stringify(fields) === JSON.stringify(expected.get(repository)), `bad route for ${repository}`);
  expected.delete(repository);
}
assert(expected.size === 0, `missing repositories: ${[...expected.keys()].join(", ")}`);

const common = JSON.parse(readFileSync(join(repoRoot, "gsd", "common-config.json"), "utf8"));
for (const key of [
  "mempalace.enabled",
  "mempalace.recall_on_discuss",
  "mempalace.recall_on_plan",
  "mempalace.capture_artifacts",
  "mempalace.mirror_kg",
  "mempalace.cross_project_tunnels",
  "mempalace.diary_journal",
  "mempalace.auto_capture_hooks",
]) {
  assert(common[key] === false, `${key} must remain false`);
}
assert(common["mempalace.memory_mode"] === "augment", "memory mode must remain augment");
assert(!("mempalace.wing" in common), "repository-specific wing leaked into common config");

const autonomousBaseline = new Map([
  ["runtime", "codex"],
  ["mode", "yolo"],
  ["model_profile", "adaptive"],
  ["granularity", "standard"],
  ["context_window", 400000],
  ["parallelization", true],
  ["workflow.research_before_questions", false],
  ["workflow.skip_discuss", false],
  ["workflow.use_worktrees", true],
  ["workflow.inline_plan_threshold", 3],
  ["workflow.code_review_depth", "standard"],
  ["dynamic_routing.enabled", true],
  ["dynamic_routing.escalate_on_failure", true],
  ["dynamic_routing.max_escalations", 1],
  ["dynamic_routing.tier_models.light", "haiku"],
  ["dynamic_routing.tier_models.standard", "sonnet"],
  ["dynamic_routing.tier_models.heavy", "opus"],
  ["effort.default", "high"],
  ["effort.routing_tier_defaults.light", "xhigh"],
  ["effort.routing_tier_defaults.standard", "high"],
  ["effort.routing_tier_defaults.heavy", "high"],
  ["effort.agent_overrides.gsd-executor", "high"],
  ["effort.agent_overrides.gsd-planner", "high"],
  ["effort.agent_overrides.gsd-plan-checker", "high"],
  ["effort.agent_overrides.gsd-code-reviewer", "high"],
  ["effort.agent_overrides.gsd-verifier", "high"],
  ["effort.agent_overrides.gsd-security-auditor", "high"],
  ["model_overrides.gsd-plan-checker", "gpt-6.2-sol"],
  ["model_overrides.gsd-code-reviewer", "gpt-6.2-sol"],
  ["model_overrides.gsd-verifier", "gpt-6.2-sol"],
]);
for (const [key, value] of autonomousBaseline) {
  assert(common[key] === value, `unexpected autonomous baseline for ${key}`);
}

for (const policyText of [
  "Autonomous GSD Policy",
  "--granularity coarse",
  "use `standard` whenever any condition is false or uncertain",
  "--depth deep",
]) {
  assert(sharedAgents.includes(policyText), `shared AGENTS.md is missing ${policyText}`);
}

const memory = readFileSync(join(repoRoot, "shared", "MEMORY.md"), "utf8");
for (const room of ["decisions", "contracts", "conventions", "operations", "incidents", "migrations"]) {
  assert(memory.includes(`\`${room}\``), `MEMORY.md does not declare ${room}`);
}
for (const forbidden of ["mempalace_create_tunnel", "mempalace_kg_add", "mempalace_checkpoint"]) {
  assert(!memory.includes(`call \`${forbidden}\``), `MEMORY.md authorizes forbidden tool ${forbidden}`);
}

// These checks protect policy text and examples, not live recall behavior.
for (const [scenario, required] of [
  ["subject-based external recall", [
    "including external and cross-project",
    "load this canonical contract",
    "does not make an external repository a manifest consumer",
    "a generic contract must not fill its",
  ]],
  ["bounded discovery and archive-noise refinement", [
    "whole selected SolidStats palace",
    "20 candidates is a reasonable initial limit",
    "increase it adaptively within a bounded search",
    "initial 20 results are all historical archive",
    "refine into the relevant active wing or room",
    "A new task stage, method,",
  ]],
  ["project ownership and source-rule scope", [
    "SolidStats project knowledge stays with its project owner",
    "This contract governs only",
    "including access and capture authority",
    "without applying SolidStats Git rules",
    "Capture only SolidStats project knowledge",
  ]],
  ["preserved access and mutation gates", [
    "must not independently query or mutate SolidStats",
    "retry one safe read later in the same task",
    "Archive drawers are immutable",
    "exact IDs and mutations shown in that batch",
  ]],
  ["no-memory and recovery", [
    "before any project\nmemory I/O",
    "including through GSD,\nsubagents, and recovery",
    "the required scoped recall succeed",
    "search and deduplicate in the exact authorized destination",
  ]],
  ["bounded edit and archive link authority", [
    "server-enforced content-only operation",
    "`solidstats_edit_drawer_content`",
    "`solidstats_change_drawer_link`",
    "`solidstats_get_drawer_links`",
    "expected current revision",
    "verified same-owner archive record when current primary evidence",
    "check both directions for every distinct\nfull drawer fetched",
    "records remain immutable even in the curator flow",
    "Automatically link verified material pairs discovered in ordinary work",
    "separate\n  operator-authorized route",
    "Only the authorized operator may perform a relocation",
  ]],
  ["release binds runtime acceptance", [
    "the release owner must accept the live deployment",
    "deployed runtime identity, and verified scope in the canonical",
    "A managed bundle installed from an accepted published revision",
    "the loaded contract files match the canonical sources or their generated",
    "companions for the published revision that supplies both `CONTRACT_VERSION`",
  ]],
  ["historical decision source and dated conclusion", [
    "Include its precise locator in the drawer's\nsources when it exists",
    "subject, reusable use case, conclusion",
    "event and verification dates separately",
  ]],
]) {
  for (const text of required) {
    assert(memory.includes(text), `${scenario}: MEMORY.md is missing ${text}`);
  }
}
for (const obsolete of [
  "Unfiltered top-k search is forbidden",
  "Search every\nactive wing exactly once",
  "Initial recall searches all five active wings",
  "Do not widen an unpromoted foreign archive",
]) {
  assert(!memory.includes(obsolete), `obsolete recall rule remains: ${obsolete}`);
}
const gsd = readFileSync(join(repoRoot, "shared", "GSD.md"), "utf8");
assert(!gsd.includes("federated recall"), "GSD adapter retains obsolete recall routing");
assert(gsd.includes("thematic recall"), "GSD adapter must reference thematic recall");
assert(gsd.includes("Fill uncovered\nneeds"), "GSD adapter must check newly uncovered needs");
assert(gsd.includes("no-memory gate"), "GSD adapter must preserve the no-memory gate");
for (const [name, text] of [["AGENTS.md", sharedAgents], ["MEMORY.md", memory], ["GSD.md", gsd]]) {
  assert(
    !/personal memory|mempalace_personal/iu.test(text),
    `${name} must not define policy for an individually owned memory store`,
  );
  assert(text.includes("for SolidStats project memory"), `${name} must scope the no-substitution rule`);
}
assert(
  sharedAgents.includes("Independently relevant sources follow their own"),
  "shared AGENTS.md must defer independently relevant sources to their contracts",
);

console.log("Contract invariants passed.");
