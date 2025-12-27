const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Vendor = require('../models/Vendor');
const Service = require('../models/Service');
const Pricing = require('../models/Pricing');
const Lead = require('../models/Lead');
const connectDB = require('../config/database');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const createDummyData = async () => {
    try {
        console.log('🌱 Seeding dummy data...\n');

        // Create dummy vendors
        const vendors = await Vendor.create([
            {
                businessName: 'Dream Decorators',
                ownerName: 'Rajesh Kumar',
                email: 'rajesh@dreamdecorators.com',
                password: 'vendor123',
                phone: '9876543210',
                profile: {
                    businessType: 'decoration',
                    description: 'Premium wedding and event decoration services',
                    address: {
                        street: '123 MG Road',
                        city: 'Mumbai',
                        state: 'Maharashtra',
                        pincode: '400001'
                    },
                    gstNumber: '27AABCU9603R1ZM'
                },
                status: 'approved',
                emailVerified: true,
                termsAccepted: true,
                termsAcceptedAt: new Date()
            },
            {
                businessName: 'Tasty Caterers',
                ownerName: 'Priya Sharma',
                email: 'priya@tastycaterers.com',
                password: 'vendor123',
                phone: '9876543211',
                profile: {
                    businessType: 'catering',
                    description: 'Multi-cuisine catering for all events',
                    address: {
                        street: '456 Park Street',
                        city: 'Delhi',
                        state: 'Delhi',
                        pincode: '110001'
                    }
                },
                status: 'pending',
                emailVerified: true,
                termsAccepted: true,
                termsAcceptedAt: new Date()
            },
            {
                businessName: 'Picture Perfect Studios',
                ownerName: 'Amit Verma',
                email: 'amit@pictureperfect.com',
                password: 'vendor123',
                phone: '9876543212',
                profile: {
                    businessType: 'photography',
                    description: 'Professional photography and videography',
                    address: {
                        street: '789 Brigade Road',
                        city: 'Bangalore',
                        state: 'Karnataka',
                        pincode: '560001'
                    }
                },
                status: 'approved',
                emailVerified: true,
                termsAccepted: true,
                termsAcceptedAt: new Date()
            }
        ]);

        console.log(`✅ Created ${vendors.length} vendors`);

        // Create services for approved vendors
        const approvedVendors = vendors.filter(v => v.status === 'approved');
        const services = [];

        for (const vendor of approvedVendors) {
            const vendorServices = await Service.create([
                {
                    vendor: vendor._id,
                    serviceName: `${vendor.profile.businessType} - Basic Package`,
                    category: vendor.profile.businessType,
                    description: `Basic ${vendor.profile.businessType} package for small events`,
                    features: ['Feature 1', 'Feature 2', 'Feature 3'],
                    availability: true
                },
                {
                    vendor: vendor._id,
                    serviceName: `${vendor.profile.businessType} - Premium Package`,
                    category: vendor.profile.businessType,
                    description: `Premium ${vendor.profile.businessType} package for large events`,
                    features: ['All Basic Features', 'Premium Feature 1', 'Premium Feature 2', '24/7 Support'],
                    availability: true
                }
            ]);
            services.push(...vendorServices);
        }

        console.log(`✅ Created ${services.length} services`);

        // Create pricing plans
        const pricingPlans = [];
        for (const service of services) {
            const pricing = await Pricing.create({
                vendor: service.vendor,
                service: service._id,
                planName: service.serviceName,
                planType: service.serviceName.includes('Premium') ? 'premium' : 'basic',
                price: service.serviceName.includes('Premium') ? 75000 : 35000,
                currency: 'INR',
                duration: {
                    value: 1,
                    unit: 'event'
                },
                maxGuests: service.serviceName.includes('Premium') ? 500 : 200,
                includedFeatures: service.features,
                termsAndConditions: ['50% advance payment required', 'Cancellation 7 days prior'],
                isActive: true
            });
            pricingPlans.push(pricing);
        }

        console.log(`✅ Created ${pricingPlans.length} pricing plans`);

        // Create dummy leads
        const leads = await Lead.create([
            {
                customerName: 'Sneha & Rahul',
                email: 'sneha.rahul@gmail.com',
                phone: '9123456780',
                eventType: 'wedding',
                eventDate: new Date('2024-06-15'),
                guestCount: 300,
                budget: {
                    min: 50000,
                    max: 100000
                },
                location: {
                    city: 'Mumbai',
                    state: 'Maharashtra',
                    pincode: '400050'
                },
                serviceRequired: 'multiple',
                message: 'Looking for complete wedding package',
                status: 'new',
                source: 'website'
            },
            {
                customerName: 'Rohit Mehta',
                email: 'rohit.m@company.com',
                phone: '9123456781',
                eventType: 'corporate',
                eventDate: new Date('2024-05-20'),
                guestCount: 150,
                budget: {
                    min: 30000,
                    max: 50000
                },
                location: {
                    city: 'Bangalore',
                    state: 'Karnataka',
                    pincode: '560100'
                },
                serviceRequired: 'catering',
                message: 'Corporate event catering needed',
                status: 'contacted',
                source: 'referral'
            },
            {
                customerName: 'Anjali Singh',
                email: 'anjali.birthday@gmail.com',
                phone: '9123456782',
                eventType: 'birthday',
                eventDate: new Date('2024-04-10'),
                guestCount: 80,
                budget: {
                    min: 15000,
                    max: 25000
                },
                location: {
                    city: 'Delhi',
                    state: 'Delhi',
                    pincode: '110021'
                },
                serviceRequired: 'decoration',
                message: 'Birthday party decoration',
                status: 'new',
                source: 'social-media'
            }
        ]);

        console.log(`✅ Created ${leads.length} leads`);

        console.log('\n🎉 Dummy data seeded successfully!\n');
        console.log('📊 Summary:');
        console.log(`   - Vendors: ${vendors.length}`);
        console.log(`   - Services: ${services.length}`);
        console.log(`   - Pricing Plans: ${pricingPlans.length}`);
        console.log(`   - Leads: ${leads.length}\n`);

        console.log('🔐 Vendor Login Credentials:');
        vendors.forEach(v => {
            console.log(`   Email: ${v.email} | Password: vendor123 | Status: ${v.status}`);
        });
        console.log('');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding data:', error.message);
        process.exit(1);
    }
};

// Run seeder
createDummyData();
