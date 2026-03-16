import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IComment {
  _id: Types.ObjectId;
  authorId: Types.ObjectId;  // internal only — NEVER expose
  content: string;
  createdAt: Date;
}

export interface IPost extends Document {
  authorId: Types.ObjectId;        // internal only — NEVER expose in API responses
  content?: string;               // legacy plaintext — not written for new posts
  encryptedContent: string;        // AES-256-GCM encrypted content (required for new posts)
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
    authorId:         { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    content:          { type: String, maxlength: 5000 },             // legacy only — not written for new posts
    encryptedContent: { type: String, required: true },            // AES-256-GCM ciphertext
    mediaUrl:         { type: String },
    mediaType:        { type: String, enum: ['image', 'video'] },
    likes:            [{ type: Schema.Types.ObjectId, ref: 'User' }],
    upvotes:          [{ type: Schema.Types.ObjectId, ref: 'User' }],
    comments:         [commentSchema],
  },
  { timestamps: true }
);

// Delete cached model so Next.js hot reload always re-registers with the current schema.
// Without this, schema changes (e.g. removing `required`) are silently ignored.
if (mongoose.models.Post) {
  delete (mongoose.models as any).Post;
}
export const Post = mongoose.model<IPost>('Post', postSchema);
