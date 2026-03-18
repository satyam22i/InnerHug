import { IUser, PlanType } from '@/models/User';

/**
 * Checks if a user's subscription has expired and downgrades them to the FREE plan if so.
 * Returns true if the user was modified and needs to be saved.
 */
export async function checkAndDowngradeSubscription(user: IUser): Promise<boolean> {
  if (user.plan === PlanType.FREE) {
    return false;
  }

  if (user.subscriptionEndsAt && new Date() > user.subscriptionEndsAt) {
    console.log(`[Subscription] Plan ${user.plan} expired for ${user.email}. Downgrading to FREE.`);
    user.plan = PlanType.FREE;
    user.subscriptionEndsAt = undefined;
    // Note: We don't call user.save() here to allow the caller to handle it (e.g., alongside other updates)
    return true;
  }

  return false;
}
