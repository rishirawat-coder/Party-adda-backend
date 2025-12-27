# 📚 Swagger API Documentation Setup

## ✅ Swagger Successfully Integrated!

Aapke Party Adda backend mein **Swagger UI** interactive documentation add ho gayi hai! 🎉

---

## 🌐 Access Swagger Documentation

### **URL:** `http://localhost:5000/api-docs`

Server start karne ke baad browser mein yeh URL kholo:

```
http://localhost:5000/api-docs
```

---

## 🚀 How to Use Swagger

### 1. **Server Start Karo**

```bash
npm run dev
```

Server start hone par ye message dikhega:
```
🚀 Server is running on port 5000
📝 Environment: development
🌐 API URL: http://localhost:5000
📚 API Documentation: http://localhost:5000/api-docs
```

### 2. **Swagger UI Open Karo**

Browser mein jao: `http://localhost:5000/api-docs`

Aapko beautiful interactive API documentation dikhegi with all endpoints!

---

## 🔐 Testing APIs with Authentication

### **Login First:**

1. **Super Admin Login:**
   - Endpoint: `POST /api/superadmin/auth/login`
   - Try it out!
   - Enter credentials:
     ```json
     {
       "email": "admin@partyadda.com",
       "password": "admin123"
     }
     ```
   - Execute button dabao
   - Response mein `token` copy karo

2. **Vendor Login:**
   - Endpoint: `POST /api/vendor/auth/login`
   - Login with vendor credentials
   - Token copy karo

### **Authorize in Swagger:**

1. Page ke top right corner mein **"Authorize"** button par click karo 🔓
2. Bearer token field mein paste karo: `your_token_here` (without "Bearer ")
3. **Authorize** button click karo
4. Ab sare protected endpoints test kar sakte ho! ✅

---

## 📋 Available Sections in Swagger

### 🔵 **Super Admin - Auth**
- POST `/api/superadmin/auth/login` - Login
- GET `/api/superadmin/auth/profile` - Get Profile

### 🔵 **Super Admin - Vendors**
- GET `/api/superadmin/vendors` - Get all vendors
- GET `/api/superadmin/vendors/{id}` - Get vendor by ID
- PUT `/api/superadmin/vendors/{id}/approve` - Approve vendor
- PUT `/api/superadmin/vendors/{id}/reject` - Reject vendor
- PUT `/api/superadmin/vendors/{id}/deactivate` - Deactivate vendor
- PUT `/api/superadmin/vendors/{id}/activate` - Activate vendor

### 🔵 **Super Admin - Leads**
- GET `/api/superadmin/leads/stats` - Get lead statistics
- GET `/api/superadmin/leads` - Get all leads
- GET `/api/superadmin/leads/{id}` - Get lead by ID
- PUT `/api/superadmin/leads/{id}/assign` - Assign lead
- PUT `/api/superadmin/leads/{id}/status` - Update status
- POST `/api/superadmin/leads/{id}/notes` - Add note

### 🔵 **Super Admin - Pricing**
- GET `/api/superadmin/pricing` - Get all pricing
- POST `/api/superadmin/pricing` - Create pricing
- GET `/api/superadmin/pricing/{id}` - Get by ID
- PUT `/api/superadmin/pricing/{id}` - Update pricing
- DELETE `/api/superadmin/pricing/{id}` - Delete pricing

### 🟢 **Vendor - Auth**
- POST `/api/vendor/auth/signup` - Register
- GET `/api/vendor/auth/verify-email/{token}` - Verify email
- POST `/api/vendor/auth/login` - Login
- GET `/api/vendor/auth/profile` - Get profile
- PUT `/api/vendor/auth/profile` - Update profile

### 🟢 **Vendor - Services**
- GET `/api/vendor/services` - Get all services
- POST `/api/vendor/services` - Create service (approved only)
- GET `/api/vendor/services/{id}` - Get by ID
- PUT `/api/vendor/services/{id}` - Update service
- DELETE `/api/vendor/services/{id}` - Delete service

### 🟢 **Vendor - Pricing**
- GET `/api/vendor/pricing` - Get all pricing
- POST `/api/vendor/pricing` - Create pricing (approved only)
- GET `/api/vendor/pricing/{id}` - Get by ID
- PUT `/api/vendor/pricing/{id}` - Update pricing
- DELETE `/api/vendor/pricing/{id}` - Delete pricing

---

## 🎯 Swagger Features

### ✅ **Interactive Testing**
- Directly test APIs from browser
- No need for Postman!
- Real-time request/response

### ✅ **Auto-Generated Documentation**
- Automatically updated jab routes change ho
- Complete request/response examples
- Schema definitions

### ✅ **Authentication Support**
- Built-in JWT token authorization
- Lock icon (🔒) shows protected endpoints
- Easy token management

### ✅ **Try It Out**
- Click "Try it out" button
- Fill request body
- Click "Execute"
- See real response!

---

## 📝 Example Workflow

### **Test Vendor Signup Flow:**

1. **Open Swagger:** `http://localhost:5000/api-docs`

2. **Signup Vendor:**
   - Go to: `POST /api/vendor/auth/signup`
   - Click "Try it out"
   - Fill details:
     ```json
     {
       "businessName": "Test Business",
       "ownerName": "Your Name",
       "email": "test@example.com",
       "password": "password123",
       "phone": "9876543210",
       "businessType": "decoration",
       "termsAccepted": true
     }
     ```
   - Click "Execute"
   - See response with token!

3. **Login:**
   - Go to: `POST /api/vendor/auth/login`
   - Enter email & password
   - Get token

4. **Authorize:**
   - Click "Authorize" button (top right)
   - Paste token
   - Click "Authorize"

5. **Test Protected Endpoints:**
   - Try: `GET /api/vendor/auth/profile`
   - Automatically uses your token! ✅

---

## 🔧 Configuration

### Swagger config location:
```
config/swagger.js
```

### Routes with Swagger annotations:
```
routes/superAdminAuthRoutes.js
routes/vendorAuthRoutes.js
routes/vendorServiceRoutes.js
routes/vendorPricingRoutes.js
```

---

## 🎨 Customization

Swagger UI customized hai with:
- ✅ Custom title: "Party Adda API Docs"
- ✅ Topbar hidden for clean look
- ✅ Bearer auth configured
- ✅ Multiple servers (dev/prod)
- ✅ Organized tags

---

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| `config/swagger.js` | Swagger configuration |
| `server.js` | Swagger UI integration |
| `routes/*.js` | API annotations |
| `SWAGGER.md` | This guide |

---

## 🐛 Troubleshooting

### **Swagger page not loading?**
```bash
# Make sure server is running
npm run dev

# Check URL
http://localhost:5000/api-docs
```

### **"Authorize" not working?**
- Make sure token is valid
- Login again to get fresh token
- Don't add "Bearer " prefix, just paste token

### **Endpoints not showing?**
```bash
# Restart server
npm run dev
```

---

## 💡 Tips

1. **Best Practice:** Always test APIs in Swagger first before frontend integration
2. **Token Management:** Swagger saves your token for the session
3. **Multiple Environments:** Switch between dev/prod in server dropdown
4. **Export:** Swagger spec available at `/api-docs.json`

---

## 🎉 Enjoy Interactive API Testing!

Ab aap easily sare APIs test kar sakte ho without Postman! 🚀

**Happy Testing! 🎊**
