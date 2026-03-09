import mongoose, { Document, Schema } from 'mongoose';

export interface IMoodEntry extends Document {
  userId: mongoose.Types.ObjectId;
  moodLevel: number; // e.g., 1-10
  notes?: string;
  createdAt: Date;
}

const moodEntrySchema = new Schema<IMoodEntry>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    moodLevel: { type: Number, required: true, min: 1, max: 10 },
    notes: { type: String },
  },
  { timestamps: true }
);

export const MoodEntry =
  mongoose.models.MoodEntry || mongoose.model<IMoodEntry>('MoodEntry', moodEntrySchema);
