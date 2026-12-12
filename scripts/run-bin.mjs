import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';

/**
 * Resolves and executes a package binary directly via Node.js instead of npm's
 * `.bin/*.cmd` shims, which fail in Windows cmd.exe when an ancestor directory
 * name contains `&` (e.g., `HCI & Computer Graphics`).
 */
const [, , pkgName, binOrArg, ...restArgs] = process.argv;

if (!pkgName) {
  console.error('Usage: node run-bin.mjs <package-name> [bin-name] [...args]');
  process.exit(1);
}

const req = createRequire(path.join(process.cwd(), 'package.json'));
const pkgJsonPath = req.resolve(`${pkgName}/package.json`);
const pkgJson = req(pkgJsonPath);
const pkgDir = path.dirname(pkgJsonPath);

let relativeBin;
let args;

if (typeof pkgJson.bin === 'string') {
  relativeBin = pkgJson.bin;
  args = binOrArg !== undefined ? [binOrArg, ...restArgs] : [];
} else if (pkgJson.bin && typeof pkgJson.bin === 'object') {
  if (binOrArg && Object.prototype.hasOwnProperty.call(pkgJson.bin, binOrArg)) {
    relativeBin = pkgJson.bin[binOrArg];
    args = restArgs;
  } else {
    const firstKey = Object.keys(pkgJson.bin)[0];
    if (!firstKey) {
      console.error(`Package "${pkgName}" has no binary entries.`);
      process.exit(1);
    }
    relativeBin = pkgJson.bin[firstKey];
    args = binOrArg !== undefined ? [binOrArg, ...restArgs] : [];
  }
} else {
  console.error(`Package "${pkgName}" does not define a bin field.`);
  process.exit(1);
}

const binPath = path.resolve(pkgDir, relativeBin);
const result = spawnSync(process.execPath, [binPath, ...args], {
  stdio: 'inherit',
  cwd: process.cwd(),
  env: process.env,
});

if (result.error) {
  console.error(result.error);
  process.exit(1);
}

process.exit(result.status ?? 0);
