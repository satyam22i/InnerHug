
import { scanTextForCrisis } from './src/lib/aiModerator';
import dotenv from 'dotenv';
dotenv.config();

async function testAI() {
  console.log('Testing AI Crisis Detection...');
  console.log('API Key present:', !!process.env.GEMINI_API_KEY);
  
  const testText = "i feel i do sucide today 😭";
  console.log('Test text:', testText);
  
  try {
    const result = await scanTextForCrisis(testText);
    console.log('Result:', JSON.stringify(result, null, 2));
  } catch (err) {
    console.error('Test failed:', err);
  }
}

testAI();
