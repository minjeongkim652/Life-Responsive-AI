// server/models/Contact.js

const mongoose = require('mongoose');

const ContactSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        birthdate: { type: String },
        postcode: { type: String },
        address: { type: String },
        detailAddress: { type: String },
        phone: { type: String },
        status: { type: String, enum: ['정상', '주의', '위험'], default: '정상' },
        guardian: {
            name: { type: String },
            relationship: { type: String },
            phone: { type: String },
        },
        notes: { type: String },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Contact', ContactSchema);
