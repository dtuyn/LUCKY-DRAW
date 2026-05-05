
const { Client } = require('ssh2');

const SSH_CONFIG = {
  host: '103.75.187.23',
  port: 65333,
  username: 'rvphkglghosting',
  password: 'U#g$7Kn$PD9Fa45_rW%4'
};

const conn = new Client();
conn.on('ready', () => {
  console.log('SSH connected');
  // List files and check for logs
  conn.exec('ls -la public_html/luckydraw', (err, stream) => {
    if (err) throw err;
    stream.on('close', (code) => {
      // Find node version
      conn.exec('ls -R nodevenv', (err2, stream2) => {
         if (err2) throw err2;
         stream2.on('close', () => conn.end())
                .on('data', (data) => process.stdout.write(data))
                .stderr.on('data', (data) => process.stderr.write(data));
      });
    })
    .on('data', (data) => process.stdout.write('FILES: ' + data))
    .stderr.on('data', (data) => process.stderr.write('STDERR: ' + data));
  });
}).on('error', (err) => {
  console.error('SSH Error:', err);
}).connect(SSH_CONFIG);
