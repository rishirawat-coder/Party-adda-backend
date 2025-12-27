const BASE_URL = 'http://localhost:5000';

const colors = {
    reset: "\x1b[0m",
    green: "\x1b[32m",
    red: "\x1b[31m",
    yellow: "\x1b[33m",
    cyan: "\x1b[36m"
};

async function testEndpoint(name, method, endpoint, body = null, token = null) {
    console.log(`${colors.cyan}Testing ${name}...${colors.reset}`);
    try {
        const headers = {
            'Content-Type': 'application/json'
        };
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const options = {
            method,
            headers,
        };
        if (body) options.body = JSON.stringify(body);

        const response = await fetch(`${BASE_URL}${endpoint}`, options);
        const data = await response.json();

        if (response.ok) {
            console.log(`${colors.green}✔ Success: ${name}${colors.reset}`);
            // console.log('Response:', data);
            return { success: true, data };
        } else {
            console.log(`${colors.red}✘ Failed: ${name}${colors.reset}`);
            console.log(`Status: ${response.status}`);
            console.log('Error:', data);
            return { success: false, error: data };
        }
    } catch (error) {
        console.log(`${colors.red}✘ Network/Server Error: ${name}${colors.reset}`);
        console.log(error.message);
        return { success: false, error };
    }
}

async function runTests() {
    console.log(`${colors.yellow}Starting API Tests...${colors.reset}\n`);

    // 1. Health Check
    await testEndpoint('Server Health Check', 'GET', '/');

    // 2. Super Admin Flow
    console.log(`\n${colors.yellow}--- Super Admin Flow ---${colors.reset}`);

    // Login
    const loginRes = await testEndpoint('Super Admin Login', 'POST', '/api/superadmin/auth/login', {
        email: 'admin@partyadda.com',
        password: 'admin123'
    });

    let adminToken = null;
    if (loginRes.success) {
        adminToken = loginRes.data.token;

        // Protected Admin Routes
        await testEndpoint('Get Admin Profile', 'GET', '/api/superadmin/auth/profile', null, adminToken);
        await testEndpoint('Get All Vendors', 'GET', '/api/superadmin/vendors', null, adminToken);
        await testEndpoint('Get All Leads', 'GET', '/api/superadmin/leads', null, adminToken);
        await testEndpoint('Get All Pricing', 'GET', '/api/superadmin/pricing', null, adminToken);
    } else {
        console.log(`${colors.red}Skipping Admin Protected routes due to login failure.${colors.reset}`);
    }

    // 3. Vendor Flow
    console.log(`\n${colors.yellow}--- Vendor Flow ---${colors.reset}`);

    // Use a unique email
    const uniqueId = Date.now();
    const vendorEmail = `vendor${uniqueId}@test.com`;
    const vendorData = {
        businessName: `Test Vendor ${uniqueId}`,
        ownerName: "Test Owner",
        email: vendorEmail,
        password: "password123",
        phone: "9876543210",
        businessType: "decoration",
        termsAccepted: true
    };

    // Signup
    const signupRes = await testEndpoint('Vendor Signup', 'POST', '/api/vendor/auth/signup', vendorData);

    let vendorToken = null;
    if (signupRes.success) {
        vendorToken = signupRes.data.token;

        // Protected Vendor Routes
        await testEndpoint('Get Vendor Profile', 'GET', '/api/vendor/auth/profile', null, vendorToken);
        await testEndpoint('Get Vendor Services', 'GET', '/api/vendor/services', null, vendorToken);
        await testEndpoint('Get Vendor Pricing', 'GET', '/api/vendor/pricing', null, vendorToken);

        // Login Check (using the newly created account)
        await testEndpoint('Vendor Login', 'POST', '/api/vendor/auth/login', {
            email: vendorEmail,
            password: "password123"
        });

    } else {
        console.log(`${colors.red}Skipping Vendor Protected routes due to signup failure.${colors.reset}`);
    }

    // 4. Public/Other Routes
    console.log(`\n${colors.yellow}--- Public/Common Routes ---${colors.reset}`);
    // These might fail if no data exists, but the request should complete
    await testEndpoint('Get Public Leads (Requires vendor token actually)', 'GET', '/api/leads', null, vendorToken); // Assuming this is public or vendor? Route file suggests public prefix? Wait server.js says '/api/leads' require './routes/leadRoutes'.

    console.log(`\n${colors.yellow}Tests Completed.${colors.reset}`);
}

runTests();
