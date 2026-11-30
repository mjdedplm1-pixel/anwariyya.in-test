const { spawn } = require('child_process');
const http = require('http');

function postJson(port, path, data, headers = {}) {
    return new Promise((resolve, reject) => {
        const bodyStr = JSON.stringify(data);
        const req = http.request({
            hostname: '127.0.0.1',
            port: port,
            path: path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(bodyStr),
                ...headers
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

function getJson(port, path, headers = {}) {
    return new Promise((resolve, reject) => {
        const req = http.request({
            hostname: '127.0.0.1',
            port: port,
            path: path,
            method: 'GET',
            headers: headers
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
        req.end();
    });
}

async function main() {
    const port = 3995;
    const serverProc = spawn('node', ['server.js'], {
        env: { ...process.env, PORT: String(port), CLUSTER: 'false' },
        stdio: ['ignore', 'pipe', 'pipe']
    });

    serverProc.stdout.on('data', d => process.stdout.write(`[SERVER] ${d}`));
    serverProc.stderr.on('data', d => process.stderr.write(`[SERVER ERR] ${d}`));

    // Wait for server to be ready
    let online = false;
    for (let i = 0; i < 20; i++) {
        await new Promise(r => setTimeout(r, 250));
        try {
            const check = await getJson(port, '/api/admin/recovery-questions');
            if (check.status === 200) {
                online = true;
                break;
            }
        } catch (e) {}
    }

    if (!online) {
        serverProc.kill();
        console.error("Server failed to come online on port", port);
        process.exit(1);
    }

    console.log("\n--- SERVER ONLINE, RUNNING TESTS ---");

    // Test 1: Fetch recovery questions (Public, login screen)
    const qRes = await getJson(port, '/api/admin/recovery-questions');
    console.log("1. Recovery questions:", qRes.body);
    if (!qRes.body.questions || qRes.body.questions.length < 2) {
        throw new Error("Failed to get questions");
    }

    // Test 2: Try verifying with wrong answers
    const wrongRes = await postJson(port, '/api/admin/recovery-verify', {
        answer1: 'wrong_ans',
        answer2: '2026'
    });
    console.log("2. Wrong answer verification:", wrongRes.body);
    if (wrongRes.body.success !== false) throw new Error("Wrong answer should have failed");

    // Test 3: Verify with correct default answers ("anwariyya", "2026")
    const correctRes = await postJson(port, '/api/admin/recovery-verify', {
        answer1: ' Anwariyya ', // test case-insensitivity & trimming
        answer2: '2026'
    });
    console.log("3. Correct answer verification:", correctRes.body);
    if (!correctRes.body.success || !correctRes.body.token) throw new Error("Correct answer should succeed and return token");

    const token = correctRes.body.token;
    const authHeaders = { 'Authorization': `Bearer ${token}` };

    // Test 4: Dashboard security questions endpoint (Authenticated only)
    const getSecRes = await getJson(port, '/api/admin/security-questions', authHeaders);
    console.log("4. Authenticated security questions (Dashboard):", getSecRes.body);
    if (!getSecRes.body.success) throw new Error("Failed to get security questions as admin");

    // Test 5: Save new security questions and answers (Dashboard only)
    const saveSecRes = await postJson(port, '/api/admin/security-questions', {
        question1: 'What is your favorite book or kithab?',
        answer1: 'fathul mueen',
        question2: 'What is your favorite food?',
        answer2: 'biriyani'
    }, authHeaders);
    console.log("5. Save new questions & answers:", saveSecRes.body);
    if (!saveSecRes.body.success) throw new Error("Failed to save security questions");

    // Test 6: Verify login unlock with the newly set answers
    const verifyNewRes = await postJson(port, '/api/admin/recovery-verify', {
        answer1: ' Fathul Mueen ',
        answer2: 'BIRIYANI'
    });
    console.log("6. Verification with new custom answers:", verifyNewRes.body);
    if (!verifyNewRes.body.success || !verifyNewRes.body.token) throw new Error("New answers verification should succeed");

    // Reset back to defaults for clean state
    await postJson(port, '/api/admin/security-questions', {
        question1: 'What was the name of your first school?',
        answer1: 'anwariyya',
        question2: 'In which year did you join Anwariyya?',
        answer2: '2026'
    }, authHeaders);

    console.log("\nALL VERIFICATIONS PASSED 100% SUCCESFULLY!");
    serverProc.kill();
    process.exit(0);
}

main().catch(err => {
    console.error("Test failed:", err);
    process.exit(1);
});
