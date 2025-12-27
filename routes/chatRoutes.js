const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/auth');
const {
    createConversation,
    getConversations,
    getMessages,
    sendMessage
} = require('../controllers/chatController');

router.use(protect);

router.post('/conversations', createConversation);
router.get('/conversations', getConversations);
router.get('/conversations/:id/messages', getMessages);
router.post('/conversations/:id/messages', sendMessage);

module.exports = router;



