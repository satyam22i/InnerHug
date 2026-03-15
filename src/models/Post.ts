import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IComment {
  _id: Types.ObjectId;
  authorId: Types.ObjectId;  // internal only — NEVER expose
  content: string;
  createdAt: Date;
}

export interface IPost extends Document {
  authorId: Types.ObjectId;        // internal only — NEVER expose in API responses
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  likes: Types.ObjectId[];
  upvotes: Types.ObjectId[];
  comments: IComment[];
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<IComment>(
  {
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content:  { type: String, required: true, maxlength: 1000 },
  },
  { timestamps: true }
);

const postSchema = new Schema<IPost>(
  {
    authorId:  { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    content:   { type: String, required: true, maxlength: 5000 },
    mediaUrl:  { type: String },
    mediaType: { type: String, enum: ['image', 'video'] },
    likes:     [{ type: Schema.Types.ObjectId, ref: 'User' }],
    upvotes:   [{ type: Schema.Types.ObjectId, ref: 'User' }],
    comments:  [commentSchema],
  },
  { timestamps: true }
);

export const Post = mongoose.models.Post || mongoose.model<IPost>('Post', postSchema);
