const http = require("http");

const request = (path, method, data) => {
    return new Promise((resolve) => {
        const bodyStr = JSON.stringify(data);
        const options = {
            hostname: "localhost",
            port: 5000,
            path: path,
            method: method,
            headers: {
                "Content-Type": "application/json",
                "Content-Length": Buffer.byteLength(bodyStr)
            }
        };

        const req = http.request(options, (res) => {
            let body = "";
            res.on("data", (chunk) => body += chunk);
            res.on("end", () => {
                try {
                    resolve({ status: res.statusCode, data: JSON.parse(body) });
                } catch (e) {
                    resolve({ status: res.statusCode, data: body });
                }
            });
        });

        req.on("error", (e) => resolve({ status: 500, error: e.message }));
        req.write(bodyStr);
        req.end();
    });
};

const runTests = async () => {
    const email = `test_${Date.now()}@test.com`;

    console.log("--- TEST 1: Registration ---");
    const reg = await request("/api/auth/register", "POST", {
        name: "Test User",
        email: email,
        password: "password123",
        role: "student"
    });
    console.log("Status:", reg.status);
    console.log("Data:", JSON.stringify(reg.data, null, 2));

    if (reg.status === 200) {
        console.log("\nWaiting 2 seconds for DB consistency...");
        await new Promise(r => setTimeout(r, 2000));

        console.log("--- TEST 2: Login ---");
        const login = await request("/api/auth/login", "POST", {
            email: email,
            password: "password123"
        });
        console.log("Status:", login.status);
        console.log("Data:", JSON.stringify(login.data, null, 2));
    }
};

runTests();
