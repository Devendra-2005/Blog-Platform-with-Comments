import mongoose, { Schema } from 'mongoose';
const UserSchema = new Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    profileImage: {
        type: String,
        default: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'
    },
    bio: { type: String, default: 'Passionate writer and technology enthusiast.' },
    bookmarks: [{ type: Schema.Types.ObjectId, ref: 'Blog' }],
}, { timestamps: true });
export const User = mongoose.models.User || mongoose.model('User', UserSchema);
