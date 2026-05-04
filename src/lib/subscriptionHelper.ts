import { User, PlanType } from '@/models/User';

/**
 * Checks if a user's subscription has expired and downgrades them to the FREE plan if so.
 * Also checks if a free trial has expired without being charged.
 * Returns true if the user was modified and needs to be saved.
 */
export async function checkAndDowngradeSubscription(user: User): Promise<boolean> {
  if (user.plan === PlanType.FREE) {
    return false;
  }

  // Check if paid subscription has expired
  if (user.subscriptionEndsAt && new Date() > user.subscriptionEndsAt) {
    console.log(`[Subscription] Plan ${user.plan} expired for ${user.email}. Downgrading to FREE.`);
    user.plan = PlanType.FREE;
    user.subscriptionEndsAt = undefined;
    return true;
  }

  // Safety net: Check if free trial has expired but user wasn't charged
  // (webhook should handle this, but this covers edge cases)
  if (user.freeTrialPlan && user.freeTrialEndsAt && new Date() > user.freeTrialEndsAt) {
    // Trial expired — if no subscriptionEndsAt set, the charge hasn't gone through yet
    // Give a 2-day grace period for Razorpay to process the charge
    const gracePeriodEnd = new Date(user.freeTrialEndsAt.getTime() + 2 * 24 * 60 * 60 * 1000);
    if (new Date() > gracePeriodEnd && !user.subscriptionEndsAt) {
      console.log(`[Subscription] Free trial expired for ${user.email} with no charge. Downgrading to FREE.`);
      user.plan = PlanType.FREE;
      user.freeTrialPlan = undefined;
      user.freeTrialStartedAt = undefined;
      user.freeTrialEndsAt = undefined;
      user.freeTrialDuration = undefined;
      user.razorpaySubscriptionId = undefined;
      return true;
    }
  }

  return false;
}
