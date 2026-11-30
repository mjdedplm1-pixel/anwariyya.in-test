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

async function run() {
    // Start server on a test port
    process.env.PORT = '3991';
    require('../server.js');

    // Wait for server to bind
    await new Promise(r => setTimeout(r, 1000));
    console.log("Server started on port 3991.");

    // 1. Fetch recovery questions (Public)
    const recQuestions = await getJson(3991, '/api/admin/recovery-questions');
    console.log("1. /api/admin/recovery-questions:", recQuestions.body);
    if (!recQuestions.body.questions || recQuestions.body.questions.length !== 2) {
        throw new Error("Failed to get 2 recovery questions");
    }

    // 2. Verify with wrong answer
    const wrongVerify = await postJson(3991, '/api/admin/recovery-verify', {
        answer1: 'wrong_answer',
        answer2: '2026'
    });
    console.log("2. /api/admin/recovery-verify (Wrong answer):", wrongVerify.body);
    if (wrongVerify.body.success !== false) throw new Error("Wrong answer should fail");

    // 3. Verify with default correct answer ("anwariyya", "2026")
    const correctVerify = await postJson(3991, '/api/admin/recovery-verify', {
        answer1: ' Anwariyya ', // test trimming & case insensitivity
        answer2: '2026'
    });
    console.log("3. /api/admin/recovery-verify (Correct answer):", correctVerify.body);
    if (!correctVerify.body.success || !correctVerify.body.token) throw new Error("Correct answer should succeed and return token");

    const token = correctVerify.body.token;
    const authHeaders = { 'Authorization': `Bearer ${token}` };

    // 4. Test authenticated security questions endpoint (Dashboard only)
    const secQ = await getJson(3991, '/api/admin/security-questions', authHeaders);
    console.log("4. /api/admin/security-questions (Auth):", secQ.body);
    if (!secQ.body.success) throw new Error("Fetching security questions as admin failed");

    // 5. Test saving new custom security questions
    const saveSecQ = await postJson(3991, '/api/admin/security-questions', {
        question1: 'What is your favorite book or kithab?',
        answer1: 'Fathul Mueen',
        question2: 'What is your favorite food?',
        answer2: 'Biriyani'
    }, authHeaders);
    console.log("5. /api/admin/security-questions (Save):", saveSecQ.body);
    if (!saveSecQ.body.success) throw new Error("Saving security questions failed");

    // 6. Verify with new questions
    const verifyNew = await postJson(3991, '/api/admin/recovery-verify', {
        answer1: 'fathul mueen',
        answer2: 'biriyani'
    });
    console.log("6. /api/admin/recovery-verify (New answers):", verifyNew.body);
    if (!verifyNew.body.success) throw new Error("New answers verification failed");

    console.log("\nALL RECOVERY & SECURITY QUESTION TESTS PASSED PERFECTLY!");
    process.exit(0);
}

run().catch(err => {
    console.error("Test failed:", err);
    process.exit(1);
});
