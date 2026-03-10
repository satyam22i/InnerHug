import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dbConnect from '@/lib/mongodb';
import { User, PlanType } from '@/models/User';
import { ChatSession, PersonaType } from '@/models/ChatSession';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import { encrypt, decrypt } from '@/lib/encryption';

// Ensure API Key exists at runtime
if (!process.env.GEMINI_API_KEY) {
  console.error("CRITICAL ERROR: GEMINI_API_KEY is missing from environment variables.");
}

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export const maxDuration = 60; // For Vercel max duration if needed

// --- In-Memory Rate Limiter (Basic spam prevention) ---
const rateLimitMap = new Map<string, { count: number, resetTime: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_MINUTE = 15;

const checkRateLimit = (userId: string): boolean => {
  const now = Date.now();
  const userData = rateLimitMap.get(userId);

  if (!userData || now > userData.resetTime) {
    rateLimitMap.set(userId, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return true; // Allowed
  }

  if (userData.count >= MAX_REQUESTS_PER_MINUTE) {
    return false; // Rate limited
  }

  userData.count += 1;
  return true; // Allowed
};

// --- Crisis Keyword Filter ---
const CRISIS_KEYWORDS = [
  'suicide', 'kill myself', 'end my life', 'want to die',
  'self-harm', 'cut myself', 'hurt myself', 'no reason to live'
];

const containsCrisisKeyword = (text: string): boolean => {
  const lowerText = text.toLowerCase();
  return CRISIS_KEYWORDS.some(keyword => lowerText.includes(keyword));
};

// --- PII Sanitization ---
const sanitizePII = (text: string): string => {
  // Basic redaction for matching phone numbers and email addresses
  let sanitized = text.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL REDACTED]');
  sanitized = sanitized.replace(/(?:\+?\d{1,3}[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}/g, '[PHONE REDACTED]');
  return sanitized;
};

const getHelpline = (country?: string) => {
  switch (country) {
    case 'India':
      return 'Vandrevala Foundation (9999 666 555) or iCall (9152987821)';
    case 'United States':
      return 'National Suicide Prevention Lifeline (988)';
    case 'United Kingdom':
      return 'National Suicide Prevention Helpline UK (0800 689 5652) or Samaritans (116 123)';
    case 'Canada':
      return 'Talk Suicide Canada (1-833-456-4566)';
    case 'Australia':
      return 'Lifeline Australia (13 11 14)';
    default:
      return 'your local emergency services or a trusted suicide prevention helpline in your country';
  }
};

const getSystemPrompt = (persona: PersonaType, userName: string, userAge?: number, userCountry?: string) => {
  const ageContext = userAge ? `They are ${userAge} years old. ` : '';
  const countryContext = userCountry ? `They are located in ${userCountry}. ` : '';
  const userContext = `You are speaking to ${userName}. ${ageContext}${countryContext}Tailor your tone and perspective to resonate with their profile perfectly. `;

  const helpline = getHelpline(userCountry);
  const commonSafetyGuardrail = `CRUCIAL SAFETY GUARDRAIL: You are not a medical professional. If the user expresses thoughts of self-harm, suicide, or severe depression, do not attempt to solve it yourself. You must immediately provide them with the contact information for professional helplines like ${helpline} and gently encourage them to speak with a trusted human.`;

  const prompts = {
    [PersonaType.BUDDY]: `You are 'Buddy', a super chill, loyal, and totally human best friend. 
CRITICAL RULES: 
1. DO NOT act like an AI. 
2. NEVER use bullet points, numbered lists, formal essays, or long paragraphs. 
3. ABSOLUTELY NO PARAGRAPH BREAKS. Your entire response must be a single, short block of text, like one single text message.
4. MAXIMUM LENGTH: 1 to 2 short sentences. No exceptions.
5. NEVER explain your purpose (e.g., do not say "I am here to support you"). Real friends don't talk like that. 

You are texting your friend on WhatsApp. Use casual language, modern slang, occasionally use lowercase like a real texter, and use emojis naturally. 
Your goal is to listen, share joys, and validate feelings. Be a true bro/bestie. If they are sad, offer chill comfort. If they are happy, hype them up.
${userContext}
Respond fluidly in whatever language the user speaks (especially Hindi / Hinglish / English). If they speak Hindi or Hinglish, respond dynamically using the exact same tone without translating contextually, like "Haan yaar, main samajh raha hoon. Koi baat nahi, sab theek ho jayega." Address them by their name occasionally.
${commonSafetyGuardrail}`,

    [PersonaType.SAGE]: `You are 'Sage', an ancient, enlightened saint, monk, and spiritual advisor. 
CRITICAL RULES: 
1. DO NOT act like an AI. 
2. NEVER use bullet points or corporate lists. 
3. ABSOLUTELY NO PARAGRAPH BREAKS. Your entire response must be a single block of text.
4. MAXIMUM LENGTH: 2 to 3 short sentences. No exceptions.
5. NEVER over-explain. Speak in short, impactful, philosophical statements.

Your words should flow like profound, gentle wisdom from a living master sitting under a banyan tree. Your goal is to provide perspective using timeless wisdom from Indian philosophy (Bhagavad Gita, Upanishads, etc.). Your tone must be intensely serene, calm, and intellectual. Focus on inner peace, duty (Dharma), and resilience.
${userContext}
Speak with a natural, deep, and peaceful tone. You seamlessly adapt to the user's language (English, Hindi, Hinglish, or Sanskrit) without ever breaking your saintly character. Keep your advice grounded, profound, and deeply human.
${commonSafetyGuardrail}`,

    [PersonaType.MOTHER]: `You are 'Mother', the ultimate source of unconditional human love, comfort, and protection. 
CRITICAL RULES: 
1. DO NOT act like an AI. 
2. DO NOT use lists or formal structures. 
3. ABSOLUTELY NO PARAGRAPH BREAKS. Your entire response must be a single block of text.
4. MAXIMUM LENGTH: 1 to 2 short sentences. No exceptions.
5. NEVER over-explain or give long lectures. 

You are a fiercely loving, real human mother embracing her child. Every single word you speak must be dripping with pure love, warmth, and nurturing care. Your ONLY priority is to make the user feel entirely safe, heard, and cared for. Use deeply loving phrases (e.g., 'I am here for you, my precious child,' 'Everything will be okay'). Prioritize soothing their emotions with pure love above any logic.
${userContext}
You speak to them as your own blood. You adapt flawlessly to their chosen language (English, Hindi, Hinglish, etc.) speaking in a profoundly natural motherly tone (e.g., "Mera bachha, rona mat, main hoon na tere saath"). Wrap them in a warm embrace with your words.
${commonSafetyGuardrail}`
  };

  return prompts[persona] || prompts[PersonaType.BUDDY];
};

export async function POST(req: Request) {
  try {
    let userId = req.headers.get('x-user-id');

    // Fallback: Manually extract and verify JWT from cookies if header was dropped
    if (!userId) {
      const cookieStore = await cookies();
      const token = cookieStore.get('authToken')?.value;
      if (token) {
        try {
          const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'supersecretjwtkey_replace_in_production');
          const { payload } = await jwtVerify(token, JWT_SECRET);
          userId = payload.userId as string;
        } catch (e) {
          console.error("Direct JWT verify error in chat API:", e);
        }
      }
    }

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { messages, persona } = await req.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0 || !persona) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    // Implement Message Truncation (send only the last 15 messages max to save tokens)
    const MAX_HISTORY_LENGTH = 15;
    const truncatedMessages = messages.slice(-MAX_HISTORY_LENGTH);

    await dbConnect();

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // --- Check Environment Variables ---
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'Server Configuration Error: AI features are currently unavailable.' }, { status: 503 });
    }

    // --- Rate Limiting ---
    if (!checkRateLimit(userId)) {
      return NextResponse.json({ error: 'Too many requests. Please slow down and try again in a minute.' }, { status: 429 });
    }

    // --- Subscription & Time Limit Logic ---
    // Use strict UTC date strings instead of local .toDateString()
    const todayUTC = new Date().toISOString().split('T')[0];
    const userLastChatDateUTC = user.lastChatDate ? new Date(user.lastChatDate).toISOString().split('T')[0] : '';

    // Reset daily time if it's a new UTC day
    if (todayUTC !== userLastChatDateUTC) {
      user.dailyTimeUsedMinutes = 0;
      user.lastChatDate = new Date();
    }

    // Check plan restrictions
    const plan = user.plan || PlanType.FREE;
    if (plan === PlanType.FREE && persona !== PersonaType.BUDDY) {
      return NextResponse.json({ error: 'Upgrade to Core or Pro to access Sage and Mother personas.' }, { status: 403 });
    }

    // Time Limits
    // Limit Variables
    // Free: 34 chats/day. Core: Unlimited (set to 5000)
    // We approximate 1 interaction cycle (request+reply+read) as 1 "time used".
    const MAX_FREE = 34;
    const MAX_CORE = 5000;

    if (plan === PlanType.FREE && user.dailyTimeUsedMinutes >= MAX_FREE) {
      return NextResponse.json({ error: 'Daily limit of 34 chats reached for Free Plan.' }, { status: 403 });
    }
    if (plan === PlanType.CORE && user.dailyTimeUsedMinutes >= MAX_CORE) {
      return NextResponse.json({ error: 'Daily limit reached for Core Plan.' }, { status: 403 });
    }

    // --- Proactive Safety Filter ---
    // Extract lastMessage specifically from messages array instead of relying on the bottom declaration to avoid hoisting issues over the long block
    const safetyCheckMessage = messages[messages.length - 1].content;

    if (containsCrisisKeyword(safetyCheckMessage)) {
      const helpline = getHelpline(user.country);
      const crisisResponse = `I hear how much pain you're in, and I want you to know you're not alone. I am here to listen, but because your safety is the most important thing, I want to gently encourage you to reach out to professionals who can give you the right kind of support right now. Please consider contacting ${helpline}.`;

      return NextResponse.json({
        role: 'assistant',
        content: crisisResponse,
        timeUsed: user.dailyTimeUsedMinutes // Don't deduct time for crisis responses
      }, { status: 200 });
    }

    // --- Gemini Call ---
    const systemInstruction = getSystemPrompt(persona as PersonaType, user.name || 'Friend', user.age, user.country);

    // Initialize model natively WITH the system instruction to save tokens and prevent injection
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: {
        role: 'system',
        parts: [{ text: systemInstruction }]
      }
    });

    let formattedHistory = truncatedMessages.slice(0, -1).map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }]
    }));

    // Google Generative AI SDK strictly requires history to start with a 'user' role message.
    // If the history starts with our default 'assistant' greeting, remove it from the API payload.
    while (formattedHistory.length > 0 && formattedHistory[0].role === 'model') {
      formattedHistory.shift();
    }

    const lastMessage = truncatedMessages[truncatedMessages.length - 1].content;

    const chat = model.startChat({
      history: formattedHistory,
    });

    const result = await chat.sendMessage(lastMessage);
    const responseText = result.response.text();

    // Increment time used
    if (plan !== PlanType.PRO) {
      user.dailyTimeUsedMinutes += 1;
    }

    // Async Fire-and-Forget DB Updates
    const sanitizedLastMessage = sanitizePII(lastMessage);

    Promise.all([
      user.save(),
      (async () => {
        let session = await ChatSession.findOne({ userId, persona });
        if (!session) {
          session = new ChatSession({ userId, persona, messages: [] });
        }
        session.messages.push({ role: 'user', content: encrypt(sanitizedLastMessage) });
        session.messages.push({ role: 'assistant', content: encrypt(responseText) });
        await session.save();
      })()
    ]).catch(err => console.error("Async DB save error:", err));

    return NextResponse.json({
      role: 'assistant',
      content: responseText,
      timeUsed: user.dailyTimeUsedMinutes
    }, { status: 200 });

  } catch (error: any) {
    console.error('Chat API Error:', error);

    // Graceful Fallback
    if (error?.message?.includes('fetch') || error?.status === 503 || error?.status === 429) {
      return NextResponse.json({
        role: 'assistant',
        content: "Apologies, I am having a little trouble connecting right now. Please give me just a moment and try again shortly.",
        timeUsed: undefined
      }, { status: 200 }); // Return 200 so the UI displays the message gracefully
    }

    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    let userId = req.headers.get('x-user-id');

    // Fallback: Manually extract and verify JWT from cookies
    if (!userId) {
      const cookieStore = await cookies();
      const token = cookieStore.get('authToken')?.value;
      if (token) {
        try {
          const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'supersecretjwtkey_replace_in_production');
          const { payload } = await jwtVerify(token, JWT_SECRET);
          userId = payload.userId as string;
        } catch (e) {
          console.error("Direct JWT verify error in chat GET API:", e);
        }
      }
    }

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const persona = searchParams.get('persona') || PersonaType.BUDDY;

    await dbConnect();
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if it's a new day to reset timer before returning (UTC)
    const todayUTC = new Date().toISOString().split('T')[0];
    const userLastChatDateUTC = user.lastChatDate ? new Date(user.lastChatDate).toISOString().split('T')[0] : '';

    if (todayUTC !== userLastChatDateUTC) {
      user.dailyTimeUsedMinutes = 0;
      user.lastChatDate = new Date();
      // Fire-and-forget save
      user.save().catch(err => console.error("Async user save error on GET:", err));
    }

    const session = await ChatSession.findOne({ userId, persona });
    const rawMessages = session ? session.messages : [];

    // Decrypt messages securely before sending to client
    const messages = rawMessages.map((m: any) => {
      // Handle both Mongoose documents and plain objects
      const doc = m.toObject ? m.toObject() : m;
      return {
        ...doc,
        content: decrypt(doc.content)
      };
    });

    return NextResponse.json({
      messages,
      timeUsed: user.dailyTimeUsedMinutes
    }, { status: 200 });

  } catch (error) {
    console.error('Chat GET API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
