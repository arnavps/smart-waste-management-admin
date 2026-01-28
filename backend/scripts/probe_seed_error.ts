

async function probe() {
    try {
        console.log("Hitting Seed Endpoint...");
        const res = await fetch('http://localhost:3000/api/demo/seed', {
            method: 'POST'
        });
        const data = await res.json();
        if (!res.ok) {
            console.log("Status:", res.status);
            console.log("Error Data:", JSON.stringify(data, null, 2));
        } else {
            console.log("Success:", data);
        }
    } catch (error: any) {
        console.log("Network/Script Error:", error);
    }
}

probe();
