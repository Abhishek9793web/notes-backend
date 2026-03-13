const http = require("http");

const request = (path, data) => {
    return new Promise((resolve) => {
        const body = JSON.stringify(data);
        const req = http.request({
            hostname: "localhost",
            port: 5000,
            path: path,
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Content-Length": Buffer.byteLength(body)
            }
        }, (res) => {
            let resp = "";
            res.on("data", (chunk) => resp += chunk);
            res.on("end", () => resolve({ status: res.statusCode, body: resp }));
        });
        req.on("error", (e) => resolve({ status: 500, body: e.message }));
        req.write(body);
        req.end();
    });
};

const run = async () => {
    const email = `final_test_${Math.floor(Math.random() * 1000)}@test.com`;
    console.log(`Testing with ${email}`);

    const r1 = await request("/api/auth/register", {
        name: "Final Test",
        email: email,
        password: "password123",
        role: "admin"
    });
    console.log("Register:", r1.status, r1.body);

    const r2 = await request("/api/auth/login", {
        email: email,
        password: "password123"
    });
    console.log("Login:", r2.status, r2.body);
};

run();
