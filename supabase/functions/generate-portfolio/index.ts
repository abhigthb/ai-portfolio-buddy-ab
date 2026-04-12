import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const templateStyles: Record<string, string> = {
  minimal: `MINIMAL TEMPLATE: Clean, whitespace-heavy design. Use a white/light gray background (#fafafa). Sans-serif font (system-ui). Very minimal color - mostly black text on white. Thin borders, lots of padding. No gradients, no shadows. Simple underline links. Sections separated by subtle horizontal lines. Header is just the name in large text, no background color.`,
  modern: `MODERN BOLD TEMPLATE: Dynamic and vibrant. Use a gradient hero section (purple #7c3aed to blue #3b82f6). White text on dark sections. Rounded cards with shadows for content sections. Bold headings. Accent color buttons. Smooth section transitions. Skills shown as colored pills/badges. Use CSS grid for project cards. Modern sans-serif font. Dark footer.`,
  developer: `DEVELOPER TEMPLATE: Terminal/code-inspired aesthetic. Dark background (#0d1117 like GitHub). Monospace font (Fira Code, Courier New). Green accent color (#22c55e) for highlights, like terminal text. Show a fake terminal header with red/yellow/green dots. Code-block styled sections with syntax-highlighting colors. Skills as inline-code style spans. Minimal, hacker aesthetic.`,
  creative: `CREATIVE TEMPLATE: Artistic and asymmetric layout. Use bold, playful colors - pink (#ec4899), orange (#f97316), purple (#8b5cf6). Asymmetric grid layouts. Rotated elements, overlapping sections. Large display font for headings. Colorful borders and backgrounds. Cards at slight angles. Abstract decorative shapes in background using CSS. Fun and expressive.`,
  elegant: `ELEGANT TEMPLATE: Sophisticated with serif typography. Use warm tones - cream background (#faf5ef), dark brown text (#3d2b1f), gold accents (#b8860b). Serif font (Georgia, Playfair Display). Centered layout. Thin gold borders and dividers. Small caps for section headings. Letter-spacing on headings. Refined, magazine-like spacing. No bold colors.`,
  glassmorphism: `GLASS TEMPLATE: Frosted glass effects throughout. Background gradient (indigo to purple to cyan). All content cards use backdrop-filter: blur(16px) with semi-transparent white backgrounds (rgba(255,255,255,0.15)). Subtle white borders. Rounded corners (16px+). Soft shadows. Light, airy feel. White text. Glowing accent elements.`,
  "dark-luxury": `DARK LUXURY TEMPLATE: Premium dark theme. Very dark background (#0a0a0f). Gold accent color (#d4a843) for headings, borders, and highlights. Subtle gold gradient borders. Elegant serif font for headings, clean sans-serif for body. Generous spacing. Thin gold lines as dividers. Understated but luxurious. Dark cards with subtle gold borders.`,
  neon: `NEON CYBER TEMPLATE: Cyberpunk-inspired. Very dark purple/blue background (#0a0015). Neon pink (#ff00ff) and cyan (#00ffff) as accent colors. CSS glow effects (box-shadow with neon colors). Monospace or futuristic font. Neon-bordered cards. Glowing text for headings using text-shadow. Dark cards with neon border glow. Grid lines or scanline effects in background.`,
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { portfolioData, template, customStyle, userId } = await req.json();

    const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");
    const GOOGLE_GEMINI_API_KEY = Deno.env.get("GOOGLE_GEMINI_API_KEY");

    if (!OPENAI_API_KEY && !GOOGLE_GEMINI_API_KEY) {
      throw new Error("No AI API key configured");
    }

    // Strip large base64 photo from prompt to avoid timeouts
    const profilePhoto = portfolioData.profilePhoto;
    const promptData = { ...portfolioData };
    if (promptData.profilePhoto) {
      promptData.profilePhoto = "PROVIDED_SEPARATELY";
    }

    const styleGuide = customStyle
      ? `CUSTOM USER STYLE: ${customStyle}. Follow this custom description exactly for colors, fonts, layout, and overall aesthetic.`
      : (templateStyles[template] || templateStyles["minimal"]);

    const systemPrompt = `You are a portfolio website generator. Generate a complete, standalone HTML file with inline CSS and JS.

STYLE: ${styleGuide}

RULES:
- Follow the template style exactly for colors, fonts, layout.
- Use ONLY the provided data. OMIT sections with missing/"Not Specified" data.
- Use gradients or subtle patterns for backgrounds, not flat colors.
- Make skills clickable to highlight related projects.
- If profilePhoto is "PROVIDED_SEPARATELY", add <img id="profile-photo" class="profile-img" src="" style="width:120px;height:120px;border-radius:50%;object-fit:cover"> near the name.
- Add a "Companies Hiring for Your Skills" section at the end with 5-8 real companies.
- Add fade-in scroll animations using IntersectionObserver.
- Fully responsive. Return ONLY the HTML, no markdown fences.`;

    const userPrompt = `Generate a "${template}" portfolio. Data: ${JSON.stringify(promptData)}`;

    const messages = [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ];

    let html = "";

    // Try OpenAI first, then fall back to Gemini
    if (OPENAI_API_KEY) {
      console.log("Using OpenAI API");
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages,
          max_tokens: 16000,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        console.error("OpenAI error:", res.status, errText);

        // Fall back to Gemini if OpenAI fails
        if (GOOGLE_GEMINI_API_KEY) {
          console.log("Falling back to Gemini API");
          html = await callGemini(GOOGLE_GEMINI_API_KEY, messages);
        } else {
          throw new Error(`OpenAI API error: ${res.status}`);
        }
      } else {
        const result = await res.json();
        html = result.choices?.[0]?.message?.content || "";
      }
    } else if (GOOGLE_GEMINI_API_KEY) {
      console.log("Using Gemini API");
      html = await callGemini(GOOGLE_GEMINI_API_KEY, messages);
    }

    html = html.replace(/^```html?\n?/i, "").replace(/\n?```$/i, "").trim();

    // Inject the actual profile photo back into the HTML
    if (profilePhoto && profilePhoto.startsWith("data:")) {
      html = html.replace(/(<img[^>]*id=["']profile-photo["'][^>]*src=["'])[^"']*["']/i, `$1${profilePhoto}"`);
      html = html.replace(/(<img[^>]*class=["'][^"']*profile-img[^"']*["'][^>]*src=["'])[^"']*["']/i, `$1${profilePhoto}"`);
    }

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

async function callGemini(apiKey: string, messages: Array<{ role: string; content: string }>): Promise<string> {
  const makeRequest = async (attempt: number): Promise<Response> => {
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ model: "gemini-2.0-flash", messages }),
    });
    if (res.status === 429 && attempt < 2) {
      const wait = (attempt + 1) * 5000;
      console.log(`Gemini rate limited, retrying in ${wait}ms (attempt ${attempt + 1})`);
      await new Promise(r => setTimeout(r, wait));
      return makeRequest(attempt + 1);
    }
    return res;
  };

  const response = await makeRequest(0);
  if (!response.ok) {
    const t = await response.text();
    throw new Error(`Gemini API error: ${response.status} - ${t}`);
  }
  const result = await response.json();
  return result.choices?.[0]?.message?.content || "";
}
