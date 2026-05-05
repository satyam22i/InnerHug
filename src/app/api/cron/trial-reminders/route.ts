import { NextResponse } from 'next/server';
import { findUsersWithExpiringTrials } from '@/lib/supabaseService';
import { sendTrialEndingReminderEmail } from '@/lib/mailer';

export async function GET(req: Request) {
  try {
    // Vercel Cron sends: Authorization: Bearer <CRON_SECRET>
    const authHeader = req.headers.get('authorization');
    const expectedToken = `Bearer ${process.env.CRON_SECRET}`;

    if (!authHeader || authHeader !== expectedToken) {
      console.warn('[Cron] Unauthorized attempt to call trial-reminders');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();
    console.log(`[Cron] trial-reminders started at ${now.toISOString()}`);

    // "Trial ends today"     → expires in 0–24 hours from now
    const todayWindowStart = now;
    const todayWindowEnd   = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    // "Trial ends tomorrow"  → expires in 24–48 hours from now (no overlap with today)
    const tomorrowWindowStart = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const tomorrowWindowEnd   = new Date(now.getTime() + 48 * 60 * 60 * 1000);

    const [trialEndsToday, trialEndsTomorrow] = await Promise.all([
      findUsersWithExpiringTrials(todayWindowStart, todayWindowEnd),
      findUsersWithExpiringTrials(tomorrowWindowStart, tomorrowWindowEnd),
    ]);

    console.log(`[Cron] Found ${trialEndsToday.length} expiring today, ${trialEndsTomorrow.length} expiring tomorrow`);

    let sentCount = 0;

    // Send "trial ends today" emails
    for (const user of trialEndsToday) {
      try {
        await sendTrialEndingReminderEmail(user.email, user.freeTrialPlan!, 0);
        sentCount++;
        console.log(`[Cron] ✓ "ends today" email sent → ${user.email}`);
      } catch (err) {
        console.error(`[Cron] ✗ Failed to send "ends today" to ${user.email}:`, err);
      }
    }

    // Send "trial ends tomorrow" emails
    for (const user of trialEndsTomorrow) {
      try {
        await sendTrialEndingReminderEmail(user.email, user.freeTrialPlan!, 1);
        sentCount++;
        console.log(`[Cron] ✓ "ends tomorrow" email sent → ${user.email}`);
      } catch (err) {
        console.error(`[Cron] ✗ Failed to send "ends tomorrow" to ${user.email}:`, err);
      }
    }

    console.log(`[Cron] trial-reminders done. Total emails sent: ${sentCount}`);

    return NextResponse.json({
      status: 'ok',
      ranAt: now.toISOString(),
      todayCount: trialEndsToday.length,
      tomorrowCount: trialEndsTomorrow.length,
      totalSent: sentCount,
    }, { status: 200 });

  } catch (error) {
    console.error('[Cron] trial-reminders fatal error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

