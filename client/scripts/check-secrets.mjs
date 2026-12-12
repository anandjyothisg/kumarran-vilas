// Fails if any file git would commit contains something that looks like a real credential.
// Runs in `npm run lint` and in the pre-commit hook (.githooks/pre-commit).
//   node scripts/check-secrets.mjs           every tracked file plus new, not-ignored files
//   node scripts/check-secrets.mjs --staged  only what is staged for the next commit (the hook)
// Matches are reported by file, line and kind, never printed, so the output is safe to share.
// Real secrets belong in server/.env (git-ignored) and in the host's environment settings (Render).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
const staged = process.argv.includes('--staged');
const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

const KINDS = [
  ['Groq API key', /gsk_[A-Za-z0-9]{20,}/],
  ['Anthropic API key', /sk-ant-[A-Za-z0-9_-]{20,}/],
  ['OpenAI-style API key', /\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}/],
  ['Google API key', /AIza[0-9A-Za-z_-]{35}/],
  ['GitHub token', /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}/],
  ['AWS access key', /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['Slack token', /\bxox[baprs]-[A-Za-z0-9-]{10,}/],
  ['Razorpay key', /\brzp_(?:live|test)_[A-Za-z0-9]{10,}/],
  ['Stripe secret key', /\b[sr]k_live_[A-Za-z0-9]{20,}/],
  ['Private key', /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/],
  ['URL with a password', /\b[a-z][a-z0-9+.-]*:\/\/[^\s:/@"'`]+:[^\s@"'`]{6,}@/i],
  ['Secret assigned in an env file', /^\s*[A-Z0-9_]*(?:KEY|SECRET|TOKEN|PASSWORD)[A-Z0-9_]*\s*=\s*\S{12,}/],
];
// Placeholders that are meant to be committed.
const PLACEHOLDER = /your_[a-z_]+_here|REDACTED|example|<[^>]+>|\$\{|process\.env/i;

const files = staged
  ? git('diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z').split('\0')
  : git('ls-files', '-z', '--cached', '--others', '--exclude-standard').split('\0');

const found = [];
for (const rel of files.filter(Boolean)) {
  if (/(^|\/)node_modules\/|\.(png|jpe?g|webp|gif|ico|woff2?|ttf|zip|pdf|mp4)$/i.test(rel)) continue;
  let text;
  try {
    text = staged ? git('show', `:${rel}`) : fs.readFileSync(path.join(ROOT, rel), 'utf8');
  } catch {
    continue; // deleted or unreadable
  }
  if (text.includes('\0')) continue; // binary
  const isEnvFile = /(^|\/)\.env(\.|$)/.test(rel);
  text.split('\n').forEach((line, i) => {
    for (const [kind, re] of KINDS) {
      if (kind === 'Secret assigned in an env file' && !isEnvFile) continue;
      const m = line.match(re);
      if (m && !PLACEHOLDER.test(m[0])) found.push(`${rel}:${i + 1}: ${kind}`);
    }
  });
}

if (found.length) {
  console.error(
    'Possible secrets found (values not shown). Move them to server/.env or the host\'s environment settings, ' +
      'or replace them with a placeholder:\n  ' + found.join('\n  '),
  );
  process.exit(1);
}
console.log(`check-secrets: ok (${files.filter(Boolean).length} ${staged ? 'staged' : 'tracked'} files)`);
