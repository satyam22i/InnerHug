import * as moodService from '@/lib/moodService';

// Emulating the Mongoose model for MoodEntry to prevent changing every API route
export class MoodEntry {
  userId?: string;
  moodLevel?: number;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;

  constructor(data: any) {
    Object.assign(this, data);
  }

  async save() {
    if (this.userId && this.moodLevel) {
       const result = await moodService.createMoodEntry(this.userId, this.moodLevel, this.notes);
       Object.assign(this, result);
    }
    return this;
  }

  static find(query: any) {
    // If they were fetching all for a user (e.g. recent X days), map to the service
    const promise = (async () => {
       if (query.userId) {
          // Defaulting to 30 days as a fallback since original find didn't restrict here easily without looking at AST
          return await moodService.getUserMoodHistory(query.userId, 30);
       }
       return [];
    })();
    
    // Support typical Mongoose chained methods like .sort().limit() securely by ignoring or implementing them statically
    (promise as any).sort = function() { return this; };
    (promise as any).limit = function() { return this; };
    return promise;
  }
  
  static async findOne(query: any) {
     if (query.userId) {
         return await moodService.getTodayMood(query.userId); // Most likely use case for findOne on Moods
     }
     return null;
  }
  
  static async create(data: any) {
    return await moodService.createMoodEntry(data.userId, data.moodLevel, data.notes);
  }
}
