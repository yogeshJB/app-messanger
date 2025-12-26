import { Router } from 'express';
import { createOrGetDm, getChannels } from '../controllers/channels';
import { getMessages, sendMessage } from '../controllers/messages';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// Channel Routes
router.get('/', authenticateToken, getChannels);
router.post('/dm', authenticateToken, createOrGetDm);

// Message Routes (Restful style: messages resource, but nested under channels often makes sense too. 
// However, flat messages resource is also fine if channelId is in body/query. 
// Let's mix: generic message send, specific channel fetch)
import { upload } from '../middleware/upload';

// ...

router.get('/:channelId/messages', authenticateToken, getMessages);
router.post('/messages', authenticateToken, upload.array('files', 5), sendMessage);

export default router;
