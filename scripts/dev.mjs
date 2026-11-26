import { spawn } from 'node:child_process';

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const children = [
  ['api', spawn(npm, ['--prefix', 'server', 'run', 'dev'], { stdio: 'inherit', shell: true })],
  ['web', spawn(npm, ['--prefix', 'client', 'run', 'dev'], { stdio: 'inherit', shell: true })],
];

let shuttingDown = false;

function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const [, child] of children) {
    if (child.exitCode === null) {
      try {
        child.kill();
      } catch {
        // already gone
      }
    }
  }
  process.exitCode = code;
}

for (const [name, child] of children) {
  child.on('exit', (code, signal) => {
    if (!shuttingDown) {
      console.log(`\n[${name}] stopped (${signal || `code ${code}`}). Shutting down both processes…`);
      shutdown(code ?? 0);
    }
  });
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
