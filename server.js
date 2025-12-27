const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const connectDB = require('./config/database');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Party Adda API Docs'
}));

// Routes
app.use('/api/superadmin/auth', require('./routes/superAdminAuthRoutes'));
app.use('/api/superadmin/vendors', require('./routes/superAdminVendorRoutes'));
app.use('/api/superadmin/leads', require('./routes/superAdminLeadRoutes'));
app.use('/api/superadmin/pricing', require('./routes/superAdminPricingRoutes'));

app.use('/api/vendor/auth', require('./routes/vendorAuthRoutes'));
app.use('/api/vendor/services', require('./routes/vendorServiceRoutes'));
app.use('/api/vendor/pricing', require('./routes/vendorPricingRoutes'));

app.use('/api/leads', require('./routes/leadRoutes'));
app.use('/api/vendor/leads', require('./routes/vendorLeadRoutes'));
app.use('/api/vendor/bookings', require('./routes/vendorBookingRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));

// Welcome route
let runningPort = process.env.PORT || 5000;

app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Welcome to Party Adda API',
        version: '1.0.0',
        documentation: `http://localhost:${runningPort}/api-docs`,
        endpoints: {
            superAdmin: {
                auth: '/api/superadmin/auth',
                vendors: '/api/superadmin/vendors',
                leads: '/api/superadmin/leads',
                pricing: '/api/superadmin/pricing'
            },
            vendor: {
                auth: '/api/vendor/auth',
                services: '/api/vendor/services',
                pricing: '/api/vendor/pricing',
                leads: '/api/vendor/leads',
                bookings: '/api/vendor/bookings'
            },
            public: {
                leads: '/api/leads',
                bookings: '/api/bookings'
            },
            chat: {
                base: '/api/chat'
            }
        }
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error'
    });
});

const PORT = Number(process.env.PORT) || 5000;
const isDev = process.env.npm_lifecycle_event === 'dev';

const startServer = (port, attempt = 0) => {
    const server = app.listen(port, () => {
        runningPort = port;
        console.log(`\n🚀 Server is running on port ${port}`);
        console.log(`📝 Environment: ${process.env.NODE_ENV}`);
        console.log(`🌐 API URL: http://localhost:${port}`);
        console.log(`📚 API Documentation: http://localhost:${port}/api-docs`);
        console.log(`\n✅ Server started successfully!\n`);
    });

    server.on('error', (err) => {
        if (err && err.code === 'EADDRINUSE') {
            if (isDev && attempt < 10) {
                const nextPort = port + 1;
                console.error(`\n❌ Port ${port} is already in use. Trying ${nextPort}...\n`);
                setTimeout(() => startServer(nextPort, attempt + 1), 250);
                return;
            }
            console.error(`\n❌ Port ${port} is already in use.`);
            console.error('Close the other server process or change PORT in your .env file.\n');
            process.exit(1);
        }
        throw err;
    });
};

startServer(PORT);
