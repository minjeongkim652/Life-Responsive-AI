const { getDB } = require('../db/database');

// Helper for auto-incrementing IDs
async function getNextSequence(name) {
    const db = getDB();
    const result = await db.collection('counters').findOneAndUpdate(
        { _id: name },
        { $inc: { seq: 1 } },
        { returnDocument: 'after', upsert: true }
    );
    // In Node.js driver v4+, the result is in the 'value' property.
    // For older versions, it might be directly on the result. Adjust if necessary.
    return result.value ? result.value.seq : result.seq;
}

const getAllNotices = async (req, res) => {
    const { search_type = 'all', search_query = '' } = req.query;
    const page = parseInt(req.query.page || '1', 10);
    const ITEMS_PER_PAGE = 10;

    let query = {};
    if (search_query) {
        const regex = { $regex: search_query, $options: 'i' };
        if (search_type === 'title') query = { title: regex };
        else if (search_type === 'content') query = { content: regex };
        else query = { $or: [{ title: regex }, { content: regex }] };
    }

    try {
        const db = getDB();
        const total_items = await db.collection('notices').countDocuments(query);
        const total_pages = Math.ceil(total_items / ITEMS_PER_PAGE);
        const skip = (page - 1) * ITEMS_PER_PAGE;

        const notices = await db.collection('notices').find(query).sort({ id: -1 }).skip(skip).limit(ITEMS_PER_PAGE).toArray();
        
        res.json({
            notices,
            total_items,
            total_pages,
            current_page: page,
        });
    } catch (error) {
        console.error("Error fetching notices:", error);
        res.status(500).json({ message: "Error fetching notices" });
    }
};

const getNoticeById = async (req, res) => {
    try {
        const noticeId = parseInt(req.params.id, 10);
        if (isNaN(noticeId)) {
            return res.status(400).json({ message: "Invalid notice ID" });
        }
        const db = getDB();
        const notice = await db.collection('notices').findOne({ id: noticeId });
        if (!notice) {
            return res.status(404).json({ message: "Notice not found" });
        }
        res.json(notice);
    } catch (error) {
        console.error("Error fetching notice detail:", error);
        res.status(500).json({ message: "Error fetching notice detail" });
    }
};

const createNotice = async (req, res) => {
    const { title, content } = req.body;
    if (!title || !content) {
        return res.status(400).json({ message: 'Title and content are required.' });
    }

    try {
        const noticeId = await getNextSequence('notice_id');
        const newNotice = {
            id: noticeId,
            title,
            content,
            author: req.session.username,
            date: new Date().toISOString().slice(0, 10) // YYYY-MM-DD
        };
        const db = getDB();
        await db.collection('notices').insertOne(newNotice);
        res.status(201).json(newNotice);
    } catch (error) {
        console.error("Error writing notice:", error);
        res.status(500).json({ message: 'Error creating notice.' });
    }
};

module.exports = {
    getAllNotices,
    getNoticeById,
    createNotice
};
