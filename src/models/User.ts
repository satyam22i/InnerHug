import * as supabaseService from '@/lib/supabaseService';
import { supabase } from '@/lib/supabaseService';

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

// Emulating the Mongoose model for User to prevent changing every API route
export class User {
  _id?: string;
  mongoId?: string;
  name?: string;
  email?: string;
  age?: number;
  gender?: string;
  country?: string;
  avatar?: string;
  avatarPublicId?: string;
  password?: string;
  isVerified?: boolean;
  otp?: string;
  otpExpiry?: Date;
  plan?: string;
  dailyTimeUsedMinutes?: number;
  dailyFamilyTimeUsedMinutes?: number;
  dailyMessagesCount?: number;
  lastChatDate?: Date;
  ipHistory?: any[];
  googleId?: string;
  googleAccessToken?: string;
  googleRefreshToken?: string;
  subscriptionEndsAt?: Date;
  freeTrialPlan?: string;
  freeTrialStartedAt?: Date;
  freeTrialEndsAt?: Date;
  freeTrialDuration?: number;
  razorpaySubscriptionId?: string;
  createdAt?: Date;
  updatedAt?: Date;

  constructor(data: any) {
    Object.assign(this, data);
  }

  async save() {
    // If it has no _id, it's a new user -> create
    if (!this._id) {
       const created = await supabaseService.createUser(this);
       Object.assign(this, created);
       return this;
    }
    
    // Otherwise update
    const updates = { ...this } as any;
    delete updates._id;
    delete updates.mongoId;
    delete updates.createdAt;
    delete updates.updatedAt;
    await supabaseService.updateUser(this._id, updates);
    return this;
  }

  static async findOne(query: any) {
    try {
      if (query.email) {
        return await supabaseService.findUserByEmail(query.email);
      }
      if (query.googleId) {
        return await supabaseService.findUserByGoogleId(query.googleId);
      }
      if (query._id) {
         return await supabaseService.findUserById(query._id.toString());
      }
      if (query.razorpaySubscriptionId) {
        const { data } = await supabase.from('users').select('*').eq('razorpay_subscription_id', query.razorpaySubscriptionId).single();
        if (data) {
           return await supabaseService.findUserByEmail(data.email);
        }
      }
      return null;
    } catch (e) {
      console.warn("User.findOne Error:", e);
      return null;
    }
  }
  
  static findById(id: string | any) {
    const idStr = id.toString();
    const promise = supabaseService.findUserById(idStr) as any;
    promise.select = function() { return this; }; // polyfill
    return promise;
  }
  
  static async create(data: any) {
    return await supabaseService.createUser(data);
  }
}
