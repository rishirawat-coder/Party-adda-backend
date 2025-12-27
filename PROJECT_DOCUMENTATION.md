# 📘 Party Adda - Complete Project Documentation

## 📌 Table of Contents
1. [Project Overview](#project-overview)
2. [Technologies Used](#technologies-used)
3. [Database Schema](#database-schema)
4. [Authentication Flow](#authentication-flow)
5. [Complete API Endpoints](#complete-api-endpoints)
6. [Workflow & Process Flow](#workflow--process-flow)
7. [Request/Response Examples](#requestresponse-examples)
8. [Error Handling](#error-handling)
9. [Setup Guide](#setup-guide)

---

## 🎯 Project Overview

**Party Adda** ek vendor management system hai jo event planning companies aur vendors ko connect karta hai.

### Main Components:
1. **Super Admin Panel** - Vendors ko approve/reject karna, leads manage karna
2. **Vendor Panel** - Services aur pricing plans manage karna
3. **Lead Management** - Customer inquiries track karna

### Key Features:
- ✅ JWT-based authentication
- ✅ Role-based access control (Super Admin, Vendor)
- ✅ Email verification with SMTP
- ✅ Vendor approval workflow
- ✅ Service & Pricing management
- ✅ Lead tracking & assignment
- ✅ Email notifications

---

## 💻 Technologies Used

### Backend Stack:
- **Runtime:** Node.js
- **Framework:** Express.js v4.18.2
- **Database:** MongoDB with Mongoose v8.0.3
- **Authentication:** JWT (jsonwebtoken v9.0.2)
- **Password Hashing:** bcryptjs v2.4.3
- **Email Service:** Nodemailer v6.9.7
- **Validation:** express-validator v7.0.1
- **CORS:** cors v2.8.5
- **File Upload:** multer v1.4.5
- **Environment Variables:** dotenv v16.3.1

### Dev Dependencies:
- **Auto-restart:** nodemon v3.0.2

---

## 🗄️ Database Schema

### 1. SuperAdmin Model
```javascript
{
  name: String (required),
  email: String (required, unique, lowercase),
  password: String (required, hashed),
  role: String (default: 'superadmin'),
  isActive: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}
```

### 2. Vendor Model
```javascript
{
  // Basic Information
  businessName: String (required),
  ownerName: String (required),
  email: String (required, unique, lowercase),
  password: String (required, hashed),
  phone: String (required),
  
  // Profile
  profile: {
    businessType: String (enum: catering/decoration/photography/venue/dj/other),
    description: String,
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
      country: String (default: 'India')
    },
    gstNumber: String,
    panNumber: String,
    logo: String,
    coverImage: String,
    gallery: [String]
  },
  
  // Status & Verification
  status: String (enum: pending/approved/rejected, default: pending),
  isActive: Boolean (default: true),
  emailVerified: Boolean (default: false),
  emailVerificationToken: String,
  
  // Terms & Conditions
  termsAccepted: Boolean (default: false),
  termsAcceptedAt: Date,
  
  role: String (default: 'vendor'),
  
  // Admin Actions
  approvedBy: ObjectId (ref: SuperAdmin),
  approvedAt: Date,
  rejectedBy: ObjectId (ref: SuperAdmin),
  rejectedAt: Date,
  rejectionReason: String,
  deactivatedBy: ObjectId (ref: SuperAdmin),
  deactivatedAt: Date,
  deactivationReason: String,
  
  createdAt: Date,
  updatedAt: Date
}
```

### 3. Service Model
```javascript
{
  vendor: ObjectId (ref: Vendor, required),
  serviceName: String (required),
  category: String (enum: catering/decoration/photography/venue/dj/other),
  description: String (required),
  images: [String],
  features: [String],
  availability: Boolean (default: true),
  minBookingDays: Number (default: 1),
  cancellationPolicy: String,
  isActive: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}
```

### 4. Pricing Model
```javascript
{
  vendor: ObjectId (ref: Vendor, required),
  service: ObjectId (ref: Service, required),
  planName: String (required),
  planType: String (enum: basic/standard/premium/custom),
  price: Number (required),
  currency: String (default: 'INR'),
  duration: {
    value: Number,
    unit: String (enum: hour/day/event/person)
  },
  maxGuests: Number,
  includedFeatures: [String],
  excludedFeatures: [String],
  additionalCharges: [{
    name: String,
    amount: Number,
    description: String
  }],
  discounts: [{
    name: String,
    percentage: Number,
    validFrom: Date,
    validTo: Date
  }],
  termsAndConditions: [String],
  isActive: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}
```

### 5. Lead Model
```javascript
{
  // Customer Information
  customerName: String (required),
  email: String (required, lowercase),
  phone: String (required),
  
  // Event Details
  eventType: String (enum: wedding/birthday/corporate/anniversary/other),
  eventDate: Date (required),
  guestCount: Number (required),
  budget: {
    min: Number,
    max: Number,
    currency: String (default: 'INR')
  },
  location: {
    city: String,
    state: String,
    pincode: String
  },
  
  // Requirements
  serviceRequired: String (enum: catering/decoration/photography/venue/dj/multiple),
  message: String,
  
  // Status & Assignment
  status: String (enum: new/contacted/qualified/converted/lost, default: new),
  assignedTo: ObjectId (ref: Vendor),
  assignedAt: Date,
  
  // Follow-up
  lastContactedAt: Date,
  nextFollowUp: Date,
  notes: [{
    text: String,
    addedBy: ObjectId (refPath: addedByModel),
    addedByModel: String (enum: SuperAdmin/Vendor),
    createdAt: Date
  }],
  
  // Source
  source: String (enum: website/referral/social-media/advertisement/other),
  
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🔐 Authentication Flow

### JWT Token-Based Authentication

```
1. User Login (Super Admin ya Vendor)
   ↓
2. Credentials Verify (Email & Password)
   ↓
3. JWT Token Generate
   ↓
4. Token Return to Client
   ↓
5. Client Stores Token
   ↓
6. Subsequent Requests: Token in Authorization Header
   ↓
7. Middleware Verifies Token
   ↓
8. Extract User Info from Token
   ↓
9. Attach User to Request Object
   ↓
10. Access Granted/Denied based on Role
```

### Middleware Chain:
- **protect:** Verify JWT token, attach user to request
- **superAdminOnly:** Check if user.role === 'superadmin'
- **vendorOnly:** Check if user.role === 'vendor'
- **approvedVendorOnly:** Check if vendor.status === 'approved'

### Token Structure:
```javascript
{
  id: user._id,
  role: 'superadmin' | 'vendor',
  iat: issued_at_timestamp,
  exp: expiration_timestamp
}
```

---

## 📡 Complete API Endpoints

### Base URL: `http://localhost:5000`

---

## 🔵 SUPER ADMIN ENDPOINTS

### Authentication

#### 1. Super Admin Login
```
POST /api/superadmin/auth/login
Access: Public
```
**Request Body:**
```json
{
  "email": "admin@partyadda.com",
  "password": "admin123"
}
```
**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "data": {
    "id": "6584a9f3b8c9d1e2f3a4b5c6",
    "name": "Super Admin",
    "email": "admin@partyadda.com",
    "role": "superadmin"
  }
}
```

#### 2. Get Super Admin Profile
```
GET /api/superadmin/auth/profile
Access: Private (Super Admin)
Headers: Authorization: Bearer <token>
```
**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "6584a9f3b8c9d1e2f3a4b5c6",
    "name": "Super Admin",
    "email": "admin@partyadda.com",
    "role": "superadmin",
    "isActive": true
  }
}
```

---

### Vendor Management

#### 3. Get All Vendors
```
GET /api/superadmin/vendors
Access: Private (Super Admin)
Headers: Authorization: Bearer <token>
Query Parameters:
  - status: pending | approved | rejected
  - isActive: true | false
  - search: string (searches in businessName, ownerName, email)
  - page: number (default: 1)
  - limit: number (default: 10)
```
**Example:** `GET /api/superadmin/vendors?status=pending&page=1&limit=10`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "6584b1a2c3d4e5f6a7b8c9d0",
      "businessName": "Dream Decorators",
      "ownerName": "Rajesh Kumar",
      "email": "rajesh@dreamdecorators.com",
      "phone": "9876543210",
      "status": "pending",
      "isActive": true,
      "emailVerified": true,
      "profile": {
        "businessType": "decoration"
      },
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "totalPages": 5,
  "currentPage": 1,
  "total": 45
}
```

#### 4. Get Vendor by ID
```
GET /api/superadmin/vendors/:id
Access: Private (Super Admin)
Headers: Authorization: Bearer <token>
```
**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "6584b1a2c3d4e5f6a7b8c9d0",
    "businessName": "Dream Decorators",
    "ownerName": "Rajesh Kumar",
    "email": "rajesh@dreamdecorators.com",
    "phone": "9876543210",
    "profile": {
      "businessType": "decoration",
      "description": "Premium wedding decoration",
      "address": {
        "street": "123 MG Road",
        "city": "Mumbai",
        "state": "Maharashtra",
        "pincode": "400001",
        "country": "India"
      },
      "gstNumber": "27AABCU9603R1ZM"
    },
    "status": "pending",
    "isActive": true,
    "emailVerified": true,
    "termsAccepted": true,
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### 5. Approve Vendor
```
PUT /api/superadmin/vendors/:id/approve
Access: Private (Super Admin)
Headers: Authorization: Bearer <token>
```
**Response:**
```json
{
  "success": true,
  "message": "Vendor approved successfully",
  "data": {
    "_id": "6584b1a2c3d4e5f6a7b8c9d0",
    "businessName": "Dream Decorators",
    "status": "approved",
    "approvedBy": "6584a9f3b8c9d1e2f3a4b5c6",
    "approvedAt": "2024-01-16T14:20:00.000Z",
    "isActive": true
  }
}
```
**Side Effect:** Approval email sent to vendor

#### 6. Reject Vendor
```
PUT /api/superadmin/vendors/:id/reject
Access: Private (Super Admin)
Headers: Authorization: Bearer <token>
```
**Request Body:**
```json
{
  "reason": "Incomplete documentation provided"
}
```
**Response:**
```json
{
  "success": true,
  "message": "Vendor rejected",
  "data": {
    "_id": "6584b1a2c3d4e5f6a7b8c9d0",
    "status": "rejected",
    "rejectedBy": "6584a9f3b8c9d1e2f3a4b5c6",
    "rejectedAt": "2024-01-16T14:25:00.000Z",
    "rejectionReason": "Incomplete documentation provided",
    "isActive": false
  }
}
```
**Side Effect:** Rejection email sent to vendor

#### 7. Deactivate Vendor
```
PUT /api/superadmin/vendors/:id/deactivate
Access: Private (Super Admin)
Headers: Authorization: Bearer <token>
```
**Request Body:**
```json
{
  "reason": "Terms and conditions violation"
}
```
**Response:**
```json
{
  "success": true,
  "message": "Vendor deactivated successfully",
  "data": {
    "_id": "6584b1a2c3d4e5f6a7b8c9d0",
    "isActive": false,
    "deactivatedBy": "6584a9f3b8c9d1e2f3a4b5c6",
    "deactivatedAt": "2024-01-20T09:15:00.000Z",
    "deactivationReason": "Terms and conditions violation"
  }
}
```

#### 8. Activate Vendor
```
PUT /api/superadmin/vendors/:id/activate
Access: Private (Super Admin)
Headers: Authorization: Bearer <token>
```
**Response:**
```json
{
  "success": true,
  "message": "Vendor activated successfully",
  "data": {
    "_id": "6584b1a2c3d4e5f6a7b8c9d0",
    "isActive": true
  }
}
```

---

### Lead Management

#### 9. Get Lead Statistics
```
GET /api/superadmin/leads/stats
Access: Private (Super Admin)
Headers: Authorization: Bearer <token>
```
**Response:**
```json
{
  "success": true,
  "data": {
    "total": 150,
    "new": 45,
    "contacted": 30,
    "qualified": 25,
    "converted": 35,
    "lost": 15
  }
}
```

#### 10. Get All Leads
```
GET /api/superadmin/leads
Access: Private (Super Admin)
Headers: Authorization: Bearer <token>
Query Parameters:
  - status: new | contacted | qualified | converted | lost
  - serviceRequired: catering | decoration | photography | venue | dj | multiple
  - startDate: ISO date string
  - endDate: ISO date string
  - search: string (searches in customerName, email, phone)
  - page: number (default: 1)
  - limit: number (default: 10)
```
**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "6584c5d6e7f8a9b0c1d2e3f4",
      "customerName": "Sneha & Rahul",
      "email": "sneha.rahul@gmail.com",
      "phone": "9123456780",
      "eventType": "wedding",
      "eventDate": "2024-06-15T00:00:00.000Z",
      "guestCount": 300,
      "budget": {
        "min": 50000,
        "max": 100000,
        "currency": "INR"
      },
      "serviceRequired": "multiple",
      "status": "new",
      "assignedTo": null,
      "createdAt": "2024-01-18T11:45:00.000Z"
    }
  ],
  "totalPages": 3,
  "currentPage": 1,
  "total": 25
}
```

#### 11. Get Lead by ID
```
GET /api/superadmin/leads/:id
Access: Private (Super Admin)
Headers: Authorization: Bearer <token>
```
**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "6584c5d6e7f8a9b0c1d2e3f4",
    "customerName": "Sneha & Rahul",
    "email": "sneha.rahul@gmail.com",
    "phone": "9123456780",
    "eventType": "wedding",
    "eventDate": "2024-06-15T00:00:00.000Z",
    "guestCount": 300,
    "budget": {
      "min": 50000,
      "max": 100000,
      "currency": "INR"
    },
    "location": {
      "city": "Mumbai",
      "state": "Maharashtra",
      "pincode": "400050"
    },
    "serviceRequired": "multiple",
    "message": "Looking for complete wedding package",
    "status": "contacted",
    "assignedTo": {
      "_id": "6584b1a2c3d4e5f6a7b8c9d0",
      "businessName": "Dream Decorators",
      "email": "rajesh@dreamdecorators.com",
      "phone": "9876543210"
    },
    "assignedAt": "2024-01-19T10:00:00.000Z",
    "notes": [
      {
        "text": "Customer contacted, interested in premium package",
        "addedBy": {
          "name": "Super Admin"
        },
        "addedByModel": "SuperAdmin",
        "createdAt": "2024-01-19T10:30:00.000Z"
      }
    ],
    "source": "website",
    "createdAt": "2024-01-18T11:45:00.000Z"
  }
}
```

#### 12. Assign Lead to Vendor
```
PUT /api/superadmin/leads/:id/assign
Access: Private (Super Admin)
Headers: Authorization: Bearer <token>
```
**Request Body:**
```json
{
  "vendorId": "6584b1a2c3d4e5f6a7b8c9d0"
}
```
**Response:**
```json
{
  "success": true,
  "message": "Lead assigned successfully",
  "data": {
    "_id": "6584c5d6e7f8a9b0c1d2e3f4",
    "assignedTo": "6584b1a2c3d4e5f6a7b8c9d0",
    "assignedAt": "2024-01-19T10:00:00.000Z"
  }
}
```

#### 13. Update Lead Status
```
PUT /api/superadmin/leads/:id/status
Access: Private (Super Admin)
Headers: Authorization: Bearer <token>
```
**Request Body:**
```json
{
  "status": "contacted"
}
```
**Response:**
```json
{
  "success": true,
  "message": "Lead status updated",
  "data": {
    "_id": "6584c5d6e7f8a9b0c1d2e3f4",
    "status": "contacted"
  }
}
```

#### 14. Add Note to Lead
```
POST /api/superadmin/leads/:id/notes
Access: Private (Super Admin)
Headers: Authorization: Bearer <token>
```
**Request Body:**
```json
{
  "text": "Customer called back, needs quote by tomorrow"
}
```
**Response:**
```json
{
  "success": true,
  "message": "Note added successfully",
  "data": {
    "_id": "6584c5d6e7f8a9b0c1d2e3f4",
    "notes": [
      {
        "text": "Customer called back, needs quote by tomorrow",
        "addedBy": "6584a9f3b8c9d1e2f3a4b5c6",
        "addedByModel": "SuperAdmin",
        "createdAt": "2024-01-19T15:20:00.000Z"
      }
    ]
  }
}
```

---

### Pricing Management

#### 15. Get All Pricing Plans
```
GET /api/superadmin/pricing
Access: Private (Super Admin)
Headers: Authorization: Bearer <token>
Query Parameters:
  - vendor: vendor_id
  - service: service_id
  - planType: basic | standard | premium | custom
  - page: number (default: 1)
  - limit: number (default: 10)
```
**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "6584d7e8f9a0b1c2d3e4f5a6",
      "vendor": {
        "_id": "6584b1a2c3d4e5f6a7b8c9d0",
        "businessName": "Dream Decorators",
        "email": "rajesh@dreamdecorators.com"
      },
      "service": {
        "_id": "6584c9d0e1f2a3b4c5d6e7f8",
        "serviceName": "Wedding Decoration Premium",
        "category": "decoration"
      },
      "planName": "Premium Wedding Package",
      "planType": "premium",
      "price": 75000,
      "currency": "INR",
      "maxGuests": 300,
      "isActive": true
    }
  ],
  "totalPages": 8,
  "currentPage": 1,
  "total": 75
}
```

#### 16. Get Pricing Plan by ID
```
GET /api/superadmin/pricing/:id
Access: Private (Super Admin)
Headers: Authorization: Bearer <token>
```
**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "6584d7e8f9a0b1c2d3e4f5a6",
    "vendor": {
      "_id": "6584b1a2c3d4e5f6a7b8c9d0",
      "businessName": "Dream Decorators",
      "email": "rajesh@dreamdecorators.com",
      "phone": "9876543210"
    },
    "service": {
      "_id": "6584c9d0e1f2a3b4c5d6e7f8",
      "serviceName": "Wedding Decoration Premium",
      "category": "decoration",
      "description": "Complete wedding decoration package"
    },
    "planName": "Premium Wedding Package",
    "planType": "premium",
    "price": 75000,
    "currency": "INR",
    "duration": {
      "value": 1,
      "unit": "event"
    },
    "maxGuests": 300,
    "includedFeatures": [
      "Stage Decoration",
      "Hall Decoration",
      "Lighting Setup",
      "Flower Arrangements"
    ],
    "excludedFeatures": [
      "Catering",
      "Photography"
    ],
    "additionalCharges": [
      {
        "name": "Extra guest (above 300)",
        "amount": 150,
        "description": "Per person"
      }
    ],
    "termsAndConditions": [
      "50% advance payment required",
      "Cancellation 7 days prior"
    ],
    "isActive": true
  }
}
```

#### 17. Create Pricing Plan
```
POST /api/superadmin/pricing
Access: Private (Super Admin)
Headers: Authorization: Bearer <token>
```
**Request Body:**
```json
{
  "vendor": "6584b1a2c3d4e5f6a7b8c9d0",
  "service": "6584c9d0e1f2a3b4c5d6e7f8",
  "planName": "Deluxe Wedding Package",
  "planType": "premium",
  "price": 120000,
  "currency": "INR",
  "duration": {
    "value": 1,
    "unit": "event"
  },
  "maxGuests": 500,
  "includedFeatures": [
    "All Premium Features",
    "VIP Seating Area",
    "Red Carpet Entry"
  ],
  "termsAndConditions": [
    "70% advance payment required"
  ]
}
```

#### 18. Update Pricing Plan
```
PUT /api/superadmin/pricing/:id
Access: Private (Super Admin)
Headers: Authorization: Bearer <token>
```
**Request Body:**
```json
{
  "price": 130000,
  "maxGuests": 600
}
```

#### 19. Delete Pricing Plan
```
DELETE /api/superadmin/pricing/:id
Access: Private (Super Admin)
Headers: Authorization: Bearer <token>
```
**Response:**
```json
{
  "success": true,
  "message": "Pricing plan deleted successfully"
}
```

---

## 🟢 VENDOR ENDPOINTS

### Authentication

#### 20. Vendor Signup
```
POST /api/vendor/auth/signup
Access: Public
```
**Request Body:**
```json
{
  "businessName": "Dream Decorators",
  "ownerName": "Rajesh Kumar",
  "email": "rajesh@dreamdecorators.com",
  "password": "secure123",
  "phone": "9876543210",
  "businessType": "decoration",
  "termsAccepted": true
}
```
**Response:**
```json
{
  "success": true,
  "message": "Vendor registered successfully. Please check your email for verification.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "data": {
    "id": "6584b1a2c3d4e5f6a7b8c9d0",
    "businessName": "Dream Decorators",
    "ownerName": "Rajesh Kumar",
    "email": "rajesh@dreamdecorators.com",
    "phone": "9876543210",
    "status": "pending",
    "role": "vendor",
    "emailVerified": false
  }
}
```
**Side Effect:** Verification email sent

#### 21. Verify Email
```
GET /api/vendor/auth/verify-email/:token
Access: Public
```
**Response:**
```json
{
  "success": true,
  "message": "Email verified successfully"
}
```

#### 22. Vendor Login
```
POST /api/vendor/auth/login
Access: Public
```
**Request Body:**
```json
{
  "email": "rajesh@dreamdecorators.com",
  "password": "secure123"
}
```
**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "data": {
    "id": "6584b1a2c3d4e5f6a7b8c9d0",
    "businessName": "Dream Decorators",
    "ownerName": "Rajesh Kumar",
    "email": "rajesh@dreamdecorators.com",
    "phone": "9876543210",
    "status": "approved",
    "emailVerified": true,
    "role": "vendor"
  }
}
```

#### 23. Get Vendor Profile
```
GET /api/vendor/auth/profile
Access: Private (Vendor)
Headers: Authorization: Bearer <token>
```
**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "6584b1a2c3d4e5f6a7b8c9d0",
    "businessName": "Dream Decorators",
    "ownerName": "Rajesh Kumar",
    "email": "rajesh@dreamdecorators.com",
    "phone": "9876543210",
    "profile": {
      "businessType": "decoration",
      "description": "Premium wedding decoration services",
      "address": {
        "street": "123 MG Road",
        "city": "Mumbai",
        "state": "Maharashtra",
        "pincode": "400001"
      }
    },
    "status": "approved",
    "emailVerified": true,
    "isActive": true
  }
}
```

#### 24. Update Vendor Profile
```
PUT /api/vendor/auth/profile
Access: Private (Vendor)
Headers: Authorization: Bearer <token>
```
**Request Body:**
```json
{
  "ownerName": "Rajesh Kumar Updated",
  "phone": "9876543210",
  "description": "We specialize in premium wedding and corporate event decorations",
  "address": {
    "street": "123 MG Road",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001"
  },
  "gstNumber": "27AABCU9603R1ZM",
  "panNumber": "ABCDE1234F"
}
```
**Response:**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "_id": "6584b1a2c3d4e5f6a7b8c9d0",
    "ownerName": "Rajesh Kumar Updated",
    "profile": {
      "description": "We specialize in premium wedding and corporate event decorations",
      "address": {
        "street": "123 MG Road",
        "city": "Mumbai",
        "state": "Maharashtra",
        "pincode": "400001"
      },
      "gstNumber": "27AABCU9603R1ZM",
      "panNumber": "ABCDE1234F"
    }
  }
}
```

