#!/usr/bin/env node
/**
 * Reads the JSON test reports from CI and fails unless every security test ran
 * and passed. A security test is any test whose full name contains "security",
 * for example a describe block titled "... (security)". A skipped, todo or
 * missing security test fails the build, so protection cannot be switched off
 * quietly with .skip or by deleting the tests.
 *
 *   node scripts/check-security-tests.mjs reports/vitest.json reports/playwright.json
 */
import { readFileSync } from "node:fs";

/** Lower bounds, so deleting a whole security file is noticed. Raise them as tests grow. */
const MINIMUM = { vitest: 90, playwright: 15 };
const TAG = /security/i;

function vitestTests(report) {
  return report.testResults.flatMap((file) =>
    file.assertionResults.map((test) => ({
      name: `${file.name.replace(process.cwd() + "/", "")} > ${test.fullName}`,
      passed: test.status === "passed",
      status: test.status,
    })),
  );
}

function playwrightTests(report) {
  const out = [];
  const walk = (suite, titles) => {
    const path = suite.title ? [...titles, suite.title] : titles;
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests) {
        out.push({
          name: `[${test.projectName}] ${[...path, spec.title].join(" > ")}`,
          // "flaky" passed on retry; it still ran and passed.
          passed: test.status === "expected" || test.status === "flaky",
          status: test.status,
        });
      }
    }
    for (const child of suite.suites ?? []) walk(child, path);
  };
  for (const suite of report.suites) walk(suite, []);
  return out;
}

const [vitestPath, playwrightPath] = process.argv.slice(2);
if (!vitestPath || !playwrightPath) {
  console.error("Usage: check-security-tests.mjs <vitest.json> <playwright.json>");
  process.exit(2);
}

let failed = false;
for (const [label, path, read] of [
  ["vitest", vitestPath, vitestTests],
  ["playwright", playwrightPath, playwrightTests],
]) {
  const tests = read(JSON.parse(readFileSync(path, "utf8"))).filter((t) => TAG.test(t.name));
  const bad = tests.filter((t) => !t.passed);
  console.log(`${label}: ${tests.length} security tests, ${tests.length - bad.length} passed`);
  for (const t of bad) console.error(`  ${t.status.toUpperCase()}: ${t.name}`);
  if (bad.length) failed = true;
  if (tests.length < MINIMUM[label]) {
    console.error(`  Expected at least ${MINIMUM[label]} ${label} security tests, found ${tests.length}.`);
    failed = true;
  }
}
process.exit(failed ? 1 : 0);
