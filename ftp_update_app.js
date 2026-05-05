const { execSync } = require('child_process')
const path = require('path')
const fs = require('fs')

const FTP_USER = 'rvphkglghosting'
const FTP_PASS = 'U#g$7Kn$PD9Fa45_rW%4'
const FTP_HOST = '103.75.187.23'
const REMOTE_ROOT = '/public_html/luckydraw_live'
const LOCAL_STANDALONE = path.join(__dirname, '.next', 'standalone')

function getAllFiles(dir, base = dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    // SKIP node_modules to save time and avoid depth issues
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules') continue;
      files.push(...getAllFiles(full, base))
    } else {
      files.push({ local: full, relative: path.relative(base, full).replace(/\\/g, '/') })
    }
  }
  return files
}

const files = getAllFiles(LOCAL_STANDALONE)
console.log(`=== UPDATING ${files.length} APP FILES via FTP (Excluding node_modules) ===`)

let success = 0
let failed = 0

for (const { local, relative } of files) {
  const remotePath = `${REMOTE_ROOT}/${relative}`
  
  // Build curl FTP command with directory creation
  const curlCmd = `curl -s --ftp-create-dirs -T "${local}" "ftp://${FTP_HOST}${remotePath}" --user "${FTP_USER}:${FTP_PASS}"`
  
  try {
    execSync(curlCmd, { stdio: 'pipe' })
    console.log(`  ✅ ${relative}`)
    success++
  } catch (e) {
    console.error(`  ❌ FAILED: ${relative}`)
    failed++
  }
}

console.log(`\n=== UPDATE COMPLETE: ${success} uploaded, ${failed} failed ===`)
