// server/controllers/contactController.js

const Contact = require('../models/Contact');

// 전체 목록 + 검색
exports.getAllContacts = async (req, res) => {
    try {
        const { search_type = 'all', search_query = '' } = req.query;
        let query = {};

        if (search_query) {
            const regex = { $regex: search_query, $options: 'i' };
            if (search_type === 'name') query.name = regex;
            else if (search_type === 'address') query.$or = [{ 'address.apartmentName': regex }, { 'address.dong': regex }, { 'address.ho': regex }];
            else if (search_type === 'phone') query.phone = regex;
            else if (search_type === 'guardian_name') query['guardian.name'] = regex;
            else if (search_type === 'guardian_phone') query['guardian.phone'] = regex;
            else if (search_type === 'notes') query.notes = regex;
            else {
                const or_conditions = [
                    { name: regex },
                    { 'address.apartmentName': regex }, 
                    { 'address.dong': regex }, 
                    { 'address.ho': regex },
                    { phone: regex },
                    { 'guardian.name': regex },
                    { 'guardian.phone': regex },
                    { notes: regex },
                    { birthdate: regex },
                ];
                if (/^\d{4}-\d{2}-\d{2}$/.test(search_query)) {
                    or_conditions.push({ birthdate: search_query });
                }
                query.$or = or_conditions;
            }
        }

        const contacts = await Contact.find(query).sort({ createdAt: -1 });
        res.json(contacts);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// 단일 연락처 가져오기 (수정 모드)
exports.getContactById = async (req, res) => {
    try {
        const contact = await Contact.findById(req.params.id);
        if (!contact) return res.status(404).json({ message: 'Contact not found' });
        res.json(contact);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// 추가
exports.addContact = async (req, res) => {
    try {
        const newContact = new Contact(req.body);
        await newContact.save();
        res.status(201).json({ message: '새로운 어르신 정보가 등록되었습니다.', contact: newContact });
    } catch (error) {
        res.status(400).json({ message: 'Failed to add contact', error: error.message });
    }
};

// 수정
exports.editContact = async (req, res) => {
    try {
        const updatedContact = await Contact.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!updatedContact) return res.status(404).json({ message: 'Contact not found' });
        res.json({ message: '어르신 정보가 수정되었습니다.', contact: updatedContact });
    } catch (error) {
        res.status(400).json({ message: 'Failed to update contact', error: error.message });
    }
};

// 삭제
exports.deleteContact = async (req, res) => {
    try {
        const deletedContact = await Contact.findByIdAndDelete(req.params.id);
        if (!deletedContact) return res.status(404).json({ message: 'Contact not found' });
        res.json({ message: '어르신 정보가 삭제되었습니다.' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to delete contact', error: error.message });
    }
};

// 메모
exports.saveMemo = async (req, res) => {
    try {
        const { notes } = req.body;
        const updatedContact = await Contact.findByIdAndUpdate(req.params.id, { $set: { notes } }, { new: true });
        if (!updatedContact) return res.status(404).json({ message: '연락처를 찾을 수 없습니다.' });
        res.json({ success: true, message: '메모가 저장되었습니다.' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};