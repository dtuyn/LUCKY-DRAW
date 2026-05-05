const { execSync } = require('child_process');
const fs = require('fs');

const FTP_USER = 'rvphkglghosting';
const FTP_PASS = 'U#g$7Kn$PD9Fa45_rW%4';
const FTP_HOST = '103.75.187.23';

fs.writeFileSync('restart.txt', 'restart at ' + new Date().toISOString());

const remotePath = '/public_html/luckydraw_live/tmp/restart.txt';
const curlCmd = `curl -s --ftp-create-dirs -T restart.txt "ftp://${FTP_HOST}${remotePath}" --user "${FTP_USER}:${FTP_PASS}"`;

try {
  execSync(curlCmd, { stdio: 'pipe' });
  console.log('✅ Restart triggered successfully!');
} catch (e) {
  console.error('❌ Failed to trigger restart', e.message);
} finally {
  fs.unlinkSync('restart.txt');
}
