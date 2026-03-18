import dbConnect from './src/lib/mongodb';
import { User, PlanType } from './src/models/User';
import { checkAndDowngradeSubscription } from './src/lib/subscriptionHelper';

async function verify() {
  await dbConnect();
  
  // Create a dummy user for testing
  const testEmail = 'test-expiry@example.com';
  let user = await User.findOne({ email: testEmail });
  
  if (!user) {
    user = new User({
      name: 'Test Expiry',
      email: testEmail,
      plan: PlanType.CORE,
      subscriptionEndsAt: new Date(Date.now() - 1000 * 60 * 60), // 1 hour ago
      isVerified: true
    });
  } else {
    user.plan = PlanType.CORE;
    user.subscriptionEndsAt = new Date(Date.now() - 1000 * 60 * 60);
  }
  
  console.log('Before check:', { email: user.email, plan: user.plan, endsAt: user.subscriptionEndsAt });
  
  const isModified = await checkAndDowngradeSubscription(user as any);
  
  console.log('Is Modified:', isModified);
  console.log('After check:', { email: user.email, plan: user.plan, endsAt: user.subscriptionEndsAt });
  
  if (isModified && user.plan === PlanType.FREE) {
    console.log('SUCCESS: User downgraded correctly.');
  } else {
    console.log('FAILURE: Downgrade logic failed.');
  }
  
  process.exit(0);
}

verify().catch(console.error);
