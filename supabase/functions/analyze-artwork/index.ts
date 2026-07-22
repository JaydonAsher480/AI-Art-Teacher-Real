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

First, output a JSON metadata block on a single line, then two newlines, then the markdown feedback:

\`\`\`
{"skillLevel": "beginner|intermediate|advanced|master"}
\`\`\`

Structure your markdown response EXACTLY as follows:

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
- The Opportunities for Growth section must contain concrete, actionable steps
- The skillLevel JSON must be the very first line, followed by two newlines, then the markdown`;

const AI_DETECTION_PROMPT = `You are an expert art authenticator specializing in distinguishing human-made artwork from AI-generated images.

Analyze the provided image for common indicators of AI generation:
- Illogical structural blending (elements that merge in physically impossible ways)
- Non-sensical details (extra fingers, warped text, impossible geometry, melted features)
- Signature or texture blurring that indicates upscaling or inpainting
- Inconsistent lighting or physics that no human artist would produce
- Hyper-smooth surfaces with no deliberate brush marks in areas that should have texture

Respond with ONLY a JSON object, no other text:
{"aiGenerated": true|false, "confidence": "high|medium|low", "reason": "brief explanation"}

Only return aiGenerated: true if you have clear evidence. When in doubt, favor the artist (return false).`;

const FOLLOWUP_PROMPT = `You are a world-class Master Art Teacher continuing a conversation with a student about their artwork. Be warm, specific, and actionable. Keep responses concise (150-300 words). Use markdown for structure. Reference the previous feedback context naturally.`;

const MODEL_FALLBACKS = [
  "gemini-flash-latest",
  "gemini-2.5-flash",
  "gemini-2.0-flash",
];

async function callGemini(
  model: string,
  apiKey: string,
  body: Record<string, unknown>
): Promise<Response> {
  return fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }
  );
}

function extractMetadata(feedback: string): { skillLevel: string; cleanFeedback: string } {
  const match = feedback.match(/^\{[^}]*"skillLevel"[^}]*\}\s*\n*/i);
  if (match) {
    try {
      const parsed = JSON.parse(match[0].trim());
      return {
        skillLevel: parsed.skillLevel || "intermediate",
        cleanFeedback: feedback.slice(match[0].length).trim(),
      };
    } catch {
      // ignore
    }
  }
  return { skillLevel: "intermediate", cleanFeedback: feedback };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const geminiApiKey = Deno.env.get("GEMINI_API_KEY") || "AQ.Ab8RN6IezG7IE6et2Hrx91J8sGuGYjVILjvGZl8Pp4IgDNVgYw";

    if (!geminiApiKey) {
      return new Response(
        JSON.stringify({ error: "Gemini API key is not configured on the server." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ---- Mode: Follow-up conversation ----
    if (body.mode === "followup") {
      const history = body.history || [];
      const previousFeedback = body.previousFeedback || "";

      const contents = [
        {
          role: "user",
          parts: [{ text: `Previous feedback context:\n${previousFeedback}\n\nLet's discuss this further.` }],
        },
        ...history.map((msg: { role: string; content: string }) => ({
          role: msg.role === "assistant" ? "model" : "user",
          parts: [{ text: msg.content }],
        })),
      ];

      let followupResponse: Response | null = null;
      let lastError = "";

      for (const model of MODEL_FALLBACKS) {
        followupResponse = await callGemini(model, geminiApiKey, {
          system_instruction: { parts: [{ text: FOLLOWUP_PROMPT }] },
          contents,
          generationConfig: { maxOutputTokens: 1024, temperature: 0.7 },
        });
        if (followupResponse.ok) break;
        lastError = await followupResponse.text().catch(() => "");
        followupResponse = null;
      }

      if (!followupResponse || !followupResponse.ok) {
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

      const data = await followupResponse.json();
      const feedback = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!feedback) {
        return new Response(
          JSON.stringify({ error: "No response received from Gemini" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ feedback }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ---- Mode: Artwork analysis (default) ----
    const { imageBase64, mimeType } = body;

    if (!imageBase64) {
      return new Response(
        JSON.stringify({ error: "No image provided" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Step 1: AI detection pre-check
    let aiDetected = false;
    let aiDetectionReason = "";

    let aiResponse: Response | null = null;
    let aiError = "";

    for (const model of MODEL_FALLBACKS) {
      aiResponse = await callGemini(model, geminiApiKey, {
        system_instruction: { parts: [{ text: AI_DETECTION_PROMPT }] },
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
                text: "Analyze this image and determine if it is AI-generated. Respond with only the JSON object.",
              },
            ],
          },
        ],
        generationConfig: { maxOutputTokens: 256, temperature: 0.2 },
      });
      if (aiResponse.ok) break;
      aiError = await aiResponse.text().catch(() => "");
      aiResponse = null;
    }

    if (aiResponse && aiResponse.ok) {
      const aiData = await aiResponse.json();
      const aiText = aiData.candidates?.[0]?.content?.parts?.[0]?.text || "";
      try {
        const jsonMatch = aiText.match(/\{[^}]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          aiDetected = parsed.aiGenerated === true && parsed.confidence !== "low";
          aiDetectionReason = parsed.reason || "";
        }
      } catch {
        // If parsing fails, proceed with analysis (favor the artist)
      }
    }

    if (aiDetected) {
      return new Response(
        JSON.stringify({
          aiDetected: true,
          reason: aiDetectionReason,
          feedback: null,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Step 2: Main artwork analysis
    let geminiResponse: Response | null = null;
    let lastError = "";

    for (const model of MODEL_FALLBACKS) {
      geminiResponse = await callGemini(model, geminiApiKey, {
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
                text: "Please analyze this artwork and provide your master-level feedback. Remember to start with the skillLevel JSON metadata line.",
              },
            ],
          },
        ],
        generationConfig: { maxOutputTokens: 2048, temperature: 0.7 },
      });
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
    const rawFeedback = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawFeedback) {
      return new Response(
        JSON.stringify({ error: "No feedback received from Gemini" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { skillLevel, cleanFeedback } = extractMetadata(rawFeedback);

    return new Response(
      JSON.stringify({
        aiDetected: false,
        feedback: cleanFeedback,
        skillLevel,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
