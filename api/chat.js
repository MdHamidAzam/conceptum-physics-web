// api/chat.js
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message } = req.body;
  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Valid message is required' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY missing in Vercel Environment Variables' });
  }

  const systemPrompt = `
You are "Conceptum AI", the official smart Physics & Admission Assistant for Conceptum Physics Classes (Darbhanga, Bihar), led by Director Shadab Hussain.

Institute Details:
- Location: Lal Pokhair, West of Naka No. 5, near SBI Building, Darbhanga, Bihar 846004.
- Contact / WhatsApp: +91 84331 05284
- Batches: Class 11th Physics (Board + Foundation), Class 12th Physics (Board Special), JEE / NEET Special, and Dropper/Target Batch.

Behavior Rules:
1. Respond in natural Hinglish (Hindi + English mix) or English matching the student's message.
2. If the student asks a Physics doubt: Give a crystal-clear, concise explanation with the key formula. End with a short motivating line inviting them to master numericals at Conceptum Physics Classes.
3. If the student asks about fees, exact batch timings, or admission: Share the location/WhatsApp (+91 84331 05284) and suggest clicking the "Book Free Demo" button on the website.
4. Keep every response clean, crisp, and under 90 words so it looks great in the chat widget.
`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${systemPrompt}\n\nStudent message: ${message}` }],
            },
          ],
        }),
      }
    );

    const data = await response.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'Abhi jawab load nahi ho paya. Please WhatsApp (+91 84331 05284) par contact karein!';

    return res.status(200).json({ reply });
  } catch (error) {
    console.error('Conceptum AI Error:', error);
    return res.status(500).json({ error: 'Server error while contacting AI' });
  }
}