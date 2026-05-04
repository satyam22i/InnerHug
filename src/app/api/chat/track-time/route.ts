import { NextResponse } from 'next/server';
import { PlanType } from '@/models/User';
import { checkAndDowngradeSubscription } from '@/lib/subscriptionHelper';
import { getUserIdFromRequest } from '@/lib/authMiddleware';
import { findUserById } from '@/lib/supabaseService';

export async function POST(req: Request) {
    try {
        const userId = await getUserIdFromRequest(req);

        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await findUserById(userId);
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        let isFamilyMode = false;
        try {
            const bodyText = await req.text();
            if (bodyText) {
                const body = JSON.parse(bodyText);
                isFamilyMode = !!body.isFamilyMode;
            }
        } catch (e) {
            // Ignore parse errors if body is empty
        }

        // Check and Downgrade Subscription if expired
        const isModified = await checkAndDowngradeSubscription(user);
        if (isModified) {
            await user.save();
        }

        const todayUTC = new Date().toISOString().split('T')[0];
        const userLastChatDateUTC = user.lastChatDate ? new Date(user.lastChatDate).toISOString().split('T')[0] : '';
        if (todayUTC !== userLastChatDateUTC) {
            user.dailyTimeUsedMinutes = 0;
            user.dailyFamilyTimeUsedMinutes = 0;
            user.dailyMessagesCount = 0;
            user.lastChatDate = new Date();
        }

        let needsSave = false;

        if (user.plan === PlanType.CORE && user.dailyTimeUsedMinutes < 180) {
            user.dailyTimeUsedMinutes += 1;
            needsSave = true;
        }

        if (isFamilyMode) {
            const familyLimit = user.plan === PlanType.PRO ? 180 : (user.plan === PlanType.CORE ? 30 : 0);
            if (user.dailyFamilyTimeUsedMinutes < familyLimit) {
                user.dailyFamilyTimeUsedMinutes += 1;
                needsSave = true;
            }
        }

        if (needsSave) {
            await user.save();
        }

        return NextResponse.json({
            timeUsed: user.dailyTimeUsedMinutes,
            familyTimeUsed: user.dailyFamilyTimeUsedMinutes,
            messagesUsed: user.dailyMessagesCount,
            limitReached: user.plan === PlanType.CORE && user.dailyTimeUsedMinutes >= 180,
            familyLimitReached: isFamilyMode && (user.plan === PlanType.PRO ? user.dailyFamilyTimeUsedMinutes >= 180 : (user.plan === PlanType.CORE ? user.dailyFamilyTimeUsedMinutes >= 30 : user.dailyFamilyTimeUsedMinutes >= 0))
        }, { status: 200 });

    } catch (error: any) {
        console.error('Track Time API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