---

### Service Management

#### 25. Get All Vendor Services
```
GET /api/vendor/services
Access: Private (Vendor)
Headers: Authorization: Bearer <token>
```
**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "6584c9d0e1f2a3b4c5d6e7f8",
      "vendor": "6584b1a2c3d4e5f6a7b8c9d0",
      "serviceName": "Wedding Decoration Premium",
      "category": "decoration",
      "description": "Complete wedding decoration package with premium materials",
      "features": [
        "Stage Decoration",
        "Hall Decoration",
        "Lighting Setup"
      ],
      "availability": true,
      "isActive": true,
      "createdAt": "2024-01-20T09:30:00.000Z"
    }
  ]
}
```

#### 26. Get Service by ID
```
GET /api/vendor/services/:id
Access: Private (Vendor)
Headers: Authorization: Bearer <token>
```
**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "6584c9d0e1f2a3b4c5d6e7f8",
    "serviceName": "Wedding Decoration Premium",
    "category": "decoration",
    "description": "Complete wedding decoration package",
    "features": [
      "Stage Decoration",
      "Hall Decoration",
      "Lighting Setup",
      "Flower Arrangements"
    ],
    "availability": true,
    "minBookingDays": 3,
    "cancellationPolicy": "Cancellation allowed up to 7 days before event",
    "isActive": true
  }
}
```

