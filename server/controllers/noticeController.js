// server/controllers/noticeController.js

const Notice = require('../models/Notice');

// 공지사항 목록 가져오기 (검색 및 페이지네이션 포함)
exports.getAllNotices = async (req, res) => {
    try {
        const { search_type = 'all', search_query = '', page = 1 } = req.query;
        const limit = 10; // 페이지당 게시글 수
        const skip = (parseInt(page) - 1) * limit;

        let query = {};
        if (search_query) {
            const regex = { $regex: search_query, $options: 'i' };
            if (search_type === 'title') {
                query = { title: regex };
            } else if (search_type === 'content') {
                query = { content: regex };
            } else {
                // 'all'
                query = { $or: [{ title: regex }, { content: regex }] };
            }
        }

        const notices = await Notice.find(query)
            .sort({ id: -1 }) // 최신순
            .skip(skip)
            .limit(limit);

        const total_notices_count = await Notice.countDocuments(query);
        const total_pages = Math.ceil(total_notices_count / limit);

        // 전체 공지사항 수
        const total_all_notices = await Notice.countDocuments({});

        res.json({
            notices,
            total: total_all_notices,
            current_page: parseInt(page),
            total_pages,
        });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// 공지사항 상세 보기
exports.getNoticeById = async (req, res) => {
    try {
        const notice = await Notice.findOne({ id: parseInt(req.params.notice_id, 10) });
        if (!notice) {
            return res.status(404).json({ message: 'Notice not found' });
        }
        res.json(notice);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// 공지사항 작성
exports.createNotice = async (req, res) => {
    const { title, content } = req.body;

    if (!title || !content) {
        return res.status(400).json({ message: '제목과 내용을 모두 입력해주세요.' });
    }

    try {
        const newNotice = new Notice({
            title,
            content,
            author: req.user.username, // authMiddleware 통해서 가져옴
        });

        await newNotice.save();
        res.status(201).json({ message: '게시글이 성공적으로 등록되었습니다.', notice: newNotice });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// 공지사항 삭제
exports.deleteNotice = async (req, res) => {
    try {
        const noticeId = parseInt(req.params.notice_id, 10);
        const notice = await Notice.findOne({ id: noticeId });

        if (!notice) {
            return res.status(404).json({ message: '게시글을 찾을 수 없습니다.' });
        }

        await Notice.deleteOne({ id: noticeId });

        res.json({ message: '게시글이 성공적으로 삭제되었습니다.' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};