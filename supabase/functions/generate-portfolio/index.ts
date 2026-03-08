import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { portfolioData, template, userId } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content: `You are a portfolio website generator. Generate a complete, beautiful, standalone HTML file for a portfolio website using the "${template}" template style.

CRITICAL RULES:
- Use ONLY the data provided. Do NOT invent, fabricate, or add any placeholder content.
- If a field is missing from the data, simply omit that section entirely. Never use placeholder text like "Lorem ipsum" or made-up companies/skills.
- Include ALL provided data: name, title, summary/bio, skills, work experience (company, role, duration, description), education (institution, degree, year), contact info (email, phone), social links (github, linkedin, twitter, website), and projects (name, description, url).
- Every piece of text in the portfolio MUST come directly from the provided data.
- Include inline CSS. Make it responsive, modern, and visually stunning.
- Return ONLY the complete HTML string, no markdown formatting.`,
          },
          {
            role: "user",
            content: `Generate a portfolio website using ONLY this real data (do not add anything not present here): ${JSON.stringify(portfolioData)}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded, please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Payment required, please add credits." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI error:", response.status, t);
      throw new Error("Portfolio generation failed");
    }

    const aiResult = await response.json();
    let html = aiResult.choices?.[0]?.message?.content || "";
    
    // Clean up markdown code blocks if present
    html = html.replace(/^```html?\n?/i, "").replace(/\n?```$/i, "").trim();

    // Save to database
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const slug = `${(portfolioData.name || "portfolio").toLowerCase().replace(/\s+/g, "-")}-${Date.now().toString(36)}`;

    await supabase.from("portfolios").insert({
      user_id: userId,
      name: portfolioData.name || "My Portfolio",
      template,
      portfolio_data: portfolioData,
      generated_html: html,
      is_published: true,
      slug,
    });

    return new Response(JSON.stringify({ html, slug }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-portfolio error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
