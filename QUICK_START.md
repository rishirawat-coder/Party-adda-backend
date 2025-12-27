# 🚀 Party Adda Backend - Quick Start Guide

Ye guide aapko 5 minutes mein backend setup karne mein madad karega!

## 📋 Prerequisites

Ye sab install hone chahiye:
- ✅ Node.js (v14 ya usse upar)
- ✅ MongoDB (local ya MongoDB Atlas)
- ✅ Git (optional)

## 🛠️ Setup Steps

### Step 1: MongoDB Start Karo

**Windows users:**
```bash
# MongoDB service start karo
net start MongoDB
```

Ya MongoDB Compass open karo - wo automatically start ho jayega.

### Step 2: Environment Variables Setup

`.env` file create karo project ke root folder mein:

```bash
# .env file ka content
MONGODB_URI=mongodb://localhost:27017/party_adda
PORT=5000
NODE_ENV=development

JWT_SECRET=party_adda_super_secret_jwt_key_2024_change_this
JWT_EXPIRE=7d

# Gmail SMTP (apne credentials dalo)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_gmail_app_password
SMTP_FROM=noreply@partyadda.com
SMTP_FROM_NAME=Party Adda

FRONTEND_URL=http://localhost:3000
```

**Gmail App Password kaise banaye:**
1. Google Account → Security
2. 2-Step Verification enable karo

3. App Passwords generate karo
4. Generated password ko `SMTP_PASSWORD` mein dalo

### Step 3: Dependencies Install Karo

```bash
npm install
```

### Step 4: Super Admin Create Karo

```bash
npm run seed:admin
```

Ye command ek super admin account create karegi:
- **Email:** admin@partyadda.com
- **Password:** admin123

### Step 5 (Optional): Dummy Data Add Karo

```bash
npm run seed:dummy
```

Ye command add karegi:
- 3 vendors (1 approved, 2 pending)
- Services aur pricing plans
- Sample leads

### Step 6: Server Start Karo

```bash
# Development mode (auto-restart on file change)
npm run dev

# Production mode
npm start
```

Server start ho jayega: **http://localhost:5000**

## ✅ Testing

### Browser mein check karo:

```
http://localhost:5000
```

Agar sab theek hai toh ye message dikhega:
```json
{
  "success": true,
  "message": "Welcome to Party Adda API",
  "version": "1.0.0"
}
```

### Postman se Test karo:

**1. Super Admin Login:**
```
POST http://localhost:5000/api/superadmin/auth/login
Content-Type: application/json

{
  "email": "admin@partyadda.com",
  "password": "admin123"
}
```

Token copy karo response se!

**2. Vendors Dekho:**
```
GET http://localhost:5000/api/superadmin/vendors
Authorization: Bearer YOUR_TOKEN_HERE
```

## 📱 Vendor Test Karo

**1. Vendor Signup:**
```
POST http://localhost:5000/api/vendor/auth/signup
Content-Type: application/json

{
  "businessName": "Test Caterers",
  "ownerName": "Your Name",
  "email": "test@example.com",
  "password": "password123",
  "phone": "9876543210",
  "businessType": "catering",
  "termsAccepted": true
}
```

**2. Vendor Login:**
```
POST http://localhost:5000/api/vendor/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password123"
}
```

## 🎯 Complete Features

### ✅ Super Admin Section
- [x] Login/Logout
- [x] View all vendors (filter by status)
- [x] Approve/Reject vendors
- [x] Activate/Deactivate vendors
- [x] View lead details
- [x] Manage leads (assign, update status, add notes)
- [x] Create and manage pricing plans

### ✅ Vendor Section
- [x] Signup with email verification
- [x] Login with JWT authentication
- [x] Profile creation and update
- [x] Terms & Conditions acceptance
- [x] Add/Edit/Delete services
- [x] Create/Update/Delete pricing plans
- [x] Email notifications (approval/rejection)

## 📁 Project Structure

```
party adda/
├── config/
│   └── database.js          # MongoDB connection
├── controllers/             # Business logic
│   ├── superAdminAuthController.js
│   ├── superAdminVendorController.js
│   ├── superAdminLeadController.js
│   ├── superAdminPricingController.js
│   ├── vendorAuthController.js
│   ├── vendorServiceController.js
│   └── vendorPricingController.js
├── middleware/
│   └── auth.js             # JWT authentication
├── models/                 # Database schemas
│   ├── SuperAdmin.js
│   ├── Vendor.js
│   ├── Service.js
│   ├── Pricing.js
│   └── Lead.js
├── routes/                 # API routes
├── seeders/                # Database seeders
│   ├── createSuperAdmin.js
│   └── seedDummyData.js
├── utils/                  # Utilities
│   ├── emailService.js
│   └── generateToken.js
├── .env                    # Environment variables
├── server.js              # Main server file
└── package.json
```

## 🐛 Common Issues

### 1. MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** MongoDB service start karo
```bash
net start MongoDB
```

### 2. Port Already in Use
```
Error: listen EADDRINUSE :::5000
```
**Solution:** `.env` mein PORT change karo ya running process ko band karo

### 3. Email Not Sending
**Solution:** 
- Gmail App Password use karo (normal password nahi)
- SMTP settings check karo `.env` mein
- Development mein Mailtrap.io use kar sakte ho

### 4. JWT Token Invalid
**Solution:**
- Token expire ho gaya hoga, login again karo
- Authorization header check karo: `Bearer TOKEN`

## 📚 Next Steps

1. **API Documentation dekho:** `POSTMAN_COLLECTION.md`
2. **Complete README padho:** `README.md`
3. **Frontend connect karo** (if needed)
4. **Production deployment prepare karo**

## 🎉 Congratulations!

Aapka Party Adda Backend successfully setup ho gaya hai! 🚀

### Default Credentials:

**Super Admin:**
- Email: admin@partyadda.com
- Password: admin123

**Sample Vendors (agar dummy data run kiya):**
- Email: rajesh@dreamdecorators.com
- Email: priya@tastycaterers.com
- Email: amit@pictureperfect.com
- Password (all): vendor123

---

### Need Help?

- Documentation: Check `README.md` and `POSTMAN_COLLECTION.md`
- API Testing: Use Postman with provided examples
- Issues: Contact support team

**Happy Coding! 🎊**
