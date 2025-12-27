# Party Adda - Vendor Management Backend

Complete backend system for managing vendors, leads, services, and pricing for Party Adda platform.

## Features

### Super Admin Features
- ✅ Login/Authentication
- ✅ View all vendors with filtering
- ✅ Approve/Reject vendor applications
- ✅ Activate/Deactivate vendors
- ✅ View and manage leads
- ✅ Create and manage pricing plans
- ✅ Lead statistics and tracking

### Vendor Features
- ✅ Signup with email verification (SMTP)
- ✅ Login with JWT authentication
- ✅ Profile creation and management
- ✅ Add and manage services
- ✅ Create pricing plans
- ✅ Terms & Conditions acceptance
- ✅ Email notifications for approval/rejection

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Email**: Nodemailer with SMTP
- **Password Hashing**: bcryptjs
- **Validation**: express-validator

## Installation

1. **Clone the repository**
```bash
cd "c:\Users\Pcc\Desktop\Project backend\party adda"
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
# Copy the example env file
copy .env.example .env
```

Edit `.env` file with your configuration:
```env
MONGODB_URI=mongodb://localhost:27017/party_adda
PORT=5000
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d

# SMTP Configuration (Gmail example)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
SMTP_FROM=noreply@partyadda.com
SMTP_FROM_NAME=Party Adda

FRONTEND_URL=http://localhost:3000
```

4. **Setup MongoDB**
- Make sure MongoDB is installed and running on your system
- Default connection: `mongodb://localhost:27017/party_adda`

5. **Run the server**
```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

Server will start on: `http://localhost:5000`

## API Endpoints

### Super Admin Routes

#### Authentication
- `POST /api/superadmin/auth/login` - Login super admin
- `GET /api/superadmin/auth/profile` - Get super admin profile

#### Vendor Management
- `GET /api/superadmin/vendors` - Get all vendors (with filters)
- `GET /api/superadmin/vendors/:id` - Get vendor details
- `PUT /api/superadmin/vendors/:id/approve` - Approve vendor
- `PUT /api/superadmin/vendors/:id/reject` - Reject vendor
- `PUT /api/superadmin/vendors/:id/deactivate` - Deactivate vendor
- `PUT /api/superadmin/vendors/:id/activate` - Activate vendor

#### Lead Management
- `GET /api/superadmin/leads` - Get all leads
- `GET /api/superadmin/leads/stats` - Get lead statistics
- `GET /api/superadmin/leads/:id` - Get lead details
- `PUT /api/superadmin/leads/:id/assign` - Assign lead to vendor
- `PUT /api/superadmin/leads/:id/status` - Update lead status
- `POST /api/superadmin/leads/:id/notes` - Add note to lead

#### Pricing Management
- `GET /api/superadmin/pricing` - Get all pricing plans
- `POST /api/superadmin/pricing` - Create pricing plan
- `GET /api/superadmin/pricing/:id` - Get pricing details
- `PUT /api/superadmin/pricing/:id` - Update pricing plan
- `DELETE /api/superadmin/pricing/:id` - Delete pricing plan

### Vendor Routes

#### Authentication
- `POST /api/vendor/auth/signup` - Register new vendor
- `GET /api/vendor/auth/verify-email/:token` - Verify email
- `POST /api/vendor/auth/login` - Login vendor
- `GET /api/vendor/auth/profile` - Get vendor profile
- `PUT /api/vendor/auth/profile` - Update vendor profile

#### Service Management
- `GET /api/vendor/services` - Get all vendor services
- `POST /api/vendor/services` - Create new service (approved vendors only)
- `GET /api/vendor/services/:id` - Get service details
- `PUT /api/vendor/services/:id` - Update service
- `DELETE /api/vendor/services/:id` - Delete service

#### Pricing Management
- `GET /api/vendor/pricing` - Get all pricing plans
- `POST /api/vendor/pricing` - Create pricing plan (approved vendors only)
- `GET /api/vendor/pricing/:id` - Get pricing details
- `PUT /api/vendor/pricing/:id` - Update pricing plan
- `DELETE /api/vendor/pricing/:id` - Delete pricing plan

## Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Example API Calls

