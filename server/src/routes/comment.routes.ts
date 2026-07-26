import { Router } from 'express';
import {
  addComment,
  getCommentsByBlog,
  updateComment,
  deleteComment,
} from '../controllers/commentController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.get('/blog/:blogId', getCommentsByBlog);
router.post('/', authenticateToken, addComment);
router.put('/:id', authenticateToken, updateComment);
router.delete('/:id', authenticateToken, deleteComment);

export default router;