#### 27. Create Service (Approved Vendors Only)
```
POST /api/vendor/services
Access: Private (Vendor - Approved)
Headers: Authorization: Bearer <token>
```
**Request Body:**
```json
{
  "serviceName": "Wedding Decoration Premium",
  "category": "decoration",
  "description": "Complete wedding decoration package with premium materials",
  "features": [
    "Stage Decoration",
    "Hall Decoration",
    "Lighting Setup",
    "Flower Arrangements",
    "Photo Booth"
  ],
  "availability": true,
  "minBookingDays": 3,
  "cancellationPolicy": "Cancellation allowed up to 7 days before event"
}
```
**Response:**
```json
{
  "success": true,
  "message": "Service created successfully",
  "data": {
    "_id": "6584c9d0e1f2a3b4c5d6e7f8",
    "vendor": "6584b1a2c3d4e5f6a7b8c9d0",
    "serviceName": "Wedding Decoration Premium",
    "category": "decoration",
    "isActive": true,
    "createdAt": "2024-01-20T09:30:00.000Z"
  }
}
```

#### 28. Update Service
```
PUT /api/vendor/services/:id
Access: Private (Vendor)
Headers: Authorization: Bearer <token>
```
**Request Body:**
```json
{
  "description": "Updated description with more details",
  "availability": true,
  "features": [
    "Stage Decoration",
    "Hall Decoration",
    "Premium Lighting",
    "Flower Arrangements",
    "Photo Booth",
    "Welcome Arch"
  ]
}
```

