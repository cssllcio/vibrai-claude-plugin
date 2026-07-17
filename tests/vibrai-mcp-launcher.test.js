'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const LAUNCHER = path.join(__dirname, '..', 'bin', 'vibrai-mcp-launcher.js');

function writeFixtureBin(dir, name, contents) {
  const p = path.join(dir, name);
  fs.writeFileSync(p, contents);
  fs.chmodSync(p, 0o755);
  return p;
}

function runLauncher(pathDirs, args = []) {
  return spawnSync(process.execPath, [LAUNCHER, ...args], {
    env: { ...process.env, PATH: pathDirs.join(path.delimiter) },
    encoding: 'utf8',
  });
}

test('full install: execs the sibling Vibrai.Mcp and forwards args', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vibrai-launcher-'));
  writeFixtureBin(dir, 'vibrai', '#!/bin/sh\necho fixture vibrai\n');
  writeFixtureBin(dir, 'Vibrai.Mcp', '#!/bin/sh\necho "mcp-server-started: $*"\n');

  const result = runLauncher([dir, process.env.PATH], ['--stdio']);

  assert.equal(result.status, 0);
  assert.equal(result.stdout.trim(), 'mcp-server-started: --stdio');
});

test('symlinked vibrai: resolves the real dir before looking for the sibling', () => {
  const real = fs.mkdtempSync(path.join(os.tmpdir(), 'vibrai-launcher-real-'));
  const shim = fs.mkdtempSync(path.join(os.tmpdir(), 'vibrai-launcher-shim-'));
  writeFixtureBin(real, 'vibrai', '#!/bin/sh\necho fixture vibrai\n');
  writeFixtureBin(real, 'Vibrai.Mcp', '#!/bin/sh\necho "mcp-server-started: $*"\n');
  fs.symlinkSync(path.join(real, 'vibrai'), path.join(shim, 'vibrai'));

  const result = runLauncher([shim, process.env.PATH], ['ping']);

  assert.equal(result.status, 0);
  assert.equal(result.stdout.trim(), 'mcp-server-started: ping');
});

test('Homebrew-slim install: no Vibrai.Mcp sibling exits non-zero with a diagnostic', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vibrai-launcher-slim-'));
  writeFixtureBin(dir, 'vibrai', '#!/bin/sh\necho fixture vibrai\n');

  const result = runLauncher([dir, process.env.PATH]);

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /not found/);
});

test('vibrai not on PATH at all exits non-zero with a diagnostic', () => {
  const result = runLauncher(['/nonexistent-dir-for-test']);

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /not found on PATH/);
});

test('Vibrai.Mcp exists but is not executable: spawn error is reported, not silent', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vibrai-launcher-noexec-'));
  writeFixtureBin(dir, 'vibrai', '#!/bin/sh\necho fixture vibrai\n');
  const mcpPath = path.join(dir, 'Vibrai.Mcp');
  fs.writeFileSync(mcpPath, 'not executable\n');
  fs.chmodSync(mcpPath, 0o644);

  const result = runLauncher([dir, process.env.PATH]);

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /failed to start/);
});
