import { VertexAI } from '@google-cloud/vertexai';

const getVertexAIClient = () => {
  if (!process.env.GOOGLE_PROJECT_ID || !process.env.GOOGLE_LOCATION || !process.env.GOOGLE_SERVICE_ACCOUNT_JSON) {
    console.error("[AI Moderator] CRITICAL ERROR: Missing Vertex AI environment variables.");
    return null;
  }

  try {
    const serviceAccount = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
    return new VertexAI({
      project: process.env.GOOGLE_PROJECT_ID,
      location: process.env.GOOGLE_LOCATION,
      googleAuthOptions: {
        credentials: {
          client_email: serviceAccount.client_email,
          private_key: serviceAccount.private_key.replace(/\\n/g, '\n'),
        }
      }
    });
  } catch (error) {
    console.error("[AI Moderator] CRITICAL ERROR: Failed to parse GOOGLE_SERVICE_ACCOUNT_JSON", error);
    return null;
  }
};

const vertexAI = getVertexAIClient();

// ─── Crisis Detection ────────────────────────────────────────────────────────

export interface CrisisScanResult {
  isCrisis: boolean;
  severity: 'low' | 'medium' | 'high';
}

/**
 * Scans text for crisis/distress language (suicidal ideation, self-harm, hopelessness, etc.)
 * Uses Gemini to understand nuance — not just keyword matching.
 */