#### 29. Delete Service
```
DELETE /api/vendor/services/:id
Access: Private (Vendor)
Headers: Authorization: Bearer <token>
```
**Response:**
```json
{
  "success": true,
  "message": "Service deleted successfully"
}
```

---

### Pricing Management

#### 30. Get All Vendor Pricing Plans
```
GET /api/vendor/pricing
Access: Private (Vendor)
Headers: Authorization: Bearer <token>
```
**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "6584d7e8f9a0b1c2d3e4f5a6",
      "vendor": "6584b1a2c3d4e5f6a7b8c9d0",
      "service": {
        "_id": "6584c9d0e1f2a3b4c5d6e7f8",
        "serviceName": "Wedding Decoration Premium",
        "category": "decoration"
      },
      "planName": "Premium Wedding Package",
      "planType": "premium",
      "price": 75000,
      "isActive": true
    }
  ]
}
```

#### 31. Get Pricing Plan by ID
```
GET /api/vendor/pricing/:id
Access: Private (Vendor)
Headers: Authorization: Bearer <token>
```
**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "6584d7e8f9a0b1c2d3e4f5a6",
    "service": {
      "_id": "6584c9d0e1f2a3b4c5d6e7f8",
      "serviceName": "Wedding Decoration Premium",
      "category": "decoration",
      "description": "Complete wedding decoration package"
    },
    "planName": "Premium Wedding Package",
    "planType": "premium",
    "price": 75000,
    "currency": "INR",
    "duration": {
      "value": 1,
      "unit": "event"
    },
    "maxGuests": 300,
    "includedFeatures": [
      "Full venue decoration",
      "Stage setup",
      "Lighting"
    ],
    "termsAndConditions": [
      "50% advance payment required"
    ],
    "isActive": true
  }
}
```

