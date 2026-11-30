const http = require('http');
const { spawn } = require('child_process');

function postJson(port, path, data) {
    return new Promise((resolve, reject) => {
        const bodyStr = JSON.stringify(data);
        const req = http.request({
            hostname: '127.0.0.1',
            port: port,
            path: path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(bodyStr)
            }
        }, (res) => {
            let resBody = '';
            res.on('data', chunk => resBody += chunk);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, body: JSON.parse(resBody) });
                } catch (e) {
                    resolve({ status: res.statusCode, body: resBody });
                }
            });
        });
        req.on('error', reject);
        req.write(bodyStr);
        req.end();
    });
}

async function main() {
    const port = 3998;
    const proc = spawn('node', ['server.js'], {
        env: { ...process.env, PORT: String(port), CLUSTER: 'false' },
        stdio: ['ignore', 'pipe', 'pipe']
    });

    await new Promise(r => setTimeout(r, 1200));

    console.log("--- TEST 1: username '20260026' with password 'admin123' ---");
    const res1 = await postJson(port, '/api/admin/login', {
        username: '20260026',
        password: 'admin123',
        authMode: 'password'
    });
    console.log("Result 1:", res1.body);
    if (!res1.body.success) throw new Error("Test 1 failed");

    console.log("\n--- TEST 2: username '' with password 'admin123' ---");
    const res2 = await postJson(port, '/api/admin/login', {
        username: '',
        password: 'admin123',
        authMode: 'password'
    });
    console.log("Result 2:", res2.body);
    if (!res2.body.success) throw new Error("Test 2 failed");

    console.log("\n--- TEST 3: username 'principal' with password 'admin123' ---");
    const res3 = await postJson(port, '/api/admin/login', {
        username: 'principal',
        password: 'admin123',
        authMode: 'password'
    });
    console.log("Result 3:", res3.body);
    if (!res3.body.success) throw new Error("Test 3 failed");

    console.log("\n--- TEST 4: wrong password ---");
    const res4 = await postJson(port, '/api/admin/login', {
        username: '20260026',
        password: 'wrong_password_999',
        authMode: 'password'
    });
    console.log("Result 4:", res4.body);
    if (res4.body.success !== false) throw new Error("Test 4 should have failed");

    console.log("\nALL LOGIN TESTS PASSED 100%!");
    proc.kill();
    process.exit(0);
}

main().catch(e => {
    console.error(e);
    process.exit(1);
});
