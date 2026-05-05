const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const FTP_USER = 'rvphkglghosting';
const FTP_PASS = 'U#g$7Kn$PD9Fa45_rW%4';
const FTP_HOST = '103.75.187.23';
const REMOTE_ROOT = '/public_html/luckydraw_live';
const LOCAL_STANDALONE = path.join(__dirname, '.next', 'standalone');

function getAllFiles(dir, base = dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...getAllFiles(full, base));
    } else {
      files.push({ local: full, relative: path.relative(base, full).replace(/\\/g, '/') });
    }
  }
  return files;
}

const allFiles = getAllFiles(LOCAL_STANDALONE);

// PRIORITIZE .next/server and app logic, SKIP node_modules for now
const priorityFiles = allFiles.filter(f => !f.relative.startsWith('node_modules'));
const nodeModules = allFiles.filter(f => f.relative.startsWith('node_modules'));

console.log(`=== RESILIENT DEPLOY ===`);
console.log(`Priority Files: ${priorityFiles.length}`);
console.log(`Node Modules: ${nodeModules.length}`);

function uploadBatch(files) {
    let success = 0;
    let failed = [];

    for (const { local, relative } of files) {
      const remotePath = `${REMOTE_ROOT}/${relative}`;
      const curlCmd = `curl -s --ftp-create-dirs -T "${local}" "ftp://${FTP_HOST}${remotePath}" --user "${FTP_USER}:${FTP_PASS}" --connect-timeout 10 --max-time 30`;
      
      try {
        execSync(curlCmd, { stdio: 'pipe' });
        console.log(`  ✅ ${relative}`);
        success++;
      } catch (e) {
        console.error(`  ❌ Retrying: ${relative}`);
        try {
            execSync(curlCmd, { stdio: 'pipe' });
            console.log(`  ✅ ${relative} (Fixed on retry)`);
            success++;
        } catch (e2) {
            console.error(`  ‼️ FAILED: ${relative}`);
            failed.push({local, relative});
        }
      }
    }
    return { success, failed };
}

console.log('\n--- Phase 1: Uploading App Logic ---');
const phase1 = uploadBatch(priorityFiles);

console.log(`\nPhase 1 Results: ${phase1.success} ok, ${phase1.failed.length} failed`);

if (phase1.failed.length > 0) {
    console.log('Retrying failed app files...');
    uploadBatch(phase1.failed);
}

console.log('\n--- Phase 2: Restarting to check status ---');
try {
    execSync(`curl -s -T "package.json" "ftp://${FTP_HOST}${REMOTE_ROOT}/tmp/restart.txt" --user "${FTP_USER}:${FTP_PASS}"`);
    console.log('✅ Restart triggered.');
} catch (e) {}

console.log('\n--- Phase 3: Uploading critical node_modules (if any missing) ---');
// Only upload node_modules that are likely to be needed (e.g. not in devDependencies)
// For now, let's just upload the first 100 to see if it helps
uploadBatch(nodeModules.slice(0, 500)); 

console.log('\n=== DEPLOYMENT STEP FINISHED ===');
