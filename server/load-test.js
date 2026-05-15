import autocannon from "autocannon";

const token = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5ZjZmODU4NzE5NzBiOTE0NzYxYzJlNiIsImlhdCI6MTc3Nzk3OTA4MiwiZXhwIjoxNzc3OTc5OTgyfQ.rNjmqVBCnN5L9h0ikQ-zgzhrb4g51fStLF9bsLhvVR8`
function run() {
    const instance = autocannon({
        url: 'http://localhost:4999/api/stock/aurx',
        method: 'GET',
        connections: 10,   // concurrent users
        duration: 30,       // seconds
        pipelining: 4,
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    autocannon.track(instance, {
        renderProgressBar: true,
        renderResultsTable: true
    });

    instance.on('done', () => {
        console.log('Load test completed');
    });
}

run();