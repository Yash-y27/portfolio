#!/usr/bin/env node
/**
 * Fails if a tracked file looks like it contains a secret, or if an env file is
 * tracked. A small, dependency-free check that runs in CI on every push; it does
 * not replace GitHub secret scanning, which should also be on for the repository.
 *
 *   node scripts/scan-secrets.mjs            scan files tracked by git
 *   node scripts/scan-secrets.mjs --self-test prove each rule fires
 */
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";

const RULES = [
  { name: "Supabase secret key", re: /sb_secret_(?!x{8,})[A-Za-z0-9_-]{16,}/ },
  { name: "Private key", re: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |ENCRYPTED )?PRIVATE KEY-----/ },
  { name: "GitHub token", re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36}\b|\bgithub_pat_[A-Za-z0-9_]{40,}/ },
  { name: "AWS access key", re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "Vercel token", re: /\bvercel_[A-Za-z0-9]{24,}\b/i },
  { name: "Stripe live key", re: /\b[sr]k_live_[A-Za-z0-9]{20,}\b/ },
];

/** JWTs are only a problem when they grant the service role (legacy Supabase keys). */
const JWT = /eyJ[A-Za-z0-9_-]{10,}\.(eyJ[A-Za-z0-9_-]{10,})\.[A-Za-z0-9_-]{10,}/g;

function serviceRoleJwt(text) {
  for (const match of text.matchAll(JWT)) {
    try {
      const payload = JSON.parse(Buffer.from(match[1], "base64url").toString("utf8"));
      if (payload.role === "service_role") return true;
    } catch {
      // Not a real JWT payload.
    }
  }
  return false;
}

/** Env files must never be tracked; only the documented example is allowed. */
function isEnvFile(path) {
  const name = path.split("/").pop();
  return /^\.env(\..+)?$/.test(name) && name !== ".env.example";
}

export function findProblems(path, text) {
  const problems = [];
  if (isEnvFile(path)) problems.push("env file is tracked by git");
  for (const rule of RULES) if (rule.re.test(text)) problems.push(rule.name);
  if (serviceRoleJwt(text)) problems.push("Supabase service_role JWT");
  return problems;
}

function selfTest() {
  const jwt = (payload) =>
    [{ alg: "HS256" }, payload].map((p) => Buffer.from(JSON.stringify(p)).toString("base64url")).join(".") +
    ".c2lnbmF0dXJlc2lnbmF0dXJl";
  const mustFind = [
    ["a.ts", `const k = "sb_${"secret"}_${"A".repeat(24)}";`],
    ["key.txt", `-----BEGIN ${"PRIVATE"} KEY-----`],
    ["a.ts", `token = "ghp_${"a".repeat(36)}"`],
    ["a.ts", jwt({ role: "service_role" })],
    [".env.local", "X=1"],
    ["apps/web/.env", "X=1"],
  ];
  const mustPass = [
    [".env.example", "SUPABASE_SECRET_KEY=sb_secret_xxxxxxxxxxxxxxxxxxxx"],
    ["a.ts", jwt({ role: "anon" })],
    ["a.ts", 'const key = "sb_publishable_abcdefghijklmnopqrstuvwxyz";'],
  ];
  let failed = 0;
  for (const [path, text] of mustFind) {
    if (findProblems(path, text).length === 0) {
      console.error(`self-test: missed a secret in ${path}`);
      failed++;
    }
  }
  for (const [path, text] of mustPass) {
    const found = findProblems(path, text);
    if (found.length) {
      console.error(`self-test: false alarm in ${path}: ${found.join(", ")}`);
      failed++;
    }
  }
  if (failed) process.exit(1);
  console.log(`Secret scan self-test passed (${mustFind.length + mustPass.length} cases).`);
}

function scan() {
  const files = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" }).split("\0").filter(Boolean);
  const findings = [];
  for (const path of files) {
    if (path === "scripts/scan-secrets.mjs" || path === "package-lock.json") continue;
    let text;
    try {
      if (statSync(path).size > 2_000_000) continue;
      text = readFileSync(path, "utf8");
    } catch {
      continue; // Deleted in the working tree.
    }
    if (text.includes("\0")) continue; // Binary file.
    for (const problem of findProblems(path, text)) findings.push(`${path}: ${problem}`);
  }
  if (findings.length) {
    console.error("Possible secrets in tracked files:\n" + findings.map((f) => `  - ${f}`).join("\n"));
    process.exit(1);
  }
  console.log(`Secret scan passed: ${files.length} tracked files checked.`);
}

if (process.argv.includes("--self-test")) selfTest();
else scan();
