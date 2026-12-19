'use strict';
// Performance regression test.
//
// Builds the merge-base of HEAD and the base ref (default: origin/master) in a
// temporary directory, then runs the same workload against the base and the
// current tree in alternating fresh processes. Fails if the median wall time
// or median peak RSS of the current tree exceeds the base by more than the
// allowed ratio.
//
// Env:
//   PERF_BASE_REF       base ref to compare against (default: origin/master)
//   PERF_RUNS           runs per side (default: 7)
//   PERF_MAX_TIME_RATIO allowed current/base time ratio (default: 1.5)
//   PERF_MAX_MEM_RATIO  allowed current/base peak RSS ratio (default: 1.3)
//   PERF_SKIP=1         skip the test
const process = require('node:process');
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const baseRef = process.env.PERF_BASE_REF || 'origin/master';
const runs = Number(process.env.PERF_RUNS || 7);
const maxTimeRatio = Number(process.env.PERF_MAX_TIME_RATIO || 1.5);
const maxMemRatio = Number(process.env.PERF_MAX_MEM_RATIO || 1.3);

const git = (...args) => execFileSync('git', args, {cwd: root, encoding: 'utf8'}).trim();

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

function measure(dir) {
  const out = execFileSync(process.execPath, [path.join(__dirname, 'workload.js'), dir], {encoding: 'utf8'});
  return JSON.parse(out);
}

function main() {
  if (process.env.PERF_SKIP === '1') {
    console.log('perf: skipped (PERF_SKIP=1)');
    return;
  }

  let baseCommit;
  try {
    baseCommit = git('merge-base', 'HEAD', baseRef);
  } catch {
    console.log(`perf: skipped, base ref "${baseRef}" not found (fetch it or set PERF_BASE_REF)`);
    return;
  }

  if (baseCommit === git('rev-parse', 'HEAD')) {
    console.log('perf: skipped, HEAD is the base commit');
    return;
  }

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hls-parser-perf-'));
  const baseDir = path.join(tmp, 'base');
  try {
    git('worktree', 'add', '--detach', baseDir, baseCommit);
    fs.symlinkSync(path.join(root, 'node_modules'), path.join(baseDir, 'node_modules'));
    execFileSync(path.join(root, 'node_modules', '.bin', 'tsc'), [], {cwd: baseDir, stdio: 'inherit'});

    const base = {time: [], mem: []};
    const current = {time: [], mem: []};
    measure(baseDir); // Warm the file cache; result discarded.
    for (let i = 0; i < runs; i++) {
      for (const [dir, result] of [[baseDir, base], [root, current]]) {
        const {timeMs, maxRssKB} = measure(dir);
        result.time.push(timeMs);
        result.mem.push(maxRssKB);
      }
    }

    const timeRatio = median(current.time) / median(base.time);
    const memRatio = median(current.mem) / median(base.mem);
    console.log(`perf: base ${baseCommit.slice(0, 7)} vs HEAD, median of ${runs} runs`);
    console.log(`  time: ${median(base.time).toFixed(0)}ms -> ${median(current.time).toFixed(0)}ms (x${timeRatio.toFixed(2)}, limit x${maxTimeRatio})`);
    console.log(`  peak RSS: ${(median(base.mem) / 1024).toFixed(0)}MB -> ${(median(current.mem) / 1024).toFixed(0)}MB (x${memRatio.toFixed(2)}, limit x${maxMemRatio})`);

    const failures = [];
    if (timeRatio > maxTimeRatio) {
      failures.push('execution time regressed');
    }

    if (memRatio > maxMemRatio) {
      failures.push('peak memory regressed');
    }

    if (failures.length > 0) {
      console.error(`perf: FAILED: ${failures.join(', ')}`);
      process.exitCode = 1;
    }
  } finally {
    try {
      git('worktree', 'remove', '--force', baseDir);
    } catch {}

    fs.rmSync(tmp, {recursive: true, force: true});
  }
}

main();
