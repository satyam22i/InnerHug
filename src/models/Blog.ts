import mongoose, { Document, Schema } from 'mongoose';

export interface IBlog extends Document {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage?: string;
  category?: string;
  tags: string[];
  published: boolean;
  publishedAt?: Date;
  views: number;
  createdAt: Date;
  updatedAt: Date;
}

const BlogSchema = new Schema<IBlog>(
  {
    title:       { type: String, required: true, trim: true },
    slug:        { type: String, required: true, unique: true, lowercase: true, trim: true },
    excerpt:     { type: String, required: true, trim: true },
    content:     { type: String, required: true },
    coverImage:  { type: String },
    category:    { type: String, trim: true },
    tags:        [{ type: String, trim: true }],
    published:   { type: Boolean, default: false },
    publishedAt: { type: Date },
    views:       { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Indexes — slug is already indexed via unique:true above
BlogSchema.index({ published: 1, publishedAt: -1 });

// Hot-reload safe
if (mongoose.models.Blog) {
  delete (mongoose.models as any).Blog;
}

const Blog = mongoose.model<IBlog>('Blog', BlogSchema);
export default Blog;
