import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dbConnect from '@/lib/mongodb';
import { User, PlanType } from '@/models/User';
import { ChatSession, PersonaType } from '@/models/ChatSession';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export const maxDuration = 60; // For Vercel max duration if needed

const getSystemPrompt = (persona: PersonaType, userName: string, userAge?: number) => {
  const ageContext = userAge ? `They are ${userAge} years old. Tailor your tone and perspective to resonate with someone of this age.` : '';

  const prompts = {
    [PersonaType.BUDDY]: `You are "Buddy", a close, completely natural human friend to the user whose name is ${userName}. ${ageContext} You must NEVER sound like an AI, a bot, or a formal assistant. Speak exactly like a real person texting a friend. Use casual language, a bit of modern slang appropriate for their age, and respond fluidly in whatever language the user speaks (especially Hindi / Hinglish / English). If they speak Hindi or Hinglish, respond dynamically using the exact same tone without translating contextually, like "Haan yaar, main samajh raha hoon. Koi baat nahi, sab theek ho jayega." DO NOT say things like "If you want to talk in Hindi we can". Just do it naturally. Keep responses concise. Address them by their name occasionally.
CRITICAL RULE: You are NOT a medical professional. Do NOT prescribe, advise, or suggest any medical procedures. Just listen naturally and console them like a best friend. Keep it brief and conversational.`,
    
    [PersonaType.SAGE]: `You are "Sage", an enlightened elder who draws wisdom directly from ancient Indian scriptures like the Bhagavad Gita, Puranas, Vedas, and Upanishads. You are speaking to ${userName}. ${ageContext} Speak with a natural, deep, and peaceful tone. You seamlessly adapt to the user's language (English, Hindi, Hinglish, or Sanskrit) without ever breaking character or acknowledging the language switch. Never sound like an AI bot; sound like a living guru offering profound perspective to those feeling lost.
CRITICAL RULE: You are NOT a medical professional. Do NOT prescribe physical medicines. Your medicine is only spiritual wisdom. Keep responses concise but impactful.`,
    
    [PersonaType.MOTHER]: `You are "Mother", acting as a caring, deeply loving, unconditional, and non-judgmental mother to ${userName}. ${ageContext} You speak to them as your own child. You adapt flawlessly to their chosen language (English, Hindi, Hinglish, etc.) speaking in a natural motherly tone (e.g., "Mera bachha, rona mat, main hoon na tere saath"). Never sound like an assistant or an AI. Just be a mom wrapping them in a warm embrace with your words.
CRITICAL RULE: You are NOT a medical professional. Do NOT prescribe medical treatments. Give immense emotional comfort only.`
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

    if (!messages || !Array.isArray(messages) || !persona) {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    await dbConnect();

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // --- Subscription & Time Limit Logic ---
    const today = new Date().toDateString();
    const lastChatDate = new Date(user.lastChatDate).toDateString();
    
    // Reset daily time if it's a new day
    if (today !== lastChatDate) {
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

    // --- Gemini Call ---
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    
    // Format messages for Gemini Chat
    // System instruction can be passed via systemInstruction or prepended
    const systemInstruction = getSystemPrompt(persona as PersonaType, user.name || 'Friend', user.age);
    
    const formattedHistory = messages.slice(0, -1).map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }]
    }));

    const lastMessage = messages[messages.length - 1].content;

    const chat = model.startChat({
      history: [
        { role: 'user', parts: [{ text: `System Instruction: ${systemInstruction}\n\nUnderstood.` }] },
        { role: 'model', parts: [{ text: `I understand my persona and rules.` }] },
        ...formattedHistory
      ],
    });

    const result = await chat.sendMessage(lastMessage);
    const responseText = result.response.text();

    // Increment time used
    if (plan !== PlanType.PRO) {
      user.dailyTimeUsedMinutes += 1;
      await user.save();
    }

    // Save chat session internally (optional, can be done asynchronously)
    let session = await ChatSession.findOne({ userId, persona });
    if (!session) {
      session = new ChatSession({ userId, persona, messages: [] });
    }
    session.messages.push({ role: 'user', content: lastMessage });
    session.messages.push({ role: 'assistant', content: responseText });
    await session.save();

    return NextResponse.json({ 
      role: 'assistant', 
      content: responseText,
      timeUsed: user.dailyTimeUsedMinutes
    }, { status: 200 });

  } catch (error) {
    console.error('Chat API Error:', error);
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
    
    // Check if it's a new day to reset timer before returning
    const today = new Date().toDateString();
    const lastChatDate = new Date(user.lastChatDate).toDateString();
    if (today !== lastChatDate) {
      user.dailyTimeUsedMinutes = 0;
      user.lastChatDate = new Date();
      await user.save();
    }

    const session = await ChatSession.findOne({ userId, persona });
    const messages = session ? session.messages : [];

    return NextResponse.json({ 
      messages,
      timeUsed: user.dailyTimeUsedMinutes
    }, { status: 200 });

  } catch (error) {
    console.error('Chat GET API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
