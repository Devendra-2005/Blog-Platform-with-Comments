import { mockStore } from '../services/mockStore.js';
import { User } from '../models/User.js';
import { Blog } from '../models/Blog.js';
import { Comment } from '../models/Comment.js';
export const getDashboardStats = async (req, res) => {
    try {
        if (mockStore.isUsingMock) {
            const totalUsers = mockStore.users.length;
            const totalBlogs = mockStore.blogs.length;
            const publishedBlogs = mockStore.blogs.filter(b => b.status === 'published').length;
            const draftBlogs = mockStore.blogs.filter(b => b.status === 'draft').length;
            const totalComments = mockStore.comments.length;
            const recentBlogs = mockStore.blogs.slice(0, 5).map(b => ({
                _id: b._id,
                title: b.title,
                status: b.status,
                viewsCount: b.viewsCount,
                createdAt: b.createdAt,
            }));
            res.json({
                success: true,
                stats: {
                    totalUsers,
                    totalBlogs,
                    publishedBlogs,
                    draftBlogs,
                    totalComments,
                },
                recentBlogs,
            });
            return;
        }
        const totalUsers = await User.countDocuments();
        const totalBlogs = await Blog.countDocuments();
        const publishedBlogs = await Blog.countDocuments({ status: 'published' });
        const draftBlogs = await Blog.countDocuments({ status: 'draft' });
        const totalComments = await Comment.countDocuments();
        const recentBlogs = await Blog.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .select('title status viewsCount createdAt author category')
            .populate('author', 'name email')
            .populate('category', 'name');
        res.json({
            success: true,
            stats: {
                totalUsers,
                totalBlogs,
                publishedBlogs,
                draftBlogs,
                totalComments,
            },
            recentBlogs,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
export const getAllUsers = async (req, res) => {
    try {
        if (mockStore.isUsingMock) {
            const usersWithoutPass = mockStore.users.map(({ password, ...u }) => u);
            res.json({ success: true, users: usersWithoutPass });
            return;
        }
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json({ success: true, users });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
export const updateUserRole = async (req, res) => {
    try {
        const { userId } = req.params;
        const { role } = req.body;
        if (!role || !['user', 'admin'].includes(role)) {
            res.status(400).json({ success: false, message: 'Invalid role specified.' });
            return;
        }
        if (mockStore.isUsingMock) {
            const user = mockStore.users.find(u => u._id === userId);
            if (!user) {
                res.status(404).json({ success: false, message: 'User not found.' });
                return;
            }
            user.role = role;
            const { password, ...userWithoutPass } = user;
            res.json({ success: true, message: 'User role updated successfully.', user: userWithoutPass });
            return;
        }
        const user = await User.findByIdAndUpdate(userId, { role }, { new: true }).select('-password');
        if (!user) {
            res.status(404).json({ success: false, message: 'User not found.' });
            return;
        }
        res.json({ success: true, message: 'User role updated successfully.', user });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
