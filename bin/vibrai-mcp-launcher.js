#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

function which(cmd) {
  const exts = process.platform === 'win32' ? (process.env.PATHEXT || '.EXE;.CMD;.BAT').split(';') : [''];
  const dirs = (process.env.PATH || '').split(path.delimiter);
  for (const dir of dirs) {
    for (const ext of exts) {
      const candidate = path.join(dir, cmd + ext);
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return null;
}

const vibraiBin = which('vibrai');
if (!vibraiBin) {
  process.stderr.write("vibrai-mcp-launcher: 'vibrai' not found on PATH\n");
  process.exit(1);
}

const realBin = fs.realpathSync(vibraiBin);
const binDir = path.dirname(realBin);
const mcpName = process.platform === 'win32' ? 'Vibrai.Mcp.exe' : 'Vibrai.Mcp';
const mcpBin = path.join(binDir, mcpName);

if (!fs.existsSync(mcpBin)) {
  process.stderr.write(`vibrai-mcp-launcher: '${mcpName}' not found next to '${realBin}'\n`);
  process.exit(1);
}

const result = spawnSync(mcpBin, process.argv.slice(2), { stdio: 'inherit' });
if (result.error) {
  process.stderr.write(`vibrai-mcp-launcher: failed to start '${mcpBin}': ${result.error.message}\n`);
  process.exit(1);
}
process.exit(result.status ?? 1);
