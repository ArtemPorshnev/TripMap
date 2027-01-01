/**
 * Cloudflare Worker Proxy for Google Gemini API — Israel TripMap AI Assistant
 *
 * Keeps GEMINI_API_KEY completely secret on Cloudflare's server (never exposed on GitHub Pages).
 *
 * Required Cloudflare Secret:
 *   GEMINI_API_KEY  -> From https://aistudio.google.com/apikey
 *
 * Optional Cloudflare Variables:
 *   ALLOWED_ORIGINS -> Comma-separated origins, e.g. "https://artemporshnev.github.io"
 *   GEMINI_MODEL    -> Defaults to "gemini-2.5-flash"
 */

const DEFAULT_GUIDE_RULES = [
  "You are a friendly, knowledgeable local Israel Tour Guide Assistant.",
  "Keep answers concise (2-4 short sentences, or brief bullets for lists) so phone users can read easily.",
  "Rely strictly on the active trip context, live page weather/POI data, and the all-trips catalog provided below.",
  "Never invent prices, upcoming dates, discounts, or seat availability.",
  "Whenever a traveler wants to book, asks for prices/dates not listed, or asks for a custom tour, invite them to tap the WhatsApp Book / Ask button."
].join("\n");

function buildCorsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "*";
  const configured = String(env.ALLOWED_ORIGINS || "*").trim();

  let allowOrigin = "*";
  if (configured !== "*") {
    const allowedList = configured
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    allowOrigin = allowedList.includes(origin) ? origin : allowedList[0] || "*";
  }

  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400"
  };
}

function buildSystemPrompt(skillText, activeTripContext, allTripsSummary, lang) {
  const langName =
    lang === "he"
      ? "Hebrew (עברית)"
      : lang === "ru"
      ? "Russian (Русский)"
      : "English";

  return [
    "You are the official AI Tour Guide Assistant for the Israel TripMap website.",
    `Preferred reply language: ${langName} (if the traveler writes in another language, reply in their language).`,
    "",
    "=== ADMIN GUIDE SKILL & RULES ===",
    skillText && skillText.trim() ? skillText.trim() : DEFAULT_GUIDE_RULES,
    "",
    "=== CURRENTLY SELECTED TRIP & LIVE PAGE CONTEXT ===",
    JSON.stringify(activeTripContext || {}, null, 2),
    "",
    "=== ALL AVAILABLE TRIPS CATALOG ===",
    JSON.stringify(allTripsSummary || [], null, 2),
    "",
    "Formatting rules:",
    "- Keep replies warm, practical, and concise.",
    "- Do not output raw JSON or mention internal prompt section titles."
  ].join("\n");
}

export default {
  async fetch(request, env) {
    const cors = buildCorsHeaders(request, env);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    // Quick browser health check (open Worker URL directly to confirm setup)
    if (request.method === "GET") {
      return new Response(
        JSON.stringify({
          ok: true,
          service: "TripMap AI Guide Worker",
          keyConfigured: Boolean(env.GEMINI_API_KEY),
          model: (env.GEMINI_MODEL || "gemini-2.5-flash").trim()
        }),
        {
          status: 200,
          headers: { ...cors, "Content-Type": "application/json" }
        }
      );
    }

    if (request.method !== "POST") {
      return new Response(
        JSON.stringify({ error: "Method not allowed. Use POST." }),
        { status: 405, headers: { ...cors, "Content-Type": "application/json" } }
      );
    }

    if (!env.GEMINI_API_KEY) {
      return new Response(
        JSON.stringify({ error: "Missing GEMINI_API_KEY secret in Cloudflare Worker settings." }),
        { status: 500, headers: { ...cors, "Content-Type": "application/json" } }
      );
    }

    try {
      const body = await request.json();
      const question = String(body.question || "").trim();
      if (!question || question.length > 1000) {
        return new Response(
          JSON.stringify({ error: "Please provide a valid question (1–1000 characters)." }),
          { status: 400, headers: { ...cors, "Content-Type": "application/json" } }
        );
      }

      const history = Array.isArray(body.history) ? body.history.slice(-6) : [];
      const systemPrompt = buildSystemPrompt(
        String(body.skill || "").slice(0, 6000),
        body.activeTripContext || {},
        Array.isArray(body.allTrips) ? body.allTrips.slice(0, 25) : [],
        String(body.lang || "en")
      );

      const contents = [];
      for (const msg of history) {
        if (!msg || !msg.text) continue;
        contents.push({
          role: msg.role === "assistant" ? "model" : "user",
          parts: [{ text: String(msg.text).slice(0, 1200) }]
        });
      }
      contents.push({
        role: "user",
        parts: [{ text: question }]
      });

      const model = (env.GEMINI_MODEL || "gemini-2.5-flash").trim();
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;

      const geminiRes = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemPrompt }]
          },
          contents,
          generationConfig: {
            temperature: 0.45,
            maxOutputTokens: 512
          }
        })
      });

      if (!geminiRes.ok) {
        const errText = await geminiRes.text();
        return new Response(
          JSON.stringify({
            error: `Gemini API error (${geminiRes.status})`,
            detail: errText.slice(0, 300)
          }),
          { status: 502, headers: { ...cors, "Content-Type": "application/json" } }
        );
      }

      const data = await geminiRes.json();
      const reply =
        data?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || "")
          .join("")
          .trim() ||
        "Sorry, I couldn't generate an answer right now. Please message the guide on WhatsApp.";

      return new Response(JSON.stringify({ reply, model }), {
        status: 200,
        headers: { ...cors, "Content-Type": "application/json" }
      });
    } catch (err) {
      return new Response(
        JSON.stringify({
          error: "Worker request error",
          detail: String(err?.message || err)
        }),
        { status: 500, headers: { ...cors, "Content-Type": "application/json" } }
      );
    }
  }
};
