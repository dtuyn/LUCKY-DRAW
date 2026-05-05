const http = require('http');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

const port = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  
  if (req.url === '/unzip') {
    res.write('Starting extraction...\n');
    
    exec('unzip -o luckydraw.zip', (error, stdout, stderr) => {
      if (error) {
        res.end(`❌ Error: ${error.message}`);
        return;
      }
      if (stderr) {
        res.write(`⚠️ Stderr: ${stderr}\n`);
      }
      res.write(`✅ Stdout: ${stdout}\n`);
      
      // Cleanup
      exec('chmod -R 755 .next public node_modules && rm unzip.php', (err2) => {
          res.end('\n🎉 ALL DONE! Please restore the original server.js now.');
      });
    });
  } else {
    res.end('Server is UP. Visit /unzip to start extraction.');
  }
});

server.listen(port, () => {
  console.log(`Unzip utility listening on port ${port}`);
});