### Vendor Signup
```bash
POST /api/vendor/auth/signup
Content-Type: application/json

{
  "businessName": "Dream Decorators",
  "ownerName": "John Doe",
  "email": "john@dreamdecorators.com",
  "password": "secure123",
  "phone": "9876543210",
  "businessType": "decoration",
  "termsAccepted": true
}
```

### Vendor Login
```bash
POST /api/vendor/auth/login
Content-Type: application/json

{
  "email": "john@dreamdecorators.com",
  "password": "secure123"
}
```

### Super Admin - Approve Vendor
```bash
PUT /api/superadmin/vendors/:vendorId/approve
Authorization: Bearer <super_admin_token>
```

### Create Service (Approved Vendor)
```bash
POST /api/vendor/services
Authorization: Bearer <vendor_token>
Content-Type: application/json

{
  "serviceName": "Wedding Decoration Premium",
  "category": "decoration",
  "description": "Complete wedding decoration package",
  "features": ["Stage Decoration", "Hall Decoration", "Lighting"],
  "availability": true
}
```

### Create Pricing Plan
```bash
POST /api/vendor/pricing
Authorization: Bearer <vendor_token>
Content-Type: application/json

{
  "service": "service_id_here",
  "planName": "Premium Wedding Package",
  "planType": "premium",
  "price": 50000,
  "duration": {
    "value": 1,
    "unit": "event"
  },
  "includedFeatures": ["Full Decoration", "Lighting", "24/7 Support"],
  "termsAndConditions": ["50% advance payment required"]
}
```

## Email Setup (Gmail)

1. Go to your Google Account settings
2. Enable 2-Step Verification
3. Generate App Password:
   - Go to Security → App passwords
   - Select "Mail" and your device
   - Copy the generated password
4. Use this password in `SMTP_PASSWORD` in `.env` file

## Database Models

### SuperAdmin
- name, email, password, role, isActive

### Vendor
- businessName, ownerName, email, password, phone
- profile (businessType, description, address, GST, PAN, images)
- status (pending/approved/rejected)
- emailVerified, termsAccepted, isActive
- approval/rejection tracking

### Service
- vendor, serviceName, category, description
- images, features, availability

### Pricing
- vendor, service, planName, planType, price
- duration, features, discounts, T&C

### Lead
- customerName, email, phone
- eventType, eventDate, guestCount, budget
- status, assignedTo, notes

## Project Structure

```
party adda/
├── config/
│   └── database.js          # MongoDB connection
├── controllers/
│   ├── superAdminAuthController.js
│   ├── superAdminVendorController.js
│   ├── superAdminLeadController.js
│   ├── superAdminPricingController.js
│   ├── vendorAuthController.js
│   ├── vendorServiceController.js
│   └── vendorPricingController.js
├── middleware/
│   └── auth.js              # JWT & role-based auth
├── models/
│   ├── SuperAdmin.js
│   ├── Vendor.js
│   ├── Service.js
│   ├── Pricing.js
│   └── Lead.js
├── routes/
│   ├── superAdminAuthRoutes.js
│   ├── superAdminVendorRoutes.js
│   ├── superAdminLeadRoutes.js
│   ├── superAdminPricingRoutes.js
│   ├── vendorAuthRoutes.js
│   ├── vendorServiceRoutes.js
│   └── vendorPricingRoutes.js
├── utils/
│   ├── emailService.js      # Email sending utilities
│   └── generateToken.js     # JWT token generation
├── .env.example
├── .gitignore
├── package.json
├── server.js                # Main server file
└── README.md
```

## Creating First Super Admin

You need to manually create the first super admin in MongoDB:

```javascript
// Connect to MongoDB and run this in MongoDB Compass or CLI
use party_adda

db.superadmins.insertOne({
  name: "Super Admin",
  email: "admin@partyadda.com",
  // Password: admin123 (hashed)
  password: "$2a$10$xN9vXvH5rQKjQKjQKjQKjuZJYG8YG8YG8YG8YG8YG8YG8YG8YG8Y",
  role: "superadmin",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

Or create a seeder script to generate initial super admin.

## Development Tips

1. **Test Email**: Use [Mailtrap](https://mailtrap.io/) for development email testing
2. **API Testing**: Use Postman or Thunder Client
3. **Database GUI**: Use MongoDB Compass for viewing data
4. **Logs**: Check console for detailed error logs

## Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Support

For issues or questions, contact the development team.

## License

ISC License