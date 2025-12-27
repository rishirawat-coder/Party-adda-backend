const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Party Adda API Documentation',
            version: '1.0.0',
            description: 'Complete API documentation for Party Adda - Vendor Management System',
            contact: {
                name: 'Party Adda Support',
                email: 'support@partyadda.com'
            }
        },
        servers: [
            {
                url: '/',
                description: 'Current server'
            },
            {
                url: 'https://api.partyadda.com',
                description: 'Production server'
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    description: 'Enter your JWT token'
                }
            },
            schemas: {
                // Super Admin Login
                SuperAdminLogin: {
                    type: 'object',
                    required: ['email', 'password'],
                    properties: {
                        email: {
                            type: 'string',
                            format: 'email',
                            example: 'admin@partyadda.com'
                        },
                        password: {
                            type: 'string',
                            format: 'password',
                            example: 'admin123'
                        }
                    }
                },

                // Vendor Signup
                VendorSignup: {
                    type: 'object',
                    required: ['businessName', 'ownerName', 'email', 'password', 'phone', 'businessType', 'termsAccepted'],
                    properties: {
                        businessName: {
                            type: 'string',
                            example: 'Dream Decorators'
                        },
                        ownerName: {
                            type: 'string',
                            example: 'Rajesh Kumar'
                        },
                        email: {
                            type: 'string',
                            format: 'email',
                            example: 'rajesh@dreamdecorators.com'
                        },
                        password: {
                            type: 'string',
                            format: 'password',
                            example: 'secure123'
                        },
                        phone: {
                            type: 'string',
                            example: '9876543210'
                        },
                        businessType: {
                            type: 'string',
                            enum: ['catering', 'decoration', 'photography', 'venue', 'dj', 'other'],
                            example: 'decoration'
                        },
                        termsAccepted: {
                            type: 'boolean',
                            example: true
                        }
                    }
                },

                // Vendor Login
                VendorLogin: {
                    type: 'object',
                    required: ['email', 'password'],
                    properties: {
                        email: {
                            type: 'string',
                            format: 'email',
                            example: 'rajesh@dreamdecorators.com'
                        },
                        password: {
                            type: 'string',
                            format: 'password',
                            example: 'secure123'
                        }
                    }
                },

                // Service Schema
                ServiceCreate: {
                    type: 'object',
                    required: ['serviceName', 'category', 'description'],
                    properties: {
                        serviceName: {
                            type: 'string',
                            example: 'Wedding Decoration Premium'
                        },
                        category: {
                            type: 'string',
                            enum: ['catering', 'decoration', 'photography', 'venue', 'dj', 'other'],
                            example: 'decoration'
                        },
                        description: {
                            type: 'string',
                            example: 'Complete wedding decoration package with premium materials'
                        },
                        features: {
                            type: 'array',
                            items: {
                                type: 'string'
                            },
                            example: ['Stage Decoration', 'Hall Decoration', 'Lighting Setup']
                        },
                        availability: {
                            type: 'boolean',
                            example: true
                        },
                        minBookingDays: {
                            type: 'number',
                            example: 3
                        },
                        cancellationPolicy: {
                            type: 'string',
                            example: 'Cancellation allowed up to 7 days before event'
                        }
                    }
                },

                // Pricing Schema
                PricingCreate: {
                    type: 'object',
                    required: ['service', 'planName', 'price'],
                    properties: {
                        service: {
                            type: 'string',
                            example: '6584c9d0e1f2a3b4c5d6e7f8'
                        },
                        planName: {
                            type: 'string',
                            example: 'Premium Wedding Package'
                        },
                        planType: {
                            type: 'string',
                            enum: ['basic', 'standard', 'premium', 'custom'],
                            example: 'premium'
                        },
                        price: {
                            type: 'number',
                            example: 75000
                        },
                        currency: {
                            type: 'string',
                            example: 'INR'
                        },
                        duration: {
                            type: 'object',
                            properties: {
                                value: {
                                    type: 'number',
                                    example: 1
                                },
                                unit: {
                                    type: 'string',
                                    enum: ['hour', 'day', 'event', 'person'],
                                    example: 'event'
                                }
                            }
                        },
                        maxGuests: {
                            type: 'number',
                            example: 300
                        },
                        includedFeatures: {
                            type: 'array',
                            items: {
                                type: 'string'
                            },
                            example: ['Full venue decoration', 'Stage setup', 'Lighting']
                        },
                        termsAndConditions: {
                            type: 'array',
                            items: {
                                type: 'string'
                            },
                            example: ['50% advance payment required']
                        }
                    }
                },

                // Public Lead Create
                LeadCreate: {
                    type: 'object',
                    required: ['customerName', 'email', 'phone', 'eventType', 'eventDate', 'guestCount', 'serviceRequired'],
                    properties: {
                        customerName: { type: 'string', example: 'Amit Sharma' },
                        email: { type: 'string', format: 'email', example: 'amit@example.com' },
                        phone: { type: 'string', example: '9876543210' },
                        eventType: {
                            type: 'string',
                            enum: ['wedding', 'birthday', 'corporate', 'anniversary', 'other'],
                            example: 'birthday'
                        },
                        eventDate: { type: 'string', format: 'date-time', example: '2026-01-15T00:00:00.000Z' },
                        guestCount: { type: 'number', example: 120 },
                        budget: {
                            type: 'object',
                            properties: {
                                min: { type: 'number', example: 30000 },
                                max: { type: 'number', example: 80000 },
                                currency: { type: 'string', example: 'INR' }
                            }
                        },
                        location: {
                            type: 'object',
                            properties: {
                                city: { type: 'string', example: 'Jaipur' },
                                state: { type: 'string', example: 'Rajasthan' },
                                pincode: { type: 'string', example: '302001' }
                            }
                        },
                        serviceRequired: {
                            type: 'string',
                            enum: ['catering', 'decoration', 'photography', 'venue', 'dj', 'multiple'],
                            example: 'decoration'
                        },
                        message: { type: 'string', example: 'Need premium decoration with flowers' },
                        source: {
                            type: 'string',
                            enum: ['website', 'referral', 'social-media', 'advertisement', 'other'],
                            example: 'website'
                        }
                    }
                },

                // Vendor Booking Create
                BookingCreate: {
                    type: 'object',
                    required: ['leadId'],
                    properties: {
                        leadId: { type: 'string', example: '6584c9d0e1f2a3b4c5d6e7f8' },
                        service: { type: 'string', example: '6584c9d0e1f2a3b4c5d6e7f8' },
                        pricing: { type: 'string', example: '6584c9d0e1f2a3b4c5d6e7f8' },
                        amount: { type: 'number', example: 75000 },
                        currency: { type: 'string', example: 'INR' }
                    }
                },

                // Dummy Payment
                DummyPayment: {
                    type: 'object',
                    required: ['amount'],
                    properties: {
                        amount: { type: 'number', example: 75000 },
                        payerEmail: { type: 'string', format: 'email', example: 'amit@example.com' },
                        reference: { type: 'string', example: 'DUMMY-123456' }
                    }
                },

                // Error Response
                Error: {
                    type: 'object',
                    properties: {
                        success: {
                            type: 'boolean',
                            example: false
                        },
                        message: {
                            type: 'string',
                            example: 'Error message here'
                        }
                    }
                },

                // Success Response
                Success: {
                    type: 'object',
                    properties: {
                        success: {
                            type: 'boolean',
                            example: true
                        },
                        message: {
                            type: 'string',
                            example: 'Operation successful'
                        },
                        data: {
                            type: 'object'
                        }
                    }
                }
            }
        },
        tags: [
            {
                name: 'Super Admin - Auth',
                description: 'Super Admin authentication endpoints'
            },
            {
                name: 'Super Admin - Vendors',
                description: 'Vendor management by Super Admin'
            },
            {
                name: 'Super Admin - Leads',
                description: 'Lead management by Super Admin'
            },
            {
                name: 'Super Admin - Pricing',
                description: 'Pricing management by Super Admin'
            },
            {
                name: 'Vendor - Auth',
                description: 'Vendor authentication endpoints'
            },
            {
                name: 'Vendor - Services',
                description: 'Service management by Vendor'
            },
            {
                name: 'Vendor - Pricing',
                description: 'Pricing management by Vendor'
            },
            {
                name: 'Public - Leads',
                description: 'Public lead creation endpoints'
            },
            {
                name: 'Vendor - Leads',
                description: 'Lead handling for Vendors'
            },
            {
                name: 'Vendor - Bookings',
                description: 'Booking management by Vendor'
            },
            {
                name: 'Public - Bookings',
                description: 'Public booking details and dummy payment'
            }
        ]
    },
    apis: ['./routes/*.js', './server.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
