const fs = require('fs');
const mongoose = require('mongoose');
const Razorpay = require('razorpay');

// read .env.local
const envFile = fs.readFileSync('.env.local', 'utf8');
const env = {};
envFile.split(/\r?\n/).forEach(line => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) env[match[1]] = match[2];
});

const razorpay = new Razorpay({
  key_id: env.RAZORPAY_KEY_ID,
  key_secret: env.RAZORPAY_KEY_SECRET,
});

async function findAndCancel() {
  mongoose.connect(env.MONGODB_URI);
  const db = mongoose.connection;
  
  const userColl = db.collection('users');
  // Find users who have plan != FREE
  const activeUsers = await userColl.find({
    plan: { $ne: 'FREE' },
    razorpaySubscriptionId: { $exists: true, $ne: null }
  }).toArray();

  if (activeUsers.length === 0) {
    console.log("No active subscription found in db.");
    process.exit(0);
  }

  for (const user of activeUsers) {
    console.log(`Checking user: ${user.email} subId: ${user.razorpaySubscriptionId}`);
    try {
      const sub = await razorpay.subscriptions.fetch(user.razorpaySubscriptionId);
      console.log(`  - status in razorpay: ${sub.status}`);
      if (sub.status === 'authenticated' || sub.status === 'active') {
        console.log(`  - attempting to cancel...`);
        const result = await razorpay.subscriptions.cancel(user.razorpaySubscriptionId, false);
        console.log(`  - success: ${result.status}`);
      } else {
        console.log(`  - Cannot cancel subscription in status: ${sub.status}`);
        try {
           await razorpay.subscriptions.cancel(user.razorpaySubscriptionId, false);
        } catch(e) {
           console.log(`  - Expected error if we try to cancel it again:`, e.error ? e.error : e);
        }
      }
    } catch(err) {
       console.log(`  - Razorpay Fetch Error:`, err.error ? err.error : err);
    }
  }

  process.exit(0);
}

findAndCancel();
