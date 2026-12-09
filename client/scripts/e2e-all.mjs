// npm run test:e2e: builds the demo build, runs the journeys, builds the WhatsApp-mode build, runs
// them again, then rebuilds the default (demo) build so build/ is left as shipped.
import { spawnSync } from 'node:child_process';
const run = (cmd, args, env = {}) => {
  const r = spawnSync(cmd, args, { stdio: 'inherit', shell: true, env: { ...process.env, ...env } });
  if (r.status !== 0) process.exit(r.status ?? 1);
};
run('npm', ['run', 'build']);
run('node', ['scripts/e2e-shop.mjs', '--mode=demo', '--shots', ...process.argv.slice(2)]);
run('npm', ['run', 'build'], { VITE_COMMERCE_MODE: 'whatsapp' });
run('node', ['scripts/e2e-shop.mjs', '--mode=whatsapp', ...process.argv.slice(2)]);
run('npm', ['run', 'build']);