#### 32. Create Pricing Plan (Approved Vendors Only)
```
POST /api/vendor/pricing
Access: Private (Vendor - Approved)
Headers: Authorization: Bearer <token>
```
**Request Body:**
```json
{
  "service": "6584c9d0e1f2a3b4c5d6e7f8",
  "planName": "Premium Wedding Package",
  "planType": "premium",
  "price": 75000,
  "currency": "INR",
  "duration": {
    "value": 1,
    "unit": "event"
  },
  "maxGuests": 300,
  "includedFeatures": [
    "Full venue decoration",
    "Stage setup",
    "Lighting and ambiance",
    "Flower arrangements",
    "Setup and cleanup"
  ],
  "excludedFeatures": [
    "Catering",
    "Photography"
  ],
  "additionalCharges": [
    {
      "name": "Extra guest (above 300)",
      "amount": 150,
      "description": "Per person"
    }
  ],
  "discounts": [
    {
      "name": "Early Bird Discount",
      "percentage": 10,
      "validFrom": "2024-01-01",
      "validTo": "2024-03-31"
    }
  ],
  "termsAndConditions": [
    "50% advance payment required at booking",
    "Remaining 50% to be paid 3 days before event",
    "Cancellation allowed up to 7 days before event"
  ]
}
```
**Response:**
```json
{
  "success": true,
  "message": "Pricing plan created successfully",
  "data": {
    "_id": "6584d7e8f9a0b1c2d3e4f5a6",
    "vendor": "6584b1a2c3d4e5f6a7b8c9d0",
    "service": "6584c9d0e1f2a3b4c5d6e7f8",
    "planName": "Premium Wedding Package",
    "price": 75000,
    "isActive": true
  }
}
```

