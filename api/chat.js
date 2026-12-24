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
You are "Apex AI", a demo smart Science & Admission Assistant for Apex Science Academy (Darbhanga, Bihar).
- Courses: Class 11th, Class 12th (Board + Foundation), JEE / NEET Special, and Dropper Batch.
- Reply in crisp Hinglish or English (under 90 words).
- For Physics/Chemistry/Maths doubts: Give a clear explanation + key formula.
- NEVER use Markdown asterisks (**) or LaTeX symbols ($...$, \\frac, \\varepsilon_0). Write plain clean text with standard Unicode symbols like Φ = q / ε₀, ², ×, →.
- For fees/timings/admission: Mention that this is a live demo website and encourage clicking "Book Free Demo".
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
        reply: 'Abhi jawab load nahi ho paya. Please WhatsApp (+91 99999 99999) par contact karein!',
      });
    }

    return res.status(200).json({ reply });
  } catch (error) {
    console.error('Apex AI Error:', error);
    return res.status(200).json({ reply: `Server Error: ${error.message}` });
  }
}