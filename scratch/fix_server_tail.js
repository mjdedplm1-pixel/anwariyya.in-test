const fs = require('fs');

let code = fs.readFileSync('server.js', 'utf8');

// Replace startup block from "if (require.main === module)" to the end
const marker = "if (require.main === module)";
const idx = code.lastIndexOf(marker);
if (idx !== -1) {
  const cleanTail = `if (require.main === module) {
  const isPrimary = cluster.isPrimary !== undefined ? cluster.isPrimary : cluster.isMaster;
  const numCPUs = process.env.WORKERS 
    ? parseInt(process.env.WORKERS, 10) 
    : (typeof os.availableParallelism === 'function' ? os.availableParallelism() : os.cpus().length);

  const enableCluster = process.env.CLUSTER !== 'false' && numCPUs > 1;

  if (enableCluster && isPrimary) {
    const PORT = process.env.PORT || 3000;
    console.log("\\n================================================================");
    console.log("ANWARIYYA ARABIC COLLEGE - HARDENED PRODUCTION SERVER");
    console.log("Security Hardening Activated: Helmet, Rate Limiter, CORS Restricted");
    console.log("Access Control: Sensitive files blocked, JWT Sessions, AES-256-GCM");
    console.log("Active Worker Counters: " + numCPUs + " Parallel Counters");
    console.log("URL: http://localhost:" + PORT);
    console.log("================================================================\\n");

    for (let i = 0; i < numCPUs; i++) {
      cluster.fork();
    }

    cluster.on('message', (worker, message) => {
      if (message && message.type === 'DB_UPDATED') {
        for (const id in cluster.workers) {
          const w = cluster.workers[id];
          if (w && w.id !== worker.id) {
            w.send({ type: 'RELOAD_DB' });
          }
        }
      }
    });

    cluster.on('exit', (worker, code, signal) => {
      console.warn("Worker stopped. Spawning replacement counter...");
      cluster.fork();
    });
  } else {
    const PORT = process.env.PORT || 3000;

    if (process.on) {
      process.on('message', (msg) => {
        if (msg && msg.type === 'RELOAD_DB') {
          reloadDbFromDisk();
        }
      });
    }

    const server = app.listen(PORT, () => {
      const counterLabel = cluster.worker ? "[Counter #" + cluster.worker.id + " PID " + process.pid + "]" : "[Single Server PID " + process.pid + "]";
      console.log(counterLabel + " Secure & Online on port " + PORT);
    });

    server.keepAliveTimeout = 65000;
    server.headersTimeout = 66000;
  }
}
`;
  code = code.substring(0, idx) + cleanTail;
  fs.writeFileSync('server.js', code, 'utf8');
  console.log("Tail cleaned successfully.");
}