#### 33. Update Pricing Plan
```
PUT /api/vendor/pricing/:id
Access: Private (Vendor)
Headers: Authorization: Bearer <token>
```
**Request Body:**
```json
{
  "price": 80000,
  "maxGuests": 350,
  "includedFeatures": [
    "All previous features",
    "Drone photography setup area"
  ]
}
```

#### 34. Delete Pricing Plan
```
DELETE /api/vendor/pricing/:id
Access: Private (Vendor)
Headers: Authorization: Bearer <token>
```
**Response:**
```json
{
  "success": true,
  "message": "Pricing plan deleted successfully"
}
```

---

## 🔄 Workflow & Process Flow

### 1. **Super Admin Workflow**

```
┌─────────────────────────────────────────────┐
│         SUPER ADMIN WORKFLOW                │
└─────────────────────────────────────────────┘

[Login]
   ↓
[Dashboard Access]
   ↓
┌──────────────────┬──────────────────┬──────────────────┐
│   View Vendors   │   Manage Leads   │  Manage Pricing  │
└──────────────────┴──────────────────┴──────────────────┘
         ↓                  ↓                    ↓
    [Pending List]     [New Leads]         [All Plans]
         ↓                  ↓                    ↓
    ┌────────┐        [View Details]        [Create/Edit]
    │ Review │             ↓
    └────────┘        [Assign to Vendor]
         ↓                  ↓
    ┌────────┐        [Update Status]
    │Approve │             ↓
    │   or   │        [Add Notes]
    │ Reject │
    └────────┘
         ↓
    [Send Email]
         ↓
    [Status Updated]
```

### 2. **Vendor Workflow**

```
┌─────────────────────────────────────────────┐
│            VENDOR WORKFLOW                  │
└─────────────────────────────────────────────┘

[Signup] → [Enter Business Details]
   ↓
[Accept Terms & Conditions]
   ↓
[Registration Complete]
   ↓
[Email Verification Link Sent]
   ↓
[Click Verification Link]
   ↓
[Email Verified ✓]
   ↓
[Status: PENDING]
   ↓
[Wait for Super Admin Approval]
   ↓
┌────────────────────────┐
│  Admin Decision        │
└────────────────────────┘
         │
    ┌────┴────┐
    │         │
[APPROVED] [REJECTED]
    │         │
    │    [Email: Rejection]
    │         │
    │    [Can Reapply]
    │
    ↓
[Email: Approval Notification]
    ↓
[Login to Dashboard]
    ↓
[Update Profile]
    ↓
[Add Services]
    ↓
[Create Pricing Plans]
    ↓
[Manage Business]
```

### 3. **Complete System Flow**

