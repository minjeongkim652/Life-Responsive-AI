const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contact.controller');
const { isAuthenticated } = require('../middlewares/auth.middleware');

// All contact routes are protected, so we can use the middleware at the router level
router.use(isAuthenticated);

router.get('/', contactController.getAllContacts);
router.post('/', contactController.addContact);
router.put('/:id', contactController.editContact);
router.delete('/:id', contactController.deleteContact);
router.post('/:id/memo', contactController.saveMemo);

module.exports = router;
