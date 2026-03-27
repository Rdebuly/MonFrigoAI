export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
};
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { prompt, imageBase64 } = req.body;

  const messages = [
    {
      role: "user",
      content: imageBase64
        ? [
            { type: "image_url", image_url: { url: `data:image/jpeg;base64,${imageBase64}` } },
            { type: "text", text: prompt },
          ]
        : prompt,
    },
  ];

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o",
        max_tokens: 1000,
        messages,
      }),
    });

    const data = await response.json();
    console.log("ERREUR OPENAI :", data);
    const result = data.choices?.[0]?.message?.content || "";
    res.status(200).json({ result });
  } catch (error) {
    res.status(500).json({ error: "API error" });
  }
}