import { Router } from 'express';
import {
  createBlog,
  getBlogs,
  getBlogByIdOrSlug,
  getMyBlogs,
  updateBlog,
  deleteBlog,
  toggleBookmark,
} from '../controllers/blogController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.get('/', getBlogs);
router.get('/my-blogs', authenticateToken, getMyBlogs);
router.get('/:identifier', getBlogByIdOrSlug);
router.post('/', authenticateToken, createBlog);
router.put('/:id', authenticateToken, updateBlog);
router.delete('/:id', authenticateToken, deleteBlog);
router.post('/bookmark', authenticateToken, toggleBookmark);

export default router;
