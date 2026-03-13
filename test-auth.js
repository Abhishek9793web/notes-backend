const http = require("http");

const test = async () => {
    const registerData = JSON.stringify({
        name: "Test User",
        email: `test_${Date.now()}@example.com`,
        password: "password123",
        role: "student"
    });

    console.log("Testing Registration...");
    const regRes = await request("/api/auth/register", "POST", registerData);
    console.log("Registration Response:", regRes);

    if (regRes && regRes.token) {
        console.log("\nTesting Login...");
        const loginData = JSON.stringify({
            email: JSON.parse(registerData).email,
            password: "password123"
        });
        const loginRes = await request("/api/auth/login", "POST", loginData);
        console.log("Login Response:", loginRes);
    }
};

const request = (path, method, data) => {
    return new Promise((resolve) => {
        const options = {
            hostname: "localhost",
            port: 5000,
            path: path,
            method: method,
            headers: {
                "Content-Type": "application/json",
                "Content-Length": data.length
            }
        };

        const req = http.request(options, (res) => {
            let body = "";
            res.on("data", (chunk) => body += chunk);
            res.on("end", () => {
                try {
                    resolve(JSON.parse(body));
                } catch (e) {
                    resolve(body);
                }
            });
        });

        req.on("error", (e) => {
            console.error(`problem with request: ${e.message}`);
            resolve(null);
        });

        req.write(data);
        req.end();
    });
};

test();
