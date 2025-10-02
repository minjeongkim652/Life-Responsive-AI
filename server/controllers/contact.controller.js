const { getDB } = require('../db/database');
const { ObjectId } = require('mongodb');

const getAllContacts = async (req, res) => {
    const { search_query = '' } = req.query;
    let query = {};
    if (search_query) {
        const regex = { $regex: search_query, $options: 'i' };
        query = { $or: [{ name: regex }, { phone: regex }] };
    }
    try {
        const db = getDB();
        const contacts = await db.collection('contacts').find(query).toArray();
        res.json(contacts);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching contacts.' });
    }
};

const addContact = async (req, res) => {
    try {
        const newContact = {
            name: req.body.name,
            postcode: req.body.postcode || '',
            address: req.body.address || '',
            detailAddress: req.body.detailAddress || '',
            phone: req.body.phone || '',
            guardian: {
                name: req.body.guardian_name || '',
                relationship: req.body.guardian_relationship || '',
                phone: req.body.guardian_phone || ''
            },
            status: req.body.status || '정상',
            notes: ''
        };
        const db = getDB();
        const result = await db.collection('contacts').insertOne(newContact);
        res.status(201).json(result);
    } catch (error) {
        res.status(500).json({ message: 'Error adding contact.' });
    }
};

const editContact = async (req, res) => {
    try {
        const { id } = req.params;
        const updatedData = {
            name: req.body.name,
            postcode: req.body.postcode || '',
            address: req.body.address || '',
            detailAddress: req.body.detailAddress || '',
            phone: req.body.phone || '',
            guardian: {
                name: req.body.guardian_name || '',
                relationship: req.body.guardian_relationship || '',
                phone: req.body.guardian_phone || ''
            },
            status: req.body.status || '정상'
        };
        const db = getDB();
        const result = await db.collection('contacts').updateOne(
            { _id: new ObjectId(id) },
            { $set: updatedData }
        );
        if (result.matchedCount === 0) {
            return res.status(404).json({ message: 'Contact not found.' });
        }
        res.json({ message: 'Contact updated successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating contact.' });
    }
};

const saveMemo = async (req, res) => {
    try {
        const { id } = req.params;
        const { notes } = req.body;
        const db = getDB();
        const result = await db.collection('contacts').updateOne(
            { _id: new ObjectId(id) },
            { $set: { notes: notes || '' } }
        );
        if (result.matchedCount === 0) {
            return res.status(404).json({ message: 'Contact not found.' });
        }
        res.json({ message: 'Memo saved successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Error saving memo.' });
    }
};

const deleteContact = async (req, res) => {
    try {
        const { id } = req.params;
        const db = getDB();
        const result = await db.collection('contacts').deleteOne({ _id: new ObjectId(id) });
        if (result.deletedCount === 0) {
            return res.status(404).json({ message: 'Contact not found.' });
        }
        res.json({ message: 'Contact deleted successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting contact.' });
    }
};

module.exports = {
    getAllContacts,
    addContact,
    editContact,
    saveMemo,
    deleteContact
};
