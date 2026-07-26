import { mockStore } from '../services/mockStore.js';
import { Comment } from '../models/Comment.js';
export const addComment = async (req, res) => {
    try {
        const { blogId, content, parentCommentId } = req.body;
        if (!blogId || !content) {
            res.status(400).json({ success: false, message: 'Blog ID and content are required.' });
            return;
        }
        const userId = req.user?.id || 'user_admin_001';
        if (mockStore.isUsingMock) {
            const newComment = {
                _id: 'comm_' + Date.now(),
                blog: blogId,
                author: userId,
                content: content.trim(),
                parentComment: parentCommentId || null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };
            mockStore.comments.push(newComment);
            const authorObj = mockStore.users.find(u => u._id === userId) || {
                _id: userId,
                name: req.user?.name || 'User',
                profileImage: req.user?.profileImage || '',
            };
            res.status(201).json({
                success: true,
                message: 'Comment added successfully.',
                comment: {
                    ...newComment,
                    author: authorObj,
                },
            });
            return;
        }
        const comment = await Comment.create({
            blog: blogId,
            author: userId,
            content: content.trim(),
            parentComment: parentCommentId || null,
        });
        const populated = await Comment.findById(comment._id).populate('author', 'name email profileImage role');
        res.status(201).json({ success: true, message: 'Comment added successfully.', comment: populated });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
export const getCommentsByBlog = async (req, res) => {
    try {
        const { blogId } = req.params;
        if (mockStore.isUsingMock) {
            const blogComments = mockStore.comments.filter(c => c.blog === blogId);
            const populated = blogComments.map(c => {
                const authorObj = typeof c.author === 'string'
                    ? mockStore.users.find(u => u._id === c.author) || { _id: c.author, name: 'Anonymous', profileImage: '' }
                    : c.author;
                return {
                    ...c,
                    author: authorObj,
                };
            });
            // Sort newest first
            populated.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            res.json({ success: true, comments: populated, count: populated.length });
            return;
        }
        const comments = await Comment.find({ blog: blogId })
            .sort({ createdAt: -1 })
            .populate('author', 'name email profileImage role');
        res.json({ success: true, comments, count: comments.length });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
export const updateComment = async (req, res) => {
    try {
        const { id } = req.params;
        const { content } = req.body;
        if (!content) {
            res.status(400).json({ success: false, message: 'Comment content cannot be empty.' });
            return;
        }
        const userId = req.user?.id;
        const userRole = req.user?.role;
        if (mockStore.isUsingMock) {
            const comment = mockStore.comments.find(c => c._id === id);
            if (!comment) {
                res.status(404).json({ success: false, message: 'Comment not found.' });
                return;
            }
            const authorId = typeof comment.author === 'string' ? comment.author : comment.author._id;
            if (authorId !== userId && userRole !== 'admin') {
                res.status(403).json({ success: false, message: 'Not authorized to edit this comment.' });
                return;
            }
            comment.content = content.trim();
            comment.updatedAt = new Date().toISOString();
            res.json({ success: true, message: 'Comment updated.', comment });
            return;
        }
        const comment = await Comment.findById(id);
        if (!comment) {
            res.status(404).json({ success: false, message: 'Comment not found.' });
            return;
        }
        if (comment.author.toString() !== userId && userRole !== 'admin') {
            res.status(403).json({ success: false, message: 'Not authorized to edit this comment.' });
            return;
        }
        comment.content = content.trim();
        await comment.save();
        const populated = await Comment.findById(comment._id).populate('author', 'name email profileImage role');
        res.json({ success: true, message: 'Comment updated.', comment: populated });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
export const deleteComment = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user?.id;
        const userRole = req.user?.role;
        if (mockStore.isUsingMock) {
            const index = mockStore.comments.findIndex(c => c._id === id);
            if (index === -1) {
                res.status(404).json({ success: false, message: 'Comment not found.' });
                return;
            }
            const comment = mockStore.comments[index];
            const authorId = typeof comment.author === 'string' ? comment.author : comment.author._id;
            if (authorId !== userId && userRole !== 'admin') {
                res.status(403).json({ success: false, message: 'Not authorized to delete this comment.' });
                return;
            }
            mockStore.comments.splice(index, 1);
            // Remove child replies
            mockStore.comments = mockStore.comments.filter(c => c.parentComment !== id);
            res.json({ success: true, message: 'Comment deleted successfully.' });
            return;
        }
        const comment = await Comment.findById(id);
        if (!comment) {
            res.status(404).json({ success: false, message: 'Comment not found.' });
            return;
        }
        if (comment.author.toString() !== userId && userRole !== 'admin') {
            res.status(403).json({ success: false, message: 'Not authorized to delete this comment.' });
            return;
        }
        await Comment.findByIdAndDelete(id);
        await Comment.deleteMany({ parentComment: id });
        res.json({ success: true, message: 'Comment deleted successfully.' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
