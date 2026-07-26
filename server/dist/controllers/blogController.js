import { mockStore } from '../services/mockStore.js';
import { Blog } from '../models/Blog.js';
import { User } from '../models/User.js';
// Calculate reading time in minutes
const calculateReadingTime = (text) => {
    const wordsPerMinute = 200;
    const cleanText = text.replace(/<[^>]*>?/gm, '');
    const wordCount = cleanText.split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(wordCount / wordsPerMinute));
};
export const createBlog = async (req, res) => {
    try {
        const { title, subtitle, content, category, tags, coverImage, status } = req.body;
        if (!title || !content || !category) {
            res.status(400).json({ success: false, message: 'Title, content, and category are required.' });
            return;
        }
        const slug = title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)+/g, '') + '-' + Math.floor(1000 + Math.random() * 9000);
        const readingTime = calculateReadingTime(content);
        const blogStatus = status === 'draft' ? 'draft' : 'published';
        const tagList = Array.isArray(tags) ? tags : typeof tags === 'string' ? tags.split(',').map(t => t.trim()) : [];
        if (mockStore.isUsingMock) {
            const authorId = req.user?.id || 'user_admin_001';
            const newBlog = {
                _id: 'blog_' + Date.now(),
                title,
                subtitle: subtitle || '',
                slug,
                coverImage: coverImage || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=1200',
                content,
                category,
                tags: tagList,
                author: authorId,
                status: blogStatus,
                viewsCount: 0,
                readingTime,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };
            mockStore.blogs.unshift(newBlog);
            res.status(201).json({ success: true, blog: newBlog });
            return;
        }
        const blog = await Blog.create({
            title,
            subtitle,
            slug,
            coverImage,
            content,
            category,
            tags: tagList,
            author: req.user?.id,
            status: blogStatus,
            readingTime,
        });
        const populatedBlog = await Blog.findById(blog._id).populate('category').populate('author', '-password');
        res.status(201).json({ success: true, blog: populatedBlog });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
