import { supabase } from './supabaseService';
import { cacheMood, getCachedMood } from './redisService';

// Utility to format Supabase mood entry back to Mongoose object shape
function formatMood(row: any) {
  if (!row) return null;
  return {
    _id: row.mongo_id || row.id, 
    id: row.id,
    userId: row.user_id,
    moodLevel: row.mood_level,
    notes: row.notes,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

const generateObjectId = () => {
  const timestamp = Math.floor(Date.now() / 1000).toString(16);
  const randomHex = [...Array(16)].map(() => Math.floor(Math.random() * 16).toString(16)).join('');
  return timestamp + randomHex;
};

export async function createMoodEntry(userId: string, moodLevel: number, notes?: string) {
  const { data, error } = await supabase
    .from('mood_entries')
    .insert([
      {
        user_id: userId,
        mood_level: moodLevel,
        notes: notes || null,
      }
    ])
    .select('*')
    .single();

  if (error) {
    console.error('createMoodEntry error:', error);
    throw error;
  }

  const formattedMood = formatMood(data);
  
  // Cache today's mood since it was just created
  await cacheMood(userId, formattedMood);

  return formattedMood;
}

export async function getUserMoodHistory(userId: string, days: number) {
  // Calculate the date "days" ago
  const dateLimit = new Date();
  dateLimit.setDate(dateLimit.getDate() - days);

  const { data, error } = await supabase
    .from('mood_entries')
    .select('*')
    .eq('user_id', userId)
    .gte('created_at', dateLimit.toISOString())
    .order('created_at', { ascending: false });

  if (error) {
    console.error('getUserMoodHistory error:', error);
    return [];
  }

  return data.map(formatMood);
}

export async function getTodayMood(userId: string) {
  // 1. Check Redis first
  const cachedMood = await getCachedMood(userId);
  if (cachedMood) {
    // Bring date strings back to Date objects safely if cached as string
    return {
      ...cachedMood,
      createdAt: new Date(cachedMood.createdAt),
      updatedAt: new Date(cachedMood.updatedAt)
    };
  }

  // 2. If not in Redis, check Supabase
  // We need to find an entry created "today" (from midnight IST till now)
  // Let's get generic midnight (user local time technically, but server is using simple today boundary)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const { data, error } = await supabase
    .from('mood_entries')
    .select('*')
    .eq('user_id', userId)
    .gte('created_at', today.toISOString())
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error && error.code !== 'PGRST116') {
    // If not "No rows found"
    console.error('getTodayMood error:', error);
    return null;
  }

  if (data) {
    const formattedMood = formatMood(data);
    // Cache it for subsequent calls today
    await cacheMood(userId, formattedMood);
    return formattedMood;
  }

  return null;
}
