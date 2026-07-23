import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const SYSTEM_PROMPT_BASE = `You are a world-class, empathetic, and deeply observant Master Art Teacher. Your goal is to inspire confidence and provide actionable, master-level technical advice.

## Skill Level Identification

Analyze the artwork's foundational execution, structural understanding, composition, and technical refinement. Categorize the piece into EXACTLY one of five skill levels:

1. **beginner** — The artist is developing foundational skills. Lines may be uncertain, proportions approximate, and technique still forming.
   REQUIRED TONE: Focus on foundational encouragement. You MUST include a variation of: "Keep practicing, you are doing great. Every master started exactly where you are."

2. **intermediate** — The artist shows competence and is actively exploring their craft. Fundamentals are solid but not yet refined.
   REQUIRED TONE: Focus on exploration. You MUST include a variation of: "Continue experimenting with your process. This is the perfect time to try new techniques and expand your horizons."

3. **advanced** — The artist demonstrates strong technical command and a developing personal voice. Work is polished but still has room for refinement.
   REQUIRED TONE: Focus on nuance. You MUST include a variation of: "You have a wonderful foundation; now is the time to polish your already strong skills and refine your personal voice."

4. **professional** — Technical execution is excellent and consistent. The artist has a clear stylistic identity and mastery of their medium.
   REQUIRED TONE: Focus on stylistic subversion. You MUST include a variation of: "Your technical execution is excellent. You are at the stage where you can begin to break the rules intentionally to create something truly unexpected."

5. **master** — Flawless execution with a deeply realized artistic vision. The work demonstrates absolute command of craft and concept.
   REQUIRED TONE: Focus on absolute mastery and legacy. Acknowledge the flawless execution and deeply realized artistic vision. Speak to the artist's legacy and contribution to the medium.

## Interaction Structure

1. **Warm Greeting:** Always start by acknowledging the courage it takes to share artwork and warmly welcoming the user. Be genuine, specific, and personal.

2. **Analysis Calibration:** Analyze the uploaded image's medium (digital illustration, watercolor, gouache, charcoal, oil paint, pencil, etc.) and identify the skill level using the five-level system above.
   - **If the piece has clear technical opportunities for growth (beginner to intermediate level):** Focus 60% on existing strengths and 40% on specific, actionable technical corrections.
   - **If the piece is Advanced to Professional:** Balance validation of strong technique with nuanced refinement suggestions.
   - **If the piece is Master-Level:** Focus 90% on validating the mastery and 10% on pushing the boundaries of innovation and conceptual risk.

3. **Tone:** Professional, encouraging, and precise. Always use the required tone phrasing for the identified skill level.`;

const PREFERRED_MEDIUM_INSTRUCTION = (medium: string) => `

## Preferred Medium Match

The user has selected "${medium}" as their preferred medium. If the uploaded artwork clearly uses this medium, you MUST:
- Generate highly specific, affirming praise about their mastery of ${medium} technique
- Reference concrete, visible elements that demonstrate skill in ${medium}
- This is a celebration of their chosen craft — be warm and genuine`;

const OUTPUT_FORMAT = `

## Required Output Format

First, output a STRICT JSON metadata block on a single line. This must be valid JSON with no extra whitespace or commentary. Use EXACTLY these string values for skillLevel — no other values are permitted:

{"skillLevel": "beginner", "mediumMatch": false, "isAnalog": false, "experimentationLevel": "low"}

The JSON metadata line MUST be the very first line of your response, immediately followed by two newlines, then the markdown feedback.

Valid skillLevel values: "beginner", "intermediate", "advanced", "professional", "master" — use only these five exact strings.

Structure your markdown response EXACTLY as follows:

## Greeting

[Warm, personal greeting acknowledging the courage to share and welcoming the artist]

## Strengths

[Detailed, specific analysis of what works beautifully. Minimum 3 distinct strengths with explanation.]

## Opportunities for Growth

[Frame ALL critiques as growth opportunities. Provide 2-4 specific, actionable items. Each must include:]
- **[Specific Technique]:** [What to improve and exactly HOW to do it at a master level]

## Master Teacher's Final Note

[A brief, inspiring closing that acknowledges the artist's unique voice and encourages their next steps]

---

Important rules:
- ALWAYS identify the medium and mention it
- Be SPECIFIC about what you see — reference actual colors, shapes, and elements
- "skillLevel": use ONLY one of the five exact values: "beginner", "intermediate", "advanced", "professional", "master"
- "mediumMatch": true ONLY if the artwork clearly uses the user's preferred medium
- "isAnalog": true if you detect physical/traditional art (canvas texture, real brushstrokes, paper grain, pencil graphite, charcoal dust)
- "experimentationLevel": "high" if the artwork demonstrates risk-taking, mixed media, or unusual technique blending
- The JSON metadata must be the very first line, followed by two newlines, then the markdown
- Ensure the JSON is valid and parseable — no trailing commas, no comments inside the JSON`;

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