export const getBlogs = async (req, res) => {
    try {
        const { search, category, tag, author, status, sort, page = '1', limit = '9' } = req.query;
        const pageNum = parseInt(page, 10) || 1;
        const limitNum = parseInt(limit, 10) || 9;
        if (mockStore.isUsingMock) {
            let filtered = [...mockStore.blogs];
            // Filter by status (default to published for public feeds)
            if (status) {
                filtered = filtered.filter(b => b.status === status);
            }
            else {
                filtered = filtered.filter(b => b.status === 'published');
            }
            // Search filter
            if (search) {
                const q = search.toLowerCase();
                filtered = filtered.filter(b => b.title.toLowerCase().includes(q) ||
                    b.subtitle.toLowerCase().includes(q) ||
                    b.content.toLowerCase().includes(q) ||
                    b.tags.some(t => t.toLowerCase().includes(q)));
            }
            // Category filter
            if (category) {
                filtered = filtered.filter(b => {
                    if (typeof b.category === 'string') {
                        return b.category === category || b.category.toLowerCase() === category.toLowerCase();
                    }
                    return b.category._id === category || b.category.slug === category;
                });
            }
            // Tag filter
            if (tag) {
                filtered = filtered.filter(b => b.tags.some(t => t.toLowerCase() === tag.toLowerCase()));
            }
            // Author filter
            if (author) {
                filtered = filtered.filter(b => {
                    if (typeof b.author === 'string')
                        return b.author === author;
                    return b.author._id === author;
                });
            }
            // Sorting
            if (sort === 'oldest') {
                filtered.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
            }
            else if (sort === 'popular' || sort === 'views') {
                filtered.sort((a, b) => b.viewsCount - a.viewsCount);
            }
            else {
                // default latest
                filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            }
            const total = filtered.length;
            const startIndex = (pageNum - 1) * limitNum;
            const paginated = filtered.slice(startIndex, startIndex + limitNum);
            // Populate mock author & category
            const populated = paginated.map(b => {
                const authorObj = typeof b.author === 'string'
                    ? mockStore.users.find(u => u._id === b.author) || { _id: b.author, name: 'Author', profileImage: '' }
                    : b.author;
                const categoryObj = typeof b.category === 'string'
                    ? mockStore.categories.find(c => c._id === b.category || c.slug === b.category) || { _id: b.category, name: 'General', slug: 'general', color: '#0284c7' }
                    : b.category;
                return {
                    ...b,
                    author: authorObj,
                    category: categoryObj,
                };
            });
            res.json({
                success: true,
                blogs: populated,
                pagination: {
                    total,
                    page: pageNum,
                    pages: Math.ceil(total / limitNum),
                    limit: limitNum,
                },
            });
            return;
        }
        // Mongoose execution
        const query = {};
        if (status) {
            query.status = status;
        }
        else {
            query.status = 'published';
        }
        if (category) {
            query.category = category;
        }
        if (tag) {
            query.tags = tag;
        }
        if (author) {
            query.author = author;
        }
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { subtitle: { $regex: search, $options: 'i' } },
                { tags: { $regex: search, $options: 'i' } },
            ];
        }
        let sortOptions = { createdAt: -1 };
        if (sort === 'oldest')
            sortOptions = { createdAt: 1 };
        if (sort === 'popular' || sort === 'views')
            sortOptions = { viewsCount: -1 };
        const total = await Blog.countDocuments(query);
        const blogs = await Blog.find(query)
            .sort(sortOptions)
            .skip((pageNum - 1) * limitNum)
            .limit(limitNum)
            .populate('category')
            .populate('author', '-password');
        res.json({
            success: true,
            blogs,
            pagination: {
                total,
                page: pageNum,
                pages: Math.ceil(total / limitNum),
                limit: limitNum,
            },
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
export const getBlogByIdOrSlug = async (req, res) => {
    try {
        const { identifier } = req.params;
        if (mockStore.isUsingMock) {
            const blog = mockStore.blogs.find(b => b._id === identifier || b.slug === identifier);
            if (!blog) {
                res.status(404).json({ success: false, message: 'Blog post not found.' });
                return;
            }
            blog.viewsCount += 1;
            const authorObj = typeof blog.author === 'string'
                ? mockStore.users.find(u => u._id === blog.author) || { _id: blog.author, name: 'Author', profileImage: '' }
                : blog.author;
            const categoryObj = typeof blog.category === 'string'
                ? mockStore.categories.find(c => c._id === blog.category || c.slug === blog.category) || { _id: blog.category, name: 'General', slug: 'general', color: '#0284c7' }
                : blog.category;
            res.json({
                success: true,
                blog: {
                    ...blog,
                    author: authorObj,
                    category: categoryObj,
                },
            });
            return;
        }
        let blog = await Blog.findOne({
            $or: [{ _id: identifier.match(/^[0-9a-fA-F]{24}$/) ? identifier : null }, { slug: identifier }],
        })
            .populate('category')
            .populate('author', '-password');
        if (!blog) {
            res.status(404).json({ success: false, message: 'Blog post not found.' });
            return;
        }
        blog.viewsCount += 1;
        await blog.save();
        res.json({ success: true, blog });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
export const getMyBlogs = async (req, res) => {
    try {
        const userId = req.user?.id;
        if (mockStore.isUsingMock) {
            const myBlogs = mockStore.blogs.filter(b => {
                if (typeof b.author === 'string')
                    return b.author === userId;
                return b.author._id === userId;
            });
            const populated = myBlogs.map(b => {
                const categoryObj = typeof b.category === 'string'
                    ? mockStore.categories.find(c => c._id === b.category) || { _id: b.category, name: 'General', slug: 'general' }
                    : b.category;
                return { ...b, category: categoryObj };
            });
            res.json({ success: true, blogs: populated });
            return;
        }
        const blogs = await Blog.find({ author: userId }).sort({ createdAt: -1 }).populate('category');
        res.json({ success: true, blogs });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
export const updateBlog = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user?.id;
        const userRole = req.user?.role;
        if (mockStore.isUsingMock) {
            const blog = mockStore.blogs.find(b => b._id === id);
            if (!blog) {
                res.status(404).json({ success: false, message: 'Blog not found.' });
                return;
            }
            const authorId = typeof blog.author === 'string' ? blog.author : blog.author._id;
            if (authorId !== userId && userRole !== 'admin') {
                res.status(403).json({ success: false, message: 'Not authorized to edit this blog.' });
                return;
            }
            const { title, subtitle, content, category, tags, coverImage, status } = req.body;
            if (title)
                blog.title = title;
            if (subtitle !== undefined)
                blog.subtitle = subtitle;
            if (content) {
                blog.content = content;
                blog.readingTime = calculateReadingTime(content);
            }
            if (category)
                blog.category = category;
            if (tags)
                blog.tags = Array.isArray(tags) ? tags : tags.split(',').map((t) => t.trim());
            if (coverImage)
                blog.coverImage = coverImage;
            if (status)
                blog.status = status;
            blog.updatedAt = new Date().toISOString();
            res.json({ success: true, message: 'Blog updated successfully.', blog });
            return;
        }
        const blog = await Blog.findById(id);
        if (!blog) {
            res.status(404).json({ success: false, message: 'Blog not found.' });
            return;
        }
        if (blog.author.toString() !== userId && userRole !== 'admin') {
            res.status(403).json({ success: false, message: 'Not authorized to edit this blog.' });
            return;
        }
        if (req.body.content) {
            req.body.readingTime = calculateReadingTime(req.body.content);
        }
        const updated = await Blog.findByIdAndUpdate(id, req.body, { new: true })
            .populate('category')
            .populate('author', '-password');
        res.json({ success: true, message: 'Blog updated successfully.', blog: updated });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
export const deleteBlog = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user?.id;
        const userRole = req.user?.role;
        if (mockStore.isUsingMock) {
            const index = mockStore.blogs.findIndex(b => b._id === id);
            if (index === -1) {
                res.status(404).json({ success: false, message: 'Blog not found.' });
                return;
            }
            const blog = mockStore.blogs[index];
            const authorId = typeof blog.author === 'string' ? blog.author : blog.author._id;
            if (authorId !== userId && userRole !== 'admin') {
                res.status(403).json({ success: false, message: 'Not authorized to delete this blog.' });
                return;
            }
            mockStore.blogs.splice(index, 1);
            // Delete associated comments
            mockStore.comments = mockStore.comments.filter(c => c.blog !== id);
            res.json({ success: true, message: 'Blog deleted successfully.' });
            return;
        }
        const blog = await Blog.findById(id);
        if (!blog) {
            res.status(404).json({ success: false, message: 'Blog not found.' });
            return;
        }
        if (blog.author.toString() !== userId && userRole !== 'admin') {
            res.status(403).json({ success: false, message: 'Not authorized to delete this blog.' });
            return;
        }
        await Blog.findByIdAndDelete(id);
        res.json({ success: true, message: 'Blog deleted successfully.' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
export const toggleBookmark = async (req, res) => {
    try {
        const { blogId } = req.body;
        const userId = req.user?.id;
        if (!blogId || !userId) {
            res.status(400).json({ success: false, message: 'Blog ID is required.' });
            return;
        }
        if (mockStore.isUsingMock) {
            const user = mockStore.users.find(u => u._id === userId);
            if (!user) {
                res.status(404).json({ success: false, message: 'User not found.' });
                return;
            }
            const index = user.bookmarks.indexOf(blogId);
            let isBookmarked = false;
            if (index > -1) {
                user.bookmarks.splice(index, 1);
                isBookmarked = false;
            }
            else {
                user.bookmarks.push(blogId);
                isBookmarked = true;
            }
            res.json({
                success: true,
                isBookmarked,
                message: isBookmarked ? 'Blog bookmarked successfully.' : 'Bookmark removed.',
                bookmarks: user.bookmarks,
            });
            return;
        }
        const user = await User.findById(userId);
        if (!user) {
            res.status(404).json({ success: false, message: 'User not found.' });
            return;
        }
        const index = user.bookmarks.indexOf(blogId);
        let isBookmarked = false;
        if (index > -1) {
            user.bookmarks.splice(index, 1);
            isBookmarked = false;
        }
        else {
            user.bookmarks.push(blogId);
            isBookmarked = true;
        }
        await user.save();
        res.json({
            success: true,
            isBookmarked,
            message: isBookmarked ? 'Blog bookmarked successfully.' : 'Bookmark removed.',
            bookmarks: user.bookmarks,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
