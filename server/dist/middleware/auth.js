import jwt from 'jsonwebtoken';
import { mockStore } from '../services/mockStore.js';
import { User } from '../models/User.js';
export const authenticateToken = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) {
        res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
        return;
    }
    try {
        const secret = process.env.JWT_SECRET || 'super_secret_jwt_key_blogify_2026_production';
        const decoded = jwt.verify(token, secret);
        if (mockStore.isUsingMock) {
            const existingUser = mockStore.users.find(u => u._id === decoded.id);
            if (!existingUser) {
                res.status(401).json({ success: false, message: 'User session expired or invalid user.' });
                return;
            }
            req.user = {
                id: existingUser._id,
                email: existingUser.email,
                role: existingUser.role,
                name: existingUser.name,
                profileImage: existingUser.profileImage,
            };
        }
        else {
            const existingUser = await User.findById(decoded.id).select('-password');
            if (!existingUser) {
                res.status(401).json({ success: false, message: 'User session expired or invalid user.' });
                return;
            }
            req.user = {
                id: existingUser._id.toString(),
                email: existingUser.email,
                role: existingUser.role,
                name: existingUser.name,
                profileImage: existingUser.profileImage,
            };
        }
        next();
    }
    catch (error) {
        res.status(403).json({ success: false, message: 'Invalid or expired token.' });
    }
};
