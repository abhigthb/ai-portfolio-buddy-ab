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
    const GOOGLE_GEMINI_API_KEY = Deno.env.get("GOOGLE_GEMINI_API_KEY");
    if (!GOOGLE_GEMINI_API_KEY) throw new Error("GOOGLE_GEMINI_API_KEY is not configured");

    // Strip large base64 photo from prompt to avoid timeouts, inject into HTML after generation
    const profilePhoto = portfolioData.profilePhoto;
    const promptData = { ...portfolioData };
    if (promptData.profilePhoto) {
      promptData.profilePhoto = "PROVIDED_SEPARATELY";
    }

    const styleGuide = customStyle
      ? `CUSTOM USER STYLE: ${customStyle}. Follow this custom description exactly for colors, fonts, layout, and overall aesthetic.`
      : (templateStyles[template] || templateStyles["minimal"]);

    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${GOOGLE_GEMINI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: `You are a portfolio website generator. Generate a complete, beautiful, standalone HTML file.

TEMPLATE STYLE TO USE (THIS IS THE MOST IMPORTANT PART - YOU MUST FOLLOW THESE EXACT VISUAL INSTRUCTIONS):
${styleGuide}

CRITICAL RULES:
- The visual design MUST STRICTLY match the template style described above. This is non-negotiable. The background colors, fonts, layout, and overall aesthetic MUST be completely different for each template.
- Use ONLY the data provided. Do NOT invent, fabricate, or add any placeholder content.
- If a field is missing, empty, or says "Not Specified", simply OMIT that entire section. Never use placeholder text like "Not Specified".
- Remove any experience, education, or other entries that have "Not Specified" values.
- Include ALL provided data fields that have real values: name, title, summary/bio, skills, experience, education, contact info, social links, projects, achievements, workshops/certifications.
- Every piece of text in the portfolio MUST come directly from the provided data.

DYNAMIC BACKGROUND REQUIREMENT:
- The portfolio background MUST NOT be a flat solid color. Use gradients, subtle patterns, animated backgrounds using CSS, or layered effects.
- Add subtle CSS animations like floating particles, gradient shifts, or parallax-style scroll effects using pure CSS.
- Each section should have slightly different background treatment for visual interest.

INTERACTIVE SKILLS-TO-PROJECTS FEATURE:
- Make each skill in the Skills section CLICKABLE.
- When a skill is clicked, smoothly scroll to or highlight the Projects section.
- Filter/highlight projects that are relevant to that skill (match by checking if the project description or name contains the skill keyword).
- Use JavaScript to implement this interactivity. Add a click handler on each skill badge.
- When clicked, add a visual highlight (glow, border, scale) to matching projects and dim non-matching ones.
- Add a "Show All" button to reset the filter.
- Include smooth scroll animation when navigating to projects.

PROFILE PHOTO:
- If a profilePhoto field says "PROVIDED_SEPARATELY", add an <img> tag with id="profile-photo" class="profile-img" as a placeholder. Use src="" as placeholder.

COMPANIES SECTION:
- At the VERY END of the portfolio, add a section titled "Companies Hiring for Your Skills" or similar.
- Based on the user's skills list, suggest 5-8 well-known real companies that actively hire people with those skills.
- Show each company name with a brief one-line note about why it's relevant to the user's skillset.
- Style this section to match the template.

SCROLL ANIMATIONS:
- Add CSS-only or minimal JS scroll-triggered fade-in animations for each section.
- Use IntersectionObserver for reveal-on-scroll effects.
- Sections should fade in and slide up as the user scrolls down.

- Include all CSS inline in a <style> tag. Make it fully responsive.
- Return ONLY the complete HTML string, no markdown code fences or explanation.`,
          },
          {
            role: "user",
            content: `Generate a "${template}" style portfolio website. The template style MUST be "${template}" - follow the ${template.toUpperCase()} template instructions exactly. Use ONLY this data (do not add anything not present here, remove any "Not Specified" values): ${JSON.stringify(promptData)}`,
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
    html = html.replace(/^```html?\n?/i, "").replace(/\n?```$/i, "").trim();

    // Inject the actual profile photo back into the HTML
    if (profilePhoto && profilePhoto.startsWith("data:")) {
      html = html.replace(/(<img[^>]*id=["']profile-photo["'][^>]*src=["'])[^"']*["']/i, `$1${profilePhoto}"`);
      // Fallback: replace any empty src profile-img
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
