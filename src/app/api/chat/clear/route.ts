import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { ChatSession } from '@/models/ChatSession';
import { getUserIdFromRequest } from '@/lib/authMiddleware';
import { findUserById } from '@/lib/supabaseService';

export async function DELETE(req: Request) {
    try {
        const userId = await getUserIdFromRequest(req);

        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { persona } = await req.json();

        if (!persona) {
            return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
        }

        await dbConnect();

        // Verify user exists in Supabase
        const user = await findUserById(userId);
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Clear the chat session messages
        const session = await ChatSession.findOne({ userId, persona });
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