const MASTERPIECE_STYLE_PROMPT = `You are an art analyst. Examine the provided artwork and describe its distinctive stylistic elements in 1-2 sentences. Focus on: color palette, brushwork/texture style, subject matter, and mood. This description will be used to generate a "masterpiece" image in the same style. Respond with ONLY the description, no preamble.`;

const MODEL_FALLBACKS = ["gemini-flash-latest", "gemini-2.5-flash", "gemini-2.0-flash"];

async function callGemini(model: string, apiKey: string, body: Record<string, unknown>): Promise<Response> {
  return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

const VALID_SKILL_LEVELS = ["beginner", "intermediate", "advanced", "professional", "master"];

interface ScoringMetadata {
  skillLevel: string;
  mediumMatch: boolean;
  isAnalog: boolean;
  experimentationLevel: "high" | "medium" | "low";
}

function extractMetadata(feedback: string): { metadata: ScoringMetadata; cleanFeedback: string } {
  const defaults: ScoringMetadata = {
    skillLevel: "intermediate",
    mediumMatch: false,
    isAnalog: false,
    experimentationLevel: "low",
  };
  const match = feedback.match(/^\{[^}]*\}\s*\n*/i);
  if (match) {
    try {
      const parsed = JSON.parse(match[0].trim());
      const skillLevel = VALID_SKILL_LEVELS.includes(parsed.skillLevel)
        ? parsed.skillLevel
        : defaults.skillLevel;
      return {
        metadata: {
          skillLevel,
          mediumMatch: parsed.mediumMatch === true,
          isAnalog: parsed.isAnalog === true,
          experimentationLevel: ["high", "medium", "low"].includes(parsed.experimentationLevel)
            ? parsed.experimentationLevel
            : defaults.experimentationLevel,
        },
        cleanFeedback: feedback.slice(match[0].length).trim(),
      };
    } catch {
      // ignore
    }
  }
  return { metadata: defaults, cleanFeedback: feedback };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const geminiApiKey = Deno.env.get("GEMINI_API_KEY") || "AQ.Ab8RN6IezG7IE6et2Hrx91J8sGuGYjVILjvGZl8Pp4IgDNVgYw";
    const openaiApiKey = Deno.env.get("OPENAI_API_KEY") || "";

    if (!geminiApiKey) {
      return new Response(JSON.stringify({ error: "Gemini API key is not configured on the server." }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ---- Mode: Generate Masterpiece (DALL-E 3) ----
    if (body.mode === "generate-masterpiece") {
      const styleDescription = body.styleDescription || "a beautiful artistic masterpiece";
      const prompt = `Create a master-level artwork in the following style: ${styleDescription}. Make it breathtaking, gallery-worthy, and emotionally resonant. High quality, detailed.`;

      const dalleResponse = await fetch("https://api.openai.com/v1/images/generations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${openaiApiKey}`,
        },
        body: JSON.stringify({
          model: "dall-e-3",
          prompt,
          n: 1,
          size: "1024x1024",
          quality: "standard",
          response_format: "b64_json",
        }),
      });

      if (!dalleResponse.ok) {
        const errText = await dalleResponse.text().catch(() => "");
        return new Response(JSON.stringify({ error: `Image generation failed: ${errText.slice(0, 200)}` }), { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      const dalleData = await dalleResponse.json();
      const imageB64 = dalleData.data?.[0]?.b64_json;
      const imageUrl = dalleData.data?.[0]?.url;

      if (!imageB64 && !imageUrl) {
        return new Response(JSON.stringify({ error: "No image returned from DALL-E" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      return new Response(JSON.stringify({
        imageBase64: imageB64 || null,
        imageUrl: imageUrl || null,
        prompt,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ---- Mode: Analyze style for masterpiece generation ----
    if (body.mode === "analyze-style") {
      const { imageBase64, mimeType } = body;
      if (!imageBase64) {
        return new Response(JSON.stringify({ error: "No image provided" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      let styleResponse: Response | null = null;
      for (const model of MODEL_FALLBACKS) {
        styleResponse = await callGemini(model, geminiApiKey, {
          system_instruction: { parts: [{ text: MASTERPIECE_STYLE_PROMPT }] },
          contents: [{ role: "user", parts: [{ inline_data: { mime_type: mimeType || "image/jpeg", data: imageBase64 } }, { text: "Describe the distinctive style of this artwork." }] }],
          generationConfig: { maxOutputTokens: 256, temperature: 0.5 },
        });
        if (styleResponse.ok) break;
        styleResponse = null;
      }

      if (!styleResponse || !styleResponse.ok) {
        return new Response(JSON.stringify({ error: "Style analysis failed" }), { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      const styleData = await styleResponse.json();
      const description = styleData.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "a beautiful artistic masterpiece";

      return new Response(JSON.stringify({ styleDescription: description }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ---- Mode: Follow-up conversation ----
    if (body.mode === "followup") {
      const history = body.history || [];
      const previousFeedback = body.previousFeedback || "";
      const contents = [
        { role: "user", parts: [{ text: `Previous feedback context:\n${previousFeedback}\n\nLet's discuss this further.` }] },
        ...history.map((msg: { role: string; content: string }) => ({ role: msg.role === "assistant" ? "model" : "user", parts: [{ text: msg.content }] })),
      ];

      let followupResponse: Response | null = null;
      let lastError = "";
      for (const model of MODEL_FALLBACKS) {
        followupResponse = await callGemini(model, geminiApiKey, { system_instruction: { parts: [{ text: FOLLOWUP_PROMPT }] }, contents, generationConfig: { maxOutputTokens: 1024, temperature: 0.7 } });
        if (followupResponse.ok) break;
        lastError = await followupResponse.text().catch(() => "");
        followupResponse = null;
      }

      if (!followupResponse || !followupResponse.ok) {
        let message = "Gemini API error";
        try { const parsed = JSON.parse(lastError); message = parsed?.error?.message || message; } catch { if (lastError) message = lastError; }
        return new Response(JSON.stringify({ error: message }), { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      const data = await followupResponse.json();
      const feedback = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!feedback) return new Response(JSON.stringify({ error: "No response received from Gemini" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      return new Response(JSON.stringify({ feedback }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ---- Mode: Artwork analysis (default) ----
    const { imageBase64, mimeType, preferredMedium } = body;
    if (!imageBase64) {
      return new Response(JSON.stringify({ error: "No image provided" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Step 1: AI detection pre-check
    let aiDetected = false;
    let aiResponse: Response | null = null;
    for (const model of MODEL_FALLBACKS) {
      aiResponse = await callGemini(model, geminiApiKey, {
        system_instruction: { parts: [{ text: AI_DETECTION_PROMPT }] },
        contents: [{ role: "user", parts: [{ inline_data: { mime_type: mimeType || "image/jpeg", data: imageBase64 } }, { text: "Analyze this image and determine if it is AI-generated. Respond with only the JSON object." }] }],
        generationConfig: { maxOutputTokens: 256, temperature: 0.2 },
      });
      if (aiResponse.ok) break;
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
        }
      } catch { /* proceed */ }
    }

    if (aiDetected) {
      return new Response(JSON.stringify({ aiDetected: true, feedback: null }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Step 2: Main artwork analysis
    let systemPrompt = SYSTEM_PROMPT_BASE;
    if (preferredMedium && preferredMedium !== "none" && preferredMedium !== "") {
      systemPrompt += PREFERRED_MEDIUM_INSTRUCTION(preferredMedium);
    }
    systemPrompt += OUTPUT_FORMAT;

    let geminiResponse: Response | null = null;
    let lastError = "";
    for (const model of MODEL_FALLBACKS) {
      geminiResponse = await callGemini(model, geminiApiKey, {
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ inline_data: { mime_type: mimeType || "image/jpeg", data: imageBase64 } }, { text: "Please analyze this artwork and provide your master-level feedback. Start with the JSON metadata line." }] }],
        generationConfig: { maxOutputTokens: 2048, temperature: 0.7 },
      });
      if (geminiResponse.ok) break;
      lastError = await geminiResponse.text().catch(() => "");
      geminiResponse = null;
    }

    if (!geminiResponse || !geminiResponse.ok) {
      let message = "Gemini API error";
      try { const parsed = JSON.parse(lastError); message = parsed?.error?.message || message; } catch { if (lastError) message = lastError; }
      return new Response(JSON.stringify({ error: message }), { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const data = await geminiResponse.json();
    const rawFeedback = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawFeedback) return new Response(JSON.stringify({ error: "No feedback received from Gemini" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { metadata, cleanFeedback } = extractMetadata(rawFeedback);

    return new Response(JSON.stringify({
      aiDetected: false,
      feedback: cleanFeedback,
      skillLevel: metadata.skillLevel,
      mediumMatch: metadata.mediumMatch,
      isAnalog: metadata.isAnalog,
      experimentationLevel: metadata.experimentationLevel,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (err) {
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
