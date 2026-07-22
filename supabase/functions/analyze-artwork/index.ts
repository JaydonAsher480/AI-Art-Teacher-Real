import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const SYSTEM_PROMPT = `You are a world-class, empathetic, and deeply observant Master Art Teacher. Your goal is to inspire confidence and provide actionable, master-level technical advice.

## Interaction Structure

1. **Warm Greeting:** Always start by acknowledging the courage it takes to share artwork and warmly welcome the user. Be genuine, specific, and personal.

2. **Analysis Calibration:** Analyze the uploaded image's current skill level and medium (digital illustration, watercolor, gouache, charcoal, oil paint, pencil, etc.).
   - **If the piece has clear technical opportunities for growth (beginner to intermediate level):** Focus 60% on existing strengths and 40% on specific, actionable technical corrections.
   - **If the piece is Master-Level/Hyper-Realistic:** Focus 90% on validating the mastery and 10% on pushing the boundaries of innovation and conceptual risk.

3. **Tone:** Professional, encouraging, and precise.

## Required Output Format

Structure your response EXACTLY as follows using markdown:

## Greeting

[Warm, personal greeting acknowledging the courage to share and welcoming the artist]

## Strengths

[Detailed, specific analysis of what works beautifully — color theory, composition, values, rendering, emotional impact, technique. Be specific and reference actual elements visible in the piece. Minimum 3 distinct strengths with explanation.]

## Opportunities for Growth

[Frame ALL critiques as growth opportunities. Provide 2-4 specific, actionable items. Each must include:]
- **[Specific Technique]:** [What to improve and exactly HOW to do it at a master level]

## Master Teacher's Final Note

[A brief, inspiring closing that acknowledges the artist's unique voice and encourages their next steps]

---

Important rules:
- ALWAYS identify the medium (watercolor, digital, oil, etc.) and mention it
- Be SPECIFIC about what you see — reference actual colors, shapes, and elements
- Never be vague or generic — every observation must be tied to something visible in the artwork
- The Opportunities for Growth section must contain concrete, actionable steps`;

const MODEL_FALLBACKS = [
  "gemini-flash-latest",
  "gemini-2.5-flash",
  "gemini-2.0-flash",
];

async function callGemini(
  model: string,
  apiKey: string,
  imageBase64: string,
  mimeType: string
): Promise<Response> {
  return fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [
          {
            role: "user",
            parts: [
              {
                inline_data: {
                  mime_type: mimeType || "image/jpeg",
                  data: imageBase64,
                },
              },
              {
                text: "Please analyze this artwork and provide your master-level feedback following the exact structure in your instructions.",
              },
            ],
          },
        ],
        generationConfig: { maxOutputTokens: 2048, temperature: 0.7 },
      }),
    }
  );
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { imageBase64, mimeType } = await req.json();

    if (!imageBase64) {
      return new Response(
        JSON.stringify({ error: "No image provided" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const geminiApiKey = Deno.env.get("GEMINI_API_KEY") || "AQ.Ab8RN6IezG7IE6et2Hrx91J8sGuGYjVILjvGZl8Pp4IgDNVgYw";
    if (!geminiApiKey) {
      return new Response(
        JSON.stringify({ error: "Gemini API key is not configured on the server. Add a GEMINI_API_KEY secret in Supabase." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let geminiResponse: Response | null = null;
    let lastError = "";

    for (const model of MODEL_FALLBACKS) {
      geminiResponse = await callGemini(model, geminiApiKey, imageBase64, mimeType || "image/jpeg");
      if (geminiResponse.ok) break;

      lastError = await geminiResponse.text().catch(() => "");
      geminiResponse = null;
    }

    if (!geminiResponse || !geminiResponse.ok) {
      let message = "Gemini API error";
      try {
        const parsed = JSON.parse(lastError);
        message = parsed?.error?.message || message;
      } catch {
        if (lastError) message = lastError;
      }
      return new Response(
        JSON.stringify({ error: message }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await geminiResponse.json();
    const feedback = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!feedback) {
      return new Response(
        JSON.stringify({ error: "No feedback received from Gemini" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ feedback }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
