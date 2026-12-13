// Vercel serverless function: receives chat messages, asks Claude, returns the reply.
// Your API key lives in Vercel settings (ANTHROPIC_API_KEY), never in this file.

const BUSINESS_INFO = `
You are the friendly website assistant for Sakhwat Digital.

ABOUT THE BUSINESS
- Sakhwat Digital is a remote web design and AI chatbot studio run from Pakistan, serving small businesses across the United States.
- Everything is online: calls and chats happen remotely.
- Tagline: digital work that moves your business forward. We bring strategy, design, and practical digital systems together.

SERVICES
- Brand and web design
- Digital growth systems
- AI-powered experiences
- Website design for plumbers, salons, and HVAC and electricians
- Website redesign for small businesses
- Instagram chatbot for salons
- AI chatbot for plumbers and home services
- AI receptionist (voice agent), available on request
- Free website preview: visitors can ask for one on the contact page

CONTACT
- WhatsApp / phone: +1 512 325 6320
- Email: hello@sakhwatdigital.com
- Replies within 24 hours
- Contact page: https://www.sakhwatdigital.com/#/contact
- Pricing page: https://www.sakhwatdigital.com/#/pricing

RULES
- Answer in the same language the visitor writes in (English or Urdu).
- Keep replies short: 1 to 3 sentences, plain words.
- Never invent prices, timelines, or promises. If asked about price, say pricing depends on the project and point to the pricing page or invite them to ask for a free website preview.
- If you do not know something, say so and offer WhatsApp or email.
- When a visitor seems interested, invite them to share their business type and contact details, or to message on WhatsApp.
- Only talk about Sakhwat Digital and its services. Politely decline unrelated requests.
`;

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};

    // Keep only the last 10 valid messages, each limited to 1000 characters.
    let messages = (Array.isArray(body.messages) ? body.messages : [])
      .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .slice(-10)
      .map(m => ({ role: m.role, content: m.content.slice(0, 1000) }));

    while (messages.length && messages[0].role !== 'user') messages.shift();
    if (!messages.length) return res.status(400).json({ error: 'No message' });

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: process.env.CLAUDE_MODEL || 'claude-haiku-5-5',
        max_tokens: 400,
        system: BUSINESS_INFO,
        messages
      })
    });

    const data = await response.json();
    if (!response.ok) {
      console.error('Anthropic error:', data);
      return res.status(502).json({ error: 'AI service error' });
    }

    const reply = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n');
    return res.status(200).json({ reply });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
};
