
const { Client } = require('ssh2');

const SSH_CONFIG = {
  host: '103.75.187.23',
  port: 65333,
  username: 'rvphkglghosting',
  password: 'U#g$7Kn$PD9Fa45_rW%4',
  readyTimeout: 60000 // Increase to 60s
};

const conn = new Client();
conn.on('ready', () => {
  console.log('SSH connected');
  // Just try to run npm install in the right directory
  // We need to find the nodevenv first. Let's try to list it.
  conn.exec('ls -d nodevenv/public_html/luckydraw/*', (err, stream) => {
    if (err) throw err;
    stream.on('close', (code) => {
      conn.end();
    })
    .on('data', (data) => process.stdout.write('NODE_VENV: ' + data))
    .stderr.on('data', (data) => process.stderr.write('STDERR: ' + data));
  });
}).on('error', (err) => {
  console.error('SSH Error:', err);
}).connect(SSH_CONFIG);
