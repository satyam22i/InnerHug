import mongoose, { Document, Schema } from 'mongoose';

export enum PlanType {
  FREE = 'FREE',
  CORE = 'CORE',
  PRO = 'PRO',
}

export interface IUser extends Document {
  name: string;
  email: string;
  age?: number;
  country?: string;
  avatar?: string;
  password?: string;
  googleId?: string;
  isVerified: boolean;
  otp?: string;
  otpExpiry?: Date;
  resetPasswordOtp?: string;
  resetPasswordExpires?: Date;
  plan: PlanType;
  subscriptionEndsAt?: Date;
  dailyTimeUsedMinutes: number;
  dailyMessagesCount: number;
  lastChatDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    age: { type: Number },
    country: { type: String },
    avatar: { type: String },
    password: { type: String }, // Optional if using Google Auth
    googleId: { type: String, sparse: true },
    isVerified: { type: Boolean, default: false },
    otp: { type: String },
    otpExpiry: { type: Date },
    resetPasswordOtp: { type: String },
    resetPasswordExpires: { type: Date },
    plan: { type: String, enum: Object.values(PlanType), default: PlanType.FREE },
    subscriptionEndsAt: { type: Date },
    dailyTimeUsedMinutes: { type: Number, default: 0 },
    dailyMessagesCount: { type: Number, default: 0 },
    lastChatDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const User = mongoose.models.User || mongoose.model<IUser>('User', userSchema);
