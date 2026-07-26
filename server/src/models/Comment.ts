import mongoose, { Schema, Document } from 'mongoose';

export interface IComment extends Document {
  blog: mongoose.Types.ObjectId | string;
  author: mongoose.Types.ObjectId | string;
  content: string;
  parentComment?: mongoose.Types.ObjectId | string | null;
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema: Schema = new Schema(
  {
    blog: { type: Schema.Types.ObjectId, ref: 'Blog', required: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true, trim: true },
    parentComment: { type: Schema.Types.ObjectId, ref: 'Comment', default: null },
  },
  { timestamps: true }
);

export const Comment = mongoose.models.Comment || mongoose.model<IComment>('Comment', CommentSchema);