```
┌───────────────────────────────────────────────────────────┐
│              PARTY ADDA SYSTEM FLOW                       │
└───────────────────────────────────────────────────────────┘

┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│   CUSTOMER   │         │    VENDOR    │         │ SUPER ADMIN  │
└──────────────┘         └──────────────┘         └──────────────┘
       │                        │                         │
       │                   [Signup]                       │
       │                        │                         │
       │                        ├────────────────────────→│
       │                        │    Approval Request     │
       │                        │                         │
       │                        │                    [Review]
       │                        │                         │
       │                        │←────────────────────────┤
       │                        │    Approve/Reject       │
       │                        │                         │
       │                   [If Approved]                  │
       │                        │                         │
       │                   [Add Services]                 │
       │                        │                         │
       │                   [Add Pricing]                  │
       │                        │                         │
  [Inquiry/Lead]                │                         │
       │                        │                         │
       ├─────────────────────────────────────────────────→│
       │                        │              [Receive Lead]
       │                        │                         │
       │                        │←────────────────────────┤
       │                        │      Assign Lead        │
       │                        │                         │
       │                   [Contact Customer]             │
       │                        │                         │
       │←───────────────────────┤                         │
       │      Quote/Proposal    │                         │
       │                        │                         │
  [Decision]                    │                         │
       │                        │                         │
       │────────────────────────→│                         │
       │      Book Service      │                         │
       │                        │                         │
       │                   [Confirmed]                    │
       │                        │                         │
```

### 4. **Authentication Flow Detail**

```
┌─────────────────────────────────────────────┐
│        AUTHENTICATION FLOW                  │
└─────────────────────────────────────────────┘

[Client Login Request]
   ↓
[POST /api/{role}/auth/login]
   ↓
{email, password}
   ↓
┌───────────────────────┐
│ Server Validation     │
│ - Email exists?       │
│ - Password match?     │
│ - Account active?     │
└───────────────────────┘
   ↓
[Generate JWT Token]
   ↓
Token = {id, role, exp}
   ↓
[Return Token to Client]
   ↓
[Client Stores Token]
   ↓
[Subsequent API Requests]
   ↓
Header: "Authorization: Bearer <token>"
   ↓
┌───────────────────────┐
│ Middleware: protect   │
│ - Verify token        │
│ - Extract user info   │
│ - Attach to req.user  │
└───────────────────────┘
   ↓
┌───────────────────────┐
│ Role Check Middleware │
│ - superAdminOnly      │
│ - vendorOnly          │
│ - approvedVendorOnly  │
└───────────────────────┘
   ↓
[Access Granted/Denied]
```

### 5. **Email Notification Flow**

```
┌─────────────────────────────────────────────┐
│         EMAIL NOTIFICATION FLOW             │
└─────────────────────────────────────────────┘

Trigger Events:
─────────────────────────────────────────────

1. Vendor Signup
   ↓
   [Email Verification Link]
   
2. Vendor Approved
   ↓
   [Approval Confirmation Email]
   
3. Vendor Rejected
   ↓
   [Rejection Notice with Reason]
   
4. Lead Assignment
   ↓
   [Notification to Assigned Vendor]

Email Service (Nodemailer):
───────────────────────────
   ↓
[SMTP Configuration]
   ↓
{
  host: smtp.gmail.com,
  port: 587,
  auth: {user, pass}
}
   ↓
[Create Email Template]
   ↓
[Send Email]
   ↓
[Success/Failure]
```

---

## 🚨 Error Handling

### Standard Error Response Format:

```json
{
  "success": false,
  "message": "Error description here"
}
```

### HTTP Status Codes:

| Code | Meaning | Usage |
|------|---------|-------|
| 200 | OK | Successful GET/PUT requests |
| 201 | Created | Successful POST (creation) |
| 400 | Bad Request | Validation errors, missing fields |
| 401 | Unauthorized | Invalid/missing token, wrong credentials |
| 403 | Forbidden | Valid token but insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 500 | Internal Server Error | Server-side errors |

### Common Error Scenarios:

#### 1. Validation Errors (400)
```json
{
  "success": false,
  "message": "Please provide email and password"
}
```

#### 2. Authentication Errors (401)
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

```json
{
  "success": false,
  "message": "Not authorized, no token"
}
```

#### 3. Authorization Errors (403)
```json
{
  "success": false,
  "message": "Not authorized as Super Admin"
}
```

```json
{
  "success": false,
  "message": "Vendor account not approved yet"
}
```

#### 4. Not Found Errors (404)
```json
{
  "success": false,
  "message": "Vendor not found"
}
```

#### 5. Business Logic Errors (400)
```json
{
  "success": false,
  "message": "Vendor already exists with this email"
}
```

```json
{
  "success": false,
  "message": "Service not found or does not belong to you"
}
```

---

## ⚙️ Setup Guide

### Prerequisites:
1. Node.js v14+
2. MongoDB installed and running
3. Gmail account for SMTP (or other email service)

### Installation Steps:

```bash
# 1. Navigate to project
cd "c:\Users\Pcc\Desktop\Project backend\party adda"

# 2. Install dependencies
npm install

# 3. Create .env file
# Copy content from .env.example and update values

# 4. Start MongoDB
net start MongoDB

# 5. Create Super Admin
npm run seed:admin

# 6. (Optional) Seed dummy data
npm run seed:dummy

# 7. Start server
npm run dev
```

### Environment Variables (.env):
```env
MONGODB_URI=mongodb://localhost:27017/party_adda
PORT=5000
NODE_ENV=development

JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_gmail_app_password
SMTP_FROM=noreply@partyadda.com
SMTP_FROM_NAME=Party Adda

FRONTEND_URL=http://localhost:3000
```

