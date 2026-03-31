import mongoose, { Document, Schema } from 'mongoose';

export enum PlanType {
  FREE = 'FREE',
  CORE = 'CORE',
  PRO = 'PRO',
}

export interface IIpEntry {
  ip: string;
  action: 'login' | 'signup' | 'post';
  at: Date;
}

export interface IUser extends Document {
  name: string;
  email: string;
  age?: number;
  gender?: 'male' | 'female' | 'other';
  country?: string;
  avatar?: string;
  avatarPublicId?: string;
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
  ipHistory: IIpEntry[];            // IP log: login / signup / post actions
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    age: { type: Number },
    gender: { type: String, enum: ['male', 'female', 'other'] },
    country: { type: String },
    avatar: { type: String },
    avatarPublicId: { type: String, default: '' },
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
    ipHistory: [
      {
        ip:     { type: String, required: true },
        action: { type: String, enum: ['login', 'signup', 'post'], required: true },
        at:     { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

// Clear cached model so Next.js hot reload always re-registers with the current schema.
if (mongoose.models.User) {
  delete (mongoose.models as any).User;
}
export const User = mongoose.model<IUser>('User', userSchema);
