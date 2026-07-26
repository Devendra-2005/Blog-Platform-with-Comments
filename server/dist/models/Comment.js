import mongoose, { Schema } from 'mongoose';
const CommentSchema = new Schema({
    blog: { type: Schema.Types.ObjectId, ref: 'Blog', required: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true, trim: true },
    parentComment: { type: Schema.Types.ObjectId, ref: 'Comment', default: null },
}, { timestamps: true });
export const Comment = mongoose.models.Comment || mongoose.model('Comment', CommentSchema);
