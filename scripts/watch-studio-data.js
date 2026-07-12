#!/usr/bin/env node
// Watch all input/*.md + output/kw-*.json — auto-sync on change
import { watch } from 'node:fs';
import { spawn } from 'node:child_process';

function sync() {
  const child = spawn('node', ['scripts/sync-studio-data.js'], { stdio: 'inherit' });
  child.on('error', () => {});
}

// Initial sync
sync();

// Watch the two directories
['input', 'output'].forEach(dir => {
  watch(dir, { persistent: false }, (event, filename) => {
    if (filename && (filename.endsWith('.md') || filename.endsWith('.json'))) {
      sync();
    }
  });
});

console.log('  监听 input/ + output/ 目录变化，自动同步...');
