const fs = require('fs');
const Razorpay = require('razorpay');

// read .env.local
const envFile = fs.readFileSync('.env.local', 'utf8');
const env = {};
envFile.split('\n').forEach(line => {
  const match = line.match(/^([^=]+)=(.*)$/);
  if (match) env[match[1]] = match[2];
});

const razorpay = new Razorpay({
  key_id: env.RAZORPAY_KEY_ID,
  key_secret: env.RAZORPAY_KEY_SECRET,
});

async function testCancel() {
  const subId = 'sub_SbgcgY3p1D9zXA';
  try {
    console.log(`Fetching subscription: ${subId}`);
    const sub = await razorpay.subscriptions.fetch(subId);
    console.log('Status before cancel:', sub.status);
    
    console.log('Attempting to cancel EXACTLY like route.ts...');
    // No second parameter just like in route.ts
    const result = await razorpay.subscriptions.cancel(subId);
    console.log('Success!', result.status);
  } catch (error) {
    console.error('Error canceling subscription EXACT CODE:', error.error ? error.error : error);
  }
}

testCancel();
