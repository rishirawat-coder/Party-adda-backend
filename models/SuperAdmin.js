const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const superAdminSchema = new mongoose.Schema({

    name: {
      type: String,
      required: [true, 'Please provide name'],
       trim: true
    },

    email: {
         type: String,
        required: [true, 'Please provide email'],
          unique: true,
         lowercase: true,
          trim: true
    },
    password: {
        type: String,
        required: [true, 'Please provide password'],
        minlength: 6,
        select: false
    },
    role: {
        type: String,
        default: 'superadmin',
        enum: ['superadmin']
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Hash password before saving
superAdminSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Match password
superAdminSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('SuperAdmin', superAdminSchema);
