import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { User, PlanType } from '@/models/User';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import { checkAndDowngradeSubscription } from '@/lib/subscriptionHelper';

export async function POST(req: Request) {
    try {
        let userId = req.headers.get('x-user-id');

        if (!userId) {
            const cookieStore = await cookies();
            const token = cookieStore.get('authToken')?.value;
            if (token) {
                try {
                    const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'supersecretjwtkey_replace_in_production');
                    const { payload } = await jwtVerify(token, JWT_SECRET);
                    userId = payload.userId as string;
                } catch (e) {
                    console.error("Direct JWT verify error in track-time:", e);
                }
            }
        }

        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();
        const user = await User.findById(userId);
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Check and Downgrade Subscription if expired
        const isModified = await checkAndDowngradeSubscription(user);
        if (isModified) {
            await user.save();
        }

        // Only CORE plan uses actual time tracking. FREE uses messages, PRO is unlimited.
        if (user.plan !== PlanType.CORE) {
            return NextResponse.json({
                timeUsed: user.dailyTimeUsedMinutes,
                messagesUsed: user.dailyMessagesCount
            }, { status: 200 });
        }

        const todayUTC = new Date().toISOString().split('T')[0];
        const userLastChatDateUTC = user.lastChatDate ? new Date(user.lastChatDate).toISOString().split('T')[0] : '';

        if (todayUTC !== userLastChatDateUTC) {
            user.dailyTimeUsedMinutes = 0;
            user.dailyMessagesCount = 0;
            user.lastChatDate = new Date();
        }

        if (user.dailyTimeUsedMinutes < 180) {
            user.dailyTimeUsedMinutes += 1;
            await user.save();
        }

        return NextResponse.json({
            timeUsed: user.dailyTimeUsedMinutes,
            messagesUsed: user.dailyMessagesCount,
            limitReached: user.dailyTimeUsedMinutes >= 180
        }, { status: 200 });

    } catch (error: any) {
        console.error('Track Time API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
