const { execSync } = require('child_process')
const path = require('path')
const fs = require('fs')

const FTP_USER = 'rvphkglghosting'
const FTP_PASS = 'U#g$7Kn$PD9Fa45_rW%4'
const FTP_HOST = '103.75.187.23'
const REMOTE_BASE = '/public_html/luckydraw_live/.next/static/chunks'

const LOCAL_CHUNKS = path.join(__dirname, '.next', 'static', 'chunks')

// Get all files (including subfolders like app/)
function getAllFiles(dir, base = dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...getAllFiles(full, base))
    } else {
      files.push({ local: full, relative: path.relative(base, full).replace(/\\/g, '/') })
    }
  }
  return files
}

const files = getAllFiles(LOCAL_CHUNKS)
console.log(`=== UPLOADING ${files.length} STATIC JS/CSS CHUNKS via FTP ===`)

let success = 0
let failed = 0

for (const { local, relative } of files) {
  const remoteDir = relative.includes('/') 
    ? `${REMOTE_BASE}/${relative.substring(0, relative.lastIndexOf('/'))}` 
    : REMOTE_BASE
  const remotePath = `${REMOTE_BASE}/${relative}`
  
  // Build curl FTP command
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

// Also upload the buildManifest files in the build ID folder
const staticRoot = path.join(__dirname, '.next', 'static')
const buildIdFolders = fs.readdirSync(staticRoot, { withFileTypes: true })
  .filter(e => e.isDirectory() && !['chunks', 'css', 'media'].includes(e.name))

for (const folder of buildIdFolders) {
  const folderPath = path.join(staticRoot, folder.name)
  const folderFiles = fs.readdirSync(folderPath)
  for (const file of folderFiles) {
    const local = path.join(folderPath, file)
    const remotePath = `/public_html/luckydraw_live/.next/static/${folder.name}/${file}`
    const curlCmd = `curl -s --ftp-create-dirs -T "${local}" "ftp://${FTP_HOST}${remotePath}" --user "${FTP_USER}:${FTP_PASS}"`
    try {
      execSync(curlCmd, { stdio: 'pipe' })
      console.log(`  ✅ ${folder.name}/${file}`)
      success++
    } catch (e) {
      console.error(`  ❌ FAILED: ${folder.name}/${file}`)
      failed++
    }
  }
}

// Upload CSS files too
const cssDir = path.join(staticRoot, 'css')
if (fs.existsSync(cssDir)) {
  for (const file of fs.readdirSync(cssDir)) {
    const local = path.join(cssDir, file)
    const remotePath = `/public_html/luckydraw_live/.next/static/css/${file}`
    const curlCmd = `curl -s --ftp-create-dirs -T "${local}" "ftp://${FTP_HOST}${remotePath}" --user "${FTP_USER}:${FTP_PASS}"`
    try {
      execSync(curlCmd, { stdio: 'pipe' })
      console.log(`  ✅ css/${file}`)
      success++
    } catch (e) {
      console.error(`  ❌ FAILED: css/${file}`)
      failed++
    }
  }
}

console.log(`\n=== DONE: ${success} uploaded, ${failed} failed ===`)
