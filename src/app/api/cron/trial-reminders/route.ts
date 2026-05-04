import { NextResponse } from 'next/server';
import { findUsersWithExpiringTrials } from '@/lib/supabaseService';
import { sendTrialEndingReminderEmail } from '@/lib/mailer';

export async function GET(req: Request) {
  try {
    // Verify cron secret
    const { searchParams } = new URL(req.url);
    const secret = searchParams.get('secret');

    if (!secret || secret !== process.env.CRON_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();

    // Find users whose trial ends tomorrow (within 24-48 hours)
    const tomorrowStart = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const tomorrowEnd = new Date(now.getTime() + 48 * 60 * 60 * 1000);

    const trialEndsTomorrow = await findUsersWithExpiringTrials(tomorrowStart, tomorrowEnd);

    // Find users whose trial ends today (within 0-24 hours)
    const todayEnd = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const trialEndsToday = await findUsersWithExpiringTrials(now, todayEnd);

    let sentCount = 0;

    // Send "trial ends tomorrow" emails
    for (const user of trialEndsTomorrow) {
      try {
        await sendTrialEndingReminderEmail(user.email, user.freeTrialPlan!, 1);
        sentCount++;
        console.log(`[Cron] Sent "trial ends tomorrow" email to ${user.email}`);
      } catch (err) {
        console.error(`[Cron] Failed to send reminder to ${user.email}:`, err);
      }
    }

    // Send "trial ends today" emails
    for (const user of trialEndsToday) {
      try {
        await sendTrialEndingReminderEmail(user.email, user.freeTrialPlan!, 0);
        sentCount++;
        console.log(`[Cron] Sent "trial ends today" email to ${user.email}`);
      } catch (err) {
        console.error(`[Cron] Failed to send reminder to ${user.email}:`, err);
      }
    }

    return NextResponse.json({
      status: 'ok',
      tomorrowCount: trialEndsTomorrow.length,
      todayCount: trialEndsToday.length,
      totalSent: sentCount,
    }, { status: 200 });

  } catch (error) {
    console.error('Cron Trial Reminder Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
