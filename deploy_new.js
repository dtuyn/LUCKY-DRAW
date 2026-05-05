
const { execSync } = require('child_process');
const { Client } = require('ssh2');
const fs = require('fs');
const path = require('path');

const SSH_CONFIG = {
  host: '103.75.187.23',
  port: 65333,
  username: 'rvphkglghosting',
  password: 'U#g$7Kn$PD9Fa45_rW%4'
};

const FTP_USER = 'rvphkglghosting';
const FTP_PASS = 'U#g$7Kn$PD9Fa45_rW%4';
const FTP_HOST = '103.75.187.23';

// Folder path relative to home
const REMOTE_DIR = 'public_html/luckydraw_live';
const REMOTE_ZIP = 'luckydraw.zip';

console.log('=== LUCKY DRAW DEPLOY SCRIPT (NEW FOLDER) ===');
console.log('Step 1: Uploading zip via FTP to ' + REMOTE_DIR + '...');

// Upload via curl FTP
try {
  // Using --ftp-create-dirs to make sure public_html/luckydraw_live exists
  execSync(
    `curl -T "luckydraw2.zip" "ftp://${FTP_HOST}/${REMOTE_DIR}/${REMOTE_ZIP}" --user "${FTP_USER}:${FTP_PASS}" --ftp-create-dirs`,
    { stdio: 'inherit', timeout: 300000 }
  );
  console.log('✅ FTP Upload complete!');
} catch (e) {
  console.error('❌ FTP Upload failed:', e.message);
  process.exit(1);
}

console.log('Step 2: Extracting via SSH...');

const conn = new Client();
conn.on('ready', () => {
  console.log('SSH connected');
  const commands = [
    `cd ${REMOTE_DIR}`,
    `unzip -o ${REMOTE_ZIP}`,
    `rm ${REMOTE_ZIP}`,
    `chmod -R 755 .next public`,
    `mkdir -p tmp`,
    `touch tmp/restart.txt`,
    `echo "Extraction and restart trigger done in ${REMOTE_DIR}"`
  ].join(' && ');

  conn.exec(commands, (err, stream) => {
    if (err) throw err;
    stream.on('close', (code) => {
      if (code === 0) {
        console.log('✅ Deploy complete! App extracted to ' + REMOTE_DIR);
        console.log('\nIMPORTANT NEXT STEP:');
        console.log('Bạn cần vào cPanel > Setup Node.js App và tạo app mới với:');
        console.log('- Application root: ' + REMOTE_DIR);
        console.log('- Application URL: luckydraw_live (tùy ý)');
        console.log('- Application startup file: server.js');
      } else {
        console.error('❌ SSH command failed with code:', code);
      }
      conn.end();
    })
    .on('data', (data) => process.stdout.write('STDOUT: ' + data))
    .stderr.on('data', (data) => process.stderr.write('STDERR: ' + data));
  });
}).on('error', (err) => {
  console.error('SSH Connection Error:', err);
}).connect(SSH_CONFIG);
