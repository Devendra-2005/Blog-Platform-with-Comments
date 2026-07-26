import mongoose, { Schema } from 'mongoose';
const CategorySchema = new Schema({
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: '' },
    color: { type: String, default: '#0284c7' },
    icon: { type: String, default: 'Tag' }
}, { timestamps: true });
export const Category = mongoose.models.Category || mongoose.model('Category', CategorySchema);
