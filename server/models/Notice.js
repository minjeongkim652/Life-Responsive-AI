// server/models/Notice.js

const mongoose = require('mongoose');
const { getNextSequence } = require('./Counter');

const NoticeSchema = new mongoose.Schema({
    id: { type: Number, unique: true },
    title: { type: String, required: true },
    content: { type: String, required: true },
    author: { type: String, required: true },
    date: { type: Date, default: Date.now }
});

// Add a pre-save hook to auto-increment the id
NoticeSchema.pre('save', async function(next) {
    if (this.isNew) {
        try {
            this.id = await getNextSequence('notice_id');
            next();
        } catch (error) {
            next(error);
        }
    }
});

const Notice = mongoose.model('Notice', NoticeSchema);

module.exports = Notice;
