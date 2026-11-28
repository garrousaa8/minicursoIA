import { spawn } from 'node:child_process';
import { readConfig } from './config.js';

readConfig();
const viteArgs = process.argv.slice(2);
const children = [
  spawn(process.execPath, ['--watch', 'server/src/server.js'], { stdio: 'inherit' }),
  spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--strictPort', ...viteArgs], { stdio: 'inherit' }),
];
let stopping = false;
function stop(code) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of children) if (child.exitCode === null && child.signalCode === null) child.kill();
}
for (const child of children) {
  child.once('error', error => { console.error(error.message); stop(1); });
  child.once('exit', code => stop(code ?? 0));
}
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => stop(0));
