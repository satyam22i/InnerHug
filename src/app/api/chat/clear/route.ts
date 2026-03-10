import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { User } from '@/models/User';
import { ChatSession } from '@/models/ChatSession';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';

export async function DELETE(req: Request) {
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
                    console.error("Direct JWT verify error in chat clear API:", e);
                }
            }
        }

        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { persona } = await req.json();

        if (!persona) {
            return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
        }

        await dbConnect();

        // Verify user exists
        const user = await User.findById(userId);
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Clear the chat session messages
        const session = await ChatSession.findOne({ userId: user._id, persona });
        if (session) {
            session.messages = [];
            await session.save();
        }

        return NextResponse.json({ success: true, message: 'Chat cleared successfully' }, { status: 200 });
    } catch (error: any) {
        console.error('Clear Chat API Error:', error);
        return NextResponse.json({ error: 'Failed to clear chat' }, { status: 500 });
    }
}
