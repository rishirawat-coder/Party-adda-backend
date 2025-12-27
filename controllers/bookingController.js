const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Lead = require('../models/Lead');
const Service = require('../models/Service');
const Pricing = require('../models/Pricing');

const createVendorBooking = async (req, res) => {
    try {
        const { leadId, service, pricing, amount, currency } = req.body;

        if (!service && !pricing) {
            return res.status(400).json({ success: false, message: 'Service or pricing is required' });
        }
        if (!mongoose.Types.ObjectId.isValid(leadId)) {
            return res.status(400).json({ success: false, message: 'Invalid lead id' });
        }
        if (service && !mongoose.Types.ObjectId.isValid(service)) {
            return res.status(400).json({ success: false, message: 'Invalid service id' });
        }
        if (pricing && !mongoose.Types.ObjectId.isValid(pricing)) {
            return res.status(400).json({ success: false, message: 'Invalid pricing id' });
        }

        const lead = await Lead.findById(leadId);
        if (!lead) {
            return res.status(404).json({ success: false, message: 'Lead not found' });
        }
        if (!lead.assignedTo || String(lead.assignedTo) !== String(req.user.id)) {
            return res.status(403).json({ success: false, message: 'Lead is not assigned to you' });
        }

        let pricingDoc = null;
        if (pricing) {
            pricingDoc = await Pricing.findOne({ _id: pricing, vendor: req.user.id });
            if (!pricingDoc) {
                return res.status(404).json({ success: false, message: 'Pricing plan not found' });
            }
        }

        if (service) {
            const serviceDoc = await Service.findOne({ _id: service, vendor: req.user.id });
            if (!serviceDoc) {
                return res.status(404).json({ success: false, message: 'Service not found' });
            }
        } else if (pricingDoc) {
            const serviceDoc = await Service.findOne({ _id: pricingDoc.service, vendor: req.user.id });
            if (!serviceDoc) {
                return res.status(404).json({ success: false, message: 'Service not found' });
            }
        }

        const resolvedAmount = typeof amount === 'number' ? amount : pricingDoc?.price;
        if (typeof resolvedAmount !== 'number' || Number.isNaN(resolvedAmount) || resolvedAmount <= 0) {
            return res.status(400).json({ success: false, message: 'Amount is required' });
        }

        const booking = await Booking.create({
            lead: lead._id,
            vendor: req.user.id,
            service: service || pricingDoc?.service,
            pricing: pricing || undefined,
            customer: {
                name: lead.customerName,
                email: lead.email,
                phone: lead.phone
            },
            event: {
                eventType: lead.eventType,
                eventDate: lead.eventDate,
                guestCount: lead.guestCount,
                location: {
                    city: lead.location?.city,
                    state: lead.location?.state,
                    pincode: lead.location?.pincode
                }
            },
            amount: resolvedAmount,
            currency: typeof currency === 'string' && currency.trim() ? currency.trim() : (pricingDoc?.currency || 'INR')
        });

        lead.status = 'qualified';
        await lead.save();

        return res.status(201).json({
            success: true,
            message: 'Booking created successfully',
            data: booking
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getVendorBookings = async (req, res) => {
    try {
        const { status, paymentStatus, page = 1, limit = 10 } = req.query;
        const filter = { vendor: req.user.id };
        if (status) filter.status = status;
        if (paymentStatus) filter.paymentStatus = paymentStatus;

        const bookings = await Booking.find(filter)
            .populate('lead')
            .populate('service')
            .populate('pricing')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await Booking.countDocuments(filter);

        return res.status(200).json({
            success: true,
            data: bookings,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            total: count
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getVendorBookingById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid booking id' });
        }

        const booking = await Booking.findOne({ _id: req.params.id, vendor: req.user.id })
            .populate('lead')
            .populate('service')
            .populate('pricing');

        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found' });
        }

        return res.status(200).json({ success: true, data: booking });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const updateVendorBookingStatus = async (req, res) => {
    try {
        const { status } = req.body;
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid booking id' });
        }
        if (typeof status !== 'string' || !status.trim()) {
            return res.status(400).json({ success: false, message: 'Status is required' });
        }

        const normalizedStatus = status.trim();
        const allowedStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];
        if (!allowedStatuses.includes(normalizedStatus)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }

        const booking = await Booking.findOne({ _id: req.params.id, vendor: req.user.id });
        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found' });
        }

        booking.status = normalizedStatus;
        await booking.save();

        return res.status(200).json({
            success: true,
            message: 'Booking status updated',
            data: booking
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getBookingPublicById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid booking id' });
        }

        const booking = await Booking.findById(req.params.id).select('-vendor -lead -__v');
        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found' });
        }

        return res.status(200).json({ success: true, data: booking });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const dummyPayBooking = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid booking id' });
        }

        const { amount, payerEmail, reference } = req.body;
        const booking = await Booking.findById(req.params.id);
        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found' });
        }
        if (req.user && req.user.role === 'vendor' && String(booking.vendor) !== String(req.user.id)) {
            return res.status(403).json({ success: false, message: 'Booking does not belong to you' });
        }
        if (booking.paymentStatus === 'paid') {
            return res.status(200).json({ success: true, message: 'Booking already paid', data: booking });
        }
        if (typeof amount !== 'number' || Number.isNaN(amount) || amount <= 0) {
            return res.status(400).json({ success: false, message: 'Valid amount is required' });
        }
        if (amount !== booking.amount) {
            return res.status(400).json({ success: false, message: 'Amount mismatch' });
        }
        if (typeof payerEmail === 'string' && payerEmail.trim()) {
            const normalized = payerEmail.trim().toLowerCase();
            const expected = typeof booking.customer?.email === 'string' ? booking.customer.email.trim().toLowerCase() : '';
            if (expected && normalized !== expected) {
                return res.status(400).json({ success: false, message: 'Payer email mismatch' });
            }
        }

        const generatedRef = `DUMMY-${Date.now()}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

        booking.paymentStatus = 'paid';
        if (booking.status === 'pending') booking.status = 'confirmed';
        booking.payment = {
            method: 'dummy',
            reference: typeof reference === 'string' && reference.trim() ? reference.trim() : generatedRef,
            amountPaid: amount,
            paidAt: new Date()
        };

        await booking.save();

        const lead = await Lead.findById(booking.lead);
        if (lead) {
            lead.status = 'converted';
            await lead.save();
        }

        return res.status(200).json({
            success: true,
            message: 'Payment successful',
            data: booking
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    createVendorBooking,
    getVendorBookings,
    getVendorBookingById,
    updateVendorBookingStatus,
    getBookingPublicById,
    dummyPayBooking
};