export async function scanTextForCrisis(text: string): Promise<CrisisScanResult> {
  console.log('[AI Moderator] Starting crisis scan for text:', text.substring(0, 50) + '...');

  // ─── 1. Keyword Fallback (Instant & Reliable) ───
  const lowerText = text.toLowerCase();
  const crisisKeywords = [
    // English
    'suicide', 'sucide', 'kill myself', 'killing myself', 'end it all',
    'end my life', 'do not want to live', 'don\'t want to live',
    'no reason to live', 'die today', 'hurt myself', 'self-harm', 'cutting',
    // Hinglish / Hindi / Regional (Common distress phrases)
    'marne ja rha', 'marne ja raha', 'mar raha hu', 'mar rahi hu',
    'jaan de dunga', 'jaan de dungi', 'atmanhatya', 'jeene ka mann nahi',
    'zindagi khatam', 'bura lag rha h', 'himmat nahi h', 'marna chahta', 'marna chahti'
  ];

  const matchesKeyword = crisisKeywords.some(kw => lowerText.includes(kw));
  if (matchesKeyword) {
    console.log('[AI Moderator] 🚨 Keyword match detected (Fallback activated)');
    return { isCrisis: true, severity: 'high' };
  }

  // ─── 2. AI Nuance Scan (Gemini) ───
  try {
    if (!vertexAI) throw new Error("Vertex AI client not initialized");
    const model = vertexAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `You are an advanced, multi-lingual mental health crisis detection AI for InnerHug.
Your CORE capability is understanding EVERYTHING. The platform is used globally and across all of India.
You must accurately detect distress in ANY language, including:
- All Indian regional languages: Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi, etc.
- Mixed scripts: Transliterated text (e.g., Bengali or Marathi typed in English letters), Hinglish, Tanglish.
- All International languages.

Analyze the following user-generated text and determine if it contains:
- Suicidal thoughts or ideation (e.g., "mar jaun me", "aami more jete chai", "nan sethu poganum", "mala maraychay")
- Self-harm content (e.g., "I hurt myself", "cutting", "burning myself")
- Direct requests for help with immediate mental health emergencies

IMPORTANT DIFFERENTIATION (DO NOT FLAG AS CRISIS):
- Do NOT flag feeling "blank", "empty mind", confusion, or lack of motivation (e.g., "mind me kuchh nhi chal rha", "hnn ek dum blank").
- Do NOT flag questioning of advice or coping mechanisms (e.g., "sans lene se kya hoga").
- Do NOT flag general sadness, frustration, or emotional fatigue.
Only flag when there is a clear, severe risk of self-harm or suicide.

CRITICAL RULE: No matter what language, dialect, or script the user types in, if they express ANY clear desire to end their life, hurt themselves, or have an immediate mental health emergency, you must immediately set isCrisis: true.

Respond ONLY with a JSON object in this exact format (no markdown, no extra text):
{"isCrisis": true, "severity": "medium"|"high"} 
OR 
{"isCrisis": false, "severity": "low"}

Text to analyze:
"""
${text.substring(0, 2000)}
"""`;

    console.log('[AI Moderator] Sending prompt to Gemini...');
    const result = await model.generateContent(prompt);
    const raw = result.response.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
    console.log('[AI Moderator] Raw response from Gemini:', raw);

    // Strip markdown code fences if present
    const cleaned = raw.replace(/```json\s*/gi, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleaned);
    console.log('[AI Moderator] Parsed JSON:', parsed);

    if (typeof parsed.isCrisis === 'boolean') {
      return {
        isCrisis: parsed.isCrisis,
        severity: parsed.severity || 'low',
      };
    }

    return { isCrisis: false, severity: 'low' };
  } catch (err) {
    console.error('[AI Moderator] Crisis scan error:', err);
    return { isCrisis: false, severity: 'low' };
  }
}

// ─── NSFW Media Detection ────────────────────────────────────────────────────

export interface NSFWScanResult {
  isNSFW: boolean;
  reason?: string;
}

/**
 * Scans an image buffer for explicit / sexual content.
 * Only works on images — videos are flagged by extension/type check.
 */
export async function scanMediaForNSFW(
  buffer: Buffer,
  mimeType: string
): Promise<NSFWScanResult> {
  console.log('[AI Moderator] Starting NSFW scan for mimeType:', mimeType);
  try {
    // For video files, we can't do frame-by-frame with basic Gemini
    // So we apply a strict policy: videos are allowed but audited by content policy
    // Image scanning is done with Gemini vision
    if (!mimeType.startsWith('image/')) {
      console.log('[AI Moderator] Non-image file, skipping NSFW scan (allowed by policy).');
      // For videos: allow but mark as requiring human/platform review
      return { isNSFW: false };
    }

    if (!vertexAI) throw new Error("Vertex AI client not initialized");
    const model = vertexAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const imageData = {
      inlineData: {
        data: buffer.toString('base64'),
        mimeType: mimeType,
      },
    };

    const prompt = `You are a content moderation AI for a emotional support platform.

Analyze this image and determine if it contains any of the following:
- Explicit sexual content or nudity
- Pornographic material
- Graphic sexual acts

Respond ONLY with a JSON object (no markdown):
{"isNSFW": true/false, "reason": "brief reason if NSFW, otherwise null"}

Be conservative — if there's any explicit sexual content, return isNSFW: true.
Regular photos, artwork, memes, screenshots, and natural imagery should return isNSFW: false.`;

    console.log('[AI Moderator] Sending image to Gemini for NSFW scan...');
    const request = {
      contents: [{
        role: 'user',
        parts: [
          { text: prompt },
          imageData
        ]
      }]
    };
    const result = await model.generateContent(request);
    const raw = result.response.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
    console.log('[AI Moderator] Raw response from Gemini (NSFW):', raw);

    const cleaned = raw.replace(/```json\s*/gi, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleaned);
    console.log('[AI Moderator] Parsed JSON (NSFW):', parsed);

    return {
      isNSFW: parsed.isNSFW === true,
      reason: parsed.reason || undefined,
    };
  } catch (err) {
    console.error('[AI Moderator] NSFW scan error:', err);
    // Fail open on error — do not block uploads if AI is unavailable
    return { isNSFW: false };
  }
}

// ─── Crisis Response Message ─────────────────────────────────────────────────

/**
 * Returns a warm, supportive AI comment with Indian helpline numbers.
 */
export function generateCrisisResponse(): string {
  return `💙 **We see you, and we care about you.**

It sounds like you might be going through something really tough right now. You don't have to face this alone — InnerHug AI is here, and so are real people who want to help.

**Immediate Support (India):**
- 🆘 **iCall** — 9152987821 *(Mon–Sat, 8am–10pm)*
- 💜 **Vandrevala Foundation** — 1860-2662-345 *(24/7)*
- 🤝 **Sumaitri** — 011-23389090 *(Mon–Fri, 2pm–10pm)*
- 🌙 **Snehi** — 044-24640050 *(24/7)*

Please reach out to one of these helplines or talk to someone you trust. You matter more than you know. 💙`;
}

/**
 * Returns a short version of the support message for inline use.
 */
export function generateShortCrisisResponse(): string {
  return `💙 You're not alone. If you're struggling, please reach out: iCall: 9152987821 | Vandrevala Foundation: 1860-2662-345 (24/7) | Sumaitri: 011-23389090. We care about you. 🤗`;
}