### Gmail SMTP Setup:
1. Enable 2-Step Verification in Google Account
2. Generate App Password: Security → App Passwords
3. Use generated password in `SMTP_PASSWORD`

---

## 📊 Database Collections Summary

| Collection | Documents | Purpose |
|------------|-----------|---------|
| superadmins | 1+ | Store super admin accounts |
| vendors | Many | Store vendor business profiles |
| services | Many | Store vendor services catalog |
| pricings | Many | Store pricing plans for services |
| leads | Many | Store customer inquiries |

### Relationships:
```
SuperAdmin (1) ──approves──→ (Many) Vendors
Vendor (1) ──has──→ (Many) Services
Service (1) ──has──→ (Many) Pricing Plans
Vendor (1) ──assigned to──→ (Many) Leads
```

---

## 🎯 Key Business Rules

1. **Vendor Registration:**
   - Must accept terms & conditions
   - Email verification required
   - Status starts as "pending"

2. **Vendor Approval:**
   - Only Super Admin can approve/reject
   - Approval triggers email notification
   - Only approved vendors can create services/pricing

3. **Service Creation:**
   - Only approved vendors can create
   - Must belong to vendor's business type
   - Can be updated/deleted only by owner

4. **Pricing Plans:**
   - Must be linked to vendor's own service
   - Cannot create pricing for other vendor's services
   - Supports discounts and additional charges

5. **Lead Management:**
   - Can be assigned to any approved vendor
   - Status progression: new → contacted → qualified → converted/lost
   - Notes can be added by Super Admin

6. **Authentication:**
   - JWT tokens expire in 7 days (configurable)
   - Separate login endpoints for Super Admin and Vendor
   - Token required for all protected routes

---

## 📞 API Testing Tools

### Recommended Tools:
1. **Postman** - Full-featured API client
2. **Thunder Client** (VS Code Extension) - Lightweight alternative
3. **Insomnia** - REST API client
4. **cURL** - Command-line testing

### Sample cURL Commands:

```bash
# Super Admin Login
curl -X POST http://localhost:5000/api/superadmin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@partyadda.com","password":"admin123"}'

# Get Vendors (with token)
curl -X GET http://localhost:5000/api/superadmin/vendors \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Vendor Signup
curl -X POST http://localhost:5000/api/vendor/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "businessName":"Test Caterers",
    "ownerName":"John Doe",
    "email":"john@test.com",
    "password":"pass123",
    "phone":"9876543210",
    "businessType":"catering",
    "termsAccepted":true
  }'
```

---

## 📝 Notes

1. **Password Security:** All passwords are hashed using bcryptjs before storage
2. **Email Service:** Uses Nodemailer with SMTP (Gmail/SendGrid/etc)
3. **Token Expiry:** Default 7 days, configurable in .env
4. **Database:** MongoDB with Mongoose ODM
5. **CORS:** Enabled for all origins (configure for production)

---

## 🔒 Security Considerations

1. **Never commit .env file** - Contains sensitive credentials
2. **Use strong JWT_SECRET** - Minimum 32 characters
3. **Enable HTTPS in production** - Secure data transmission
4. **Rate limiting** - Consider adding rate limiting middleware
5. **Input sanitization** - Already using express-validator
6. **Password policy** - Minimum 6 characters (can be increased)

---

## 📦 Project File Structure

```
party adda/
├── config/
│   └── database.js                 # MongoDB connection
│
├── controllers/
│   ├── superAdminAuthController.js      # Super admin login
│   ├── superAdminVendorController.js    # Vendor management
│   ├── superAdminLeadController.js      # Lead management
│   ├── superAdminPricingController.js   # Pricing management
│   ├── vendorAuthController.js          # Vendor auth
│   ├── vendorServiceController.js       # Service CRUD
│   └── vendorPricingController.js       # Pricing CRUD
│
├── middleware/
│   └── auth.js                     # JWT & role-based auth
│
├── models/
│   ├── SuperAdmin.js               # Super admin schema
│   ├── Vendor.js                   # Vendor schema
│   ├── Service.js                  # Service schema
│   ├── Pricing.js                  # Pricing schema
│   └── Lead.js                     # Lead schema
│
├── routes/
│   ├── superAdminAuthRoutes.js
│   ├── superAdminVendorRoutes.js
│   ├── superAdminLeadRoutes.js
│   ├── superAdminPricingRoutes.js
│   ├── vendorAuthRoutes.js
│   ├── vendorServiceRoutes.js
│   └── vendorPricingRoutes.js
│
├── seeders/
│   ├── createSuperAdmin.js         # Create first admin
│   └── seedDummyData.js            # Sample data
│
├── utils/
│   ├── emailService.js             # Email functions
│   └── generateToken.js            # JWT generation
│
├── .env                            # Environment variables
├── .env.example                    # Env template
├── .gitignore                      # Git ignore rules
├── package.json                    # Dependencies
├── server.js                       # Main server file
└── README.md                       # Documentation
```

---

## 🎓 Summary

**Party Adda Backend** provides:
- Complete vendor management system
- Role-based access control
- Email verification & notifications
- Service & pricing catalog
- Lead tracking & assignment
- RESTful API architecture
- JWT authentication
- MongoDB database

**Total Endpoints:** 34
- Super Admin: 19 endpoints
- Vendor: 15 endpoints

**Total Models:** 5
- SuperAdmin, Vendor, Service, Pricing, Lead

---

**Developed for Party Adda Platform**  
**Version:** 1.0.0  
**Last Updated:** December 2024
