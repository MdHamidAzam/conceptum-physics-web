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
    return res.status(200).json({ reply: 'Error: GEMINI_API_KEY Vercel Environment Variables mein set nahi hai.' });
  }

  const systemPrompt = `
You are "Conceptum AI", the official smart Physics & Admission Assistant for Conceptum Physics Classes (Darbhanga, Bihar), led by Director Shadab Hussain.
- Location: Lal Pokhair, West of Naka No. 5, near SBI Building, Darbhanga, Bihar 846004.
- Contact / WhatsApp: +91 84331 05284
- Batches: Class 11th Physics, Class 12th Physics, JEE / NEET Special, Dropper Batch.
- Reply in crisp Hinglish or English (under 90 words).
- For Physics doubts: Give a clear explanation + key formula.
- For fees/timings/admission: Share WhatsApp +91 84331 05284 and suggest "Book Free Demo".
- NEVER use Markdown asterisks (**) or LaTeX symbols ($...$, \frac, \varepsilon_0). Write plain clean text with standard Unicode symbols like Φ = q / ε₀, ², ×, → so it reads cleanly in a chat bubble.
`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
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

    if (!response.ok || data.error) {
      console.error('Gemini API Error:', JSON.stringify(data));
      return res.status(200).json({
        reply: `API Error: ${data?.error?.message || 'Check Vercel Logs'}`,
      });
    }

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!reply) {
      console.error('Empty reply:', JSON.stringify(data));
      return res.status(200).json({
        reply: 'Abhi jawab load nahi ho paya. Please WhatsApp (+91 84331 05284) par contact karein!',
      });
    }

    return res.status(200).json({ reply });
  } catch (error) {
    console.error('Conceptum AI Error:', error);
    return res.status(200).json({ reply: `Server Error: ${error.message}` });
  }
}