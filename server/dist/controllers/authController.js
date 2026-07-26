import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { mockStore } from '../services/mockStore.js';
import { User } from '../models/User.js';
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_blogify_2026_production';
const generateToken = (user) => {
    return jwt.sign({ id: user._id.toString(), email: user.email, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
};
export const register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        if (!name || !email || !password) {
            res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });
            return;
        }
        const assignedRole = role === 'admin' ? 'admin' : 'user';
        if (mockStore.isUsingMock) {
            const existing = mockStore.users.find(u => u.email.toLowerCase() === email.toLowerCase());
            if (existing) {
                res.status(400).json({ success: false, message: 'User with this email already exists.' });
                return;
            }
            const hashedPassword = await bcrypt.hash(password, 10);
            const newUser = {
                _id: 'user_' + Date.now(),
                name,
                email: email.toLowerCase(),
                password: hashedPassword,
                role: assignedRole,
                profileImage: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
                bio: 'Passionate writer and reader on Blogify.',
                bookmarks: [],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };
            mockStore.users.push(newUser);
            const token = generateToken(newUser);
            const { password: _, ...userWithoutPass } = newUser;
            res.status(201).json({
                success: true,
                message: 'Registration successful!',
                token,
                user: userWithoutPass,
            });
            return;
        }
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            res.status(400).json({ success: false, message: 'User with this email already exists.' });
            return;
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            name,
            email: email.toLowerCase(),
            password: hashedPassword,
            role: assignedRole,
            profileImage: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
        });
        const token = generateToken(user);
        const userResponse = await User.findById(user._id).select('-password');
        res.status(201).json({
            success: true,
            message: 'Registration successful!',
            token,
            user: userResponse,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            res.status(400).json({ success: false, message: 'Please provide email and password.' });
            return;
        }
        if (mockStore.isUsingMock) {
            const user = mockStore.users.find(u => u.email.toLowerCase() === email.toLowerCase());
            if (!user || !user.password) {
                res.status(401).json({ success: false, message: 'Invalid credentials.' });
                return;
            }
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                res.status(401).json({ success: false, message: 'Invalid credentials.' });
                return;
            }
            const token = generateToken(user);
            const { password: _, ...userWithoutPass } = user;
            res.json({
                success: true,
                message: 'Login successful!',
                token,
                user: userWithoutPass,
            });
            return;
        }
        const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
        if (!user || !user.password) {
            res.status(401).json({ success: false, message: 'Invalid credentials.' });
            return;
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            res.status(401).json({ success: false, message: 'Invalid credentials.' });
            return;
        }
        const token = generateToken(user);
        const userResponse = await User.findById(user._id).select('-password');
        res.json({
            success: true,
            message: 'Login successful!',
            token,
            user: userResponse,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
export const getMe = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }
        if (mockStore.isUsingMock) {
            const user = mockStore.users.find(u => u._id === req.user?.id);
            if (!user) {
                res.status(404).json({ success: false, message: 'User not found' });
                return;
            }
            const { password: _, ...userWithoutPass } = user;
            res.json({ success: true, user: userWithoutPass });
            return;
        }
        const user = await User.findById(req.user.id).select('-password').populate('bookmarks');
        if (!user) {
            res.status(404).json({ success: false, message: 'User not found' });
            return;
        }
        res.json({ success: true, user });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
export const updateProfile = async (req, res) => {
    try {
        const { name, bio, profileImage } = req.body;
        if (mockStore.isUsingMock) {
            const user = mockStore.users.find(u => u._id === req.user?.id);
            if (!user) {
                res.status(404).json({ success: false, message: 'User not found' });
                return;
            }
            if (name)
                user.name = name;
            if (bio !== undefined)
                user.bio = bio;
            if (profileImage)
                user.profileImage = profileImage;
            user.updatedAt = new Date().toISOString();
            const { password: _, ...userWithoutPass } = user;
            res.json({ success: true, message: 'Profile updated successfully', user: userWithoutPass });
            return;
        }
        const user = await User.findByIdAndUpdate(req.user?.id, { ...(name && { name }), ...(bio !== undefined && { bio }), ...(profileImage && { profileImage }) }, { new: true }).select('-password');
        res.json({ success: true, message: 'Profile updated successfully', user });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
export const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) {
            res.status(400).json({ success: false, message: 'Please provide current and new password.' });
            return;
        }
        if (mockStore.isUsingMock) {
            const user = mockStore.users.find(u => u._id === req.user?.id);
            if (!user || !user.password) {
                res.status(404).json({ success: false, message: 'User not found' });
                return;
            }
            const isMatch = await bcrypt.compare(currentPassword, user.password);
            if (!isMatch) {
                res.status(400).json({ success: false, message: 'Current password does not match.' });
                return;
            }
            user.password = await bcrypt.hash(newPassword, 10);
            res.json({ success: true, message: 'Password changed successfully.' });
            return;
        }
        const user = await User.findById(req.user?.id).select('+password');
        if (!user || !user.password) {
            res.status(404).json({ success: false, message: 'User not found' });
            return;
        }
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            res.status(400).json({ success: false, message: 'Current password does not match.' });
            return;
        }
        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();
        res.json({ success: true, message: 'Password changed successfully.' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
export const forgotPassword = async (req, res) => {
    const { email } = req.body;
    res.json({
        success: true,
        message: `If an account exists with ${email}, a password reset link has been sent. (Mock link: /reset-password?token=mock_reset_token)`,
    });
};
export const resetPassword = async (req, res) => {
    res.json({
        success: true,
        message: 'Password reset successfully. You may now log in with your new password.',
    });
};
