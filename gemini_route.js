// CORS Preflight pour /api/gemini
if (url.pathname === "/api/gemini" && request.method === "OPTIONS") {
  return new Response(null, {
    headers: {
      "Access-Control-Allow-Origin": "https://dynamiclab.art",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}

// Proxy sécurisé Gemini API
if (url.pathname === "/api/gemini" && request.method === "POST") {
  try {
    const { prompt, systemInstruction, model = "gemini-2.5-flash" } = await request.json();

    if (!prompt || typeof prompt !== "string" || prompt.length > 2500) {
      return new Response(JSON.stringify({ error: "Prompt invalide ou trop long (max 2500 chars)" }), {
        status: 400,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "https://dynamiclab.art"
        }
      });
    }

    const endpoint = `https://googleapis.com{model}:generateContent?key=${env.GEMINI_API_KEY}`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(systemInstruction && {
          systemInstruction: { parts: [{ text: systemInstruction }] }
        }),
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    const data = await response.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    return new Response(JSON.stringify({ reply, raw: data }), {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "https://dynamiclab.art"
      }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "https://dynamiclab.art"
      }
    });
  }
}
