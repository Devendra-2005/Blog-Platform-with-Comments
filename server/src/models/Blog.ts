import mongoose, { Schema, Document } from 'mongoose';

export interface IBlog extends Document {
  title: string;
  subtitle: string;
  slug: string;
  coverImage: string;
  content: string;
  category: mongoose.Types.ObjectId | string;
  tags: string[];
  author: mongoose.Types.ObjectId | string;
  status: 'draft' | 'published';
  viewsCount: number;
  readingTime: number; // in minutes
  createdAt: Date;
  updatedAt: Date;
}

const BlogSchema: Schema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '', trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    coverImage: { 
      type: String, 
      default: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=1200' 
    },
    content: { type: String, required: true },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    tags: [{ type: String, trim: true }],
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    viewsCount: { type: Number, default: 0 },
    readingTime: { type: Number, default: 3 },
  },
  { timestamps: true }
);

BlogSchema.index({ title: 'text', subtitle: 'text', content: 'text', tags: 'text' });

export const Blog = mongoose.models.Blog || mongoose.model<IBlog>('Blog', BlogSchema);
