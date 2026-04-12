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

type ChatMessage = { role: string; content: string };

type PortfolioPayload = {
  portfolioData?: Record<string, unknown>;
  template?: string;
  customStyle?: string;
  userId?: string;
};

type FunctionResponse = {
  ok: boolean;
  html?: string;
  slug?: string;
  provider?: "openai" | "gemini" | "static";
  warning?: string;
  error?: string;
};

type Theme = {
  pageBackground: string;
  panelBackground: string;
  panelBorder: string;
  text: string;
  muted: string;
  accent: string;
  accentSoft: string;
  heroBackground: string;
  bodyFont: string;
  displayFont: string;
  shadow: string;
};

const staticThemes: Record<string, Theme> = {
  minimal: {
    pageBackground: "linear-gradient(180deg, #fcfcfd 0%, #f3f4f6 100%)",
    panelBackground: "#ffffff",
    panelBorder: "rgba(15, 23, 42, 0.08)",
    text: "#0f172a",
    muted: "#64748b",
    accent: "#0f172a",
    accentSoft: "rgba(15, 23, 42, 0.08)",
    heroBackground: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
    bodyFont: "system-ui, sans-serif",
    displayFont: "system-ui, sans-serif",
    shadow: "0 20px 40px rgba(15, 23, 42, 0.06)",
  },
  modern: {
    pageBackground: "linear-gradient(135deg, #0f172a 0%, #312e81 45%, #2563eb 100%)",
    panelBackground: "rgba(255, 255, 255, 0.1)",
    panelBorder: "rgba(255, 255, 255, 0.18)",
    text: "#eff6ff",
    muted: "#cbd5e1",
    accent: "#93c5fd",
    accentSoft: "rgba(147, 197, 253, 0.18)",
    heroBackground: "linear-gradient(135deg, rgba(124, 58, 237, 0.55), rgba(59, 130, 246, 0.45))",
    bodyFont: "Segoe UI, sans-serif",
    displayFont: "Segoe UI, sans-serif",
    shadow: "0 24px 60px rgba(15, 23, 42, 0.35)",
  },
  developer: {
    pageBackground: "linear-gradient(180deg, #050816 0%, #0d1117 100%)",
    panelBackground: "#111827",
    panelBorder: "rgba(34, 197, 94, 0.25)",
    text: "#d1fae5",
    muted: "#94a3b8",
    accent: "#22c55e",
    accentSoft: "rgba(34, 197, 94, 0.12)",
    heroBackground: "linear-gradient(135deg, rgba(17, 24, 39, 0.95), rgba(5, 8, 22, 0.95))",
    bodyFont: "'Fira Code', 'Courier New', monospace",
    displayFont: "'Fira Code', 'Courier New', monospace",
    shadow: "0 22px 50px rgba(0, 0, 0, 0.35)",
  },
  creative: {
    pageBackground: "linear-gradient(135deg, #fff1f2 0%, #ffedd5 50%, #faf5ff 100%)",
    panelBackground: "rgba(255, 255, 255, 0.82)",
    panelBorder: "rgba(236, 72, 153, 0.2)",
    text: "#3b0764",
    muted: "#7c3aed",
    accent: "#ec4899",
    accentSoft: "rgba(236, 72, 153, 0.12)",
    heroBackground: "linear-gradient(135deg, rgba(236, 72, 153, 0.18), rgba(249, 115, 22, 0.18))",
    bodyFont: "'Trebuchet MS', sans-serif",
    displayFont: "'Trebuchet MS', sans-serif",
    shadow: "0 28px 60px rgba(236, 72, 153, 0.18)",
  },
  elegant: {
    pageBackground: "linear-gradient(180deg, #fdf8f2 0%, #f8efe4 100%)",
    panelBackground: "rgba(255, 251, 245, 0.92)",
    panelBorder: "rgba(184, 134, 11, 0.28)",
    text: "#3d2b1f",
    muted: "#7c5d48",
    accent: "#b8860b",
    accentSoft: "rgba(184, 134, 11, 0.12)",
    heroBackground: "linear-gradient(135deg, rgba(255, 248, 235, 0.9), rgba(250, 245, 239, 0.8))",
    bodyFont: "Georgia, serif",
    displayFont: "Georgia, serif",
    shadow: "0 18px 45px rgba(87, 58, 28, 0.12)",
  },
  glassmorphism: {
    pageBackground: "linear-gradient(135deg, #312e81 0%, #7c3aed 45%, #06b6d4 100%)",
    panelBackground: "rgba(255, 255, 255, 0.14)",
    panelBorder: "rgba(255, 255, 255, 0.22)",
    text: "#f8fafc",
    muted: "#e2e8f0",
    accent: "#ffffff",
    accentSoft: "rgba(255, 255, 255, 0.16)",
    heroBackground: "linear-gradient(135deg, rgba(255, 255, 255, 0.18), rgba(255, 255, 255, 0.08))",
    bodyFont: "Arial, sans-serif",
    displayFont: "Arial, sans-serif",
    shadow: "0 30px 70px rgba(15, 23, 42, 0.28)",
  },
  "dark-luxury": {
    pageBackground: "linear-gradient(180deg, #050505 0%, #111113 100%)",
    panelBackground: "rgba(17, 17, 19, 0.95)",
    panelBorder: "rgba(212, 168, 67, 0.26)",
    text: "#f7f0dc",
    muted: "#c6b68a",
    accent: "#d4a843",
    accentSoft: "rgba(212, 168, 67, 0.1)",
    heroBackground: "linear-gradient(135deg, rgba(212, 168, 67, 0.08), rgba(17, 17, 19, 0.9))",
    bodyFont: "'Helvetica Neue', sans-serif",
    displayFont: "Georgia, serif",
    shadow: "0 24px 60px rgba(0, 0, 0, 0.35)",
  },
  neon: {
    pageBackground: "radial-gradient(circle at top, #1e1b4b 0%, #0a0015 52%, #05010b 100%)",
    panelBackground: "rgba(10, 0, 21, 0.9)",
    panelBorder: "rgba(0, 255, 255, 0.4)",
    text: "#f5d0fe",
    muted: "#a5f3fc",
    accent: "#00ffff",
    accentSoft: "rgba(255, 0, 255, 0.12)",
    heroBackground: "linear-gradient(135deg, rgba(255, 0, 255, 0.18), rgba(0, 255, 255, 0.12))",
    bodyFont: "'Courier New', monospace",
    displayFont: "'Courier New', monospace",
    shadow: "0 0 32px rgba(0, 255, 255, 0.18)",
  },
};

const jsonResponse = (payload: FunctionResponse) =>
  new Response(JSON.stringify(payload), {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const body = (await req.json()) as PortfolioPayload;
    const portfolioData = body.portfolioData;
    const template = typeof body.template === "string" ? body.template : "minimal";
    const customStyle = typeof body.customStyle === "string" ? body.customStyle : "";
    const userId = typeof body.userId === "string" ? body.userId : "";

    if (!portfolioData || typeof portfolioData !== "object") {
      return jsonResponse({ ok: false, error: "Missing portfolio data." });
    }

    if (!userId) {
      return jsonResponse({ ok: false, error: "Please sign in again and retry." });
    }

    const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");
    const GOOGLE_GEMINI_API_KEY = Deno.env.get("GOOGLE_GEMINI_API_KEY");

    const profilePhoto = typeof portfolioData.profilePhoto === "string" ? portfolioData.profilePhoto : "";
    const promptData = { ...portfolioData };
    if (promptData.profilePhoto) {
      promptData.profilePhoto = "PROVIDED_SEPARATELY";
    }

    const styleGuide = customStyle
      ? `CUSTOM USER STYLE: ${customStyle}. Follow this custom description exactly for colors, fonts, layout, and overall aesthetic.`
      : templateStyles[template] || templateStyles.minimal;

    const systemPrompt = `You are a portfolio website generator. Generate a complete, standalone HTML file with inline CSS and JS.

STYLE: ${styleGuide}

RULES:
- Follow the template style exactly for colors, fonts, layout.
- Use ONLY the provided data. OMIT sections with missing/"Not Specified" data.
- Use gradients or subtle patterns for backgrounds, not flat colors.
- Make skills clickable to highlight related projects.
- If profilePhoto is "PROVIDED_SEPARATELY", add <img id="profile-photo" class="profile-img" src="" style="width:120px;height:120px;border-radius:50%;object-fit:cover"> near the name.
- Add fade-in scroll animations using IntersectionObserver.
- Fully responsive. Return ONLY the HTML, no markdown fences.`;

    const userPrompt = `Generate a "${template}" portfolio. Data: ${JSON.stringify(promptData)}`;
    const messages: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ];

    const providerErrors: string[] = [];
    let provider: FunctionResponse["provider"] = "static";
    let html = "";

    if (OPENAI_API_KEY) {
      try {
        console.log("Using OpenAI API");
        html = await callOpenAI(OPENAI_API_KEY, messages);
        provider = "openai";
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown OpenAI error";
        providerErrors.push(`OpenAI: ${message}`);
        console.error("OpenAI error:", message);
      }
    }

    if (!html && GOOGLE_GEMINI_API_KEY) {
      try {
        console.log("Using Gemini API");
        html = await callGemini(GOOGLE_GEMINI_API_KEY, messages);
        provider = "gemini";
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown Gemini error";
        providerErrors.push(`Gemini: ${message}`);
        console.error("Gemini error:", message);
      }
    }

    if (!html) {
      console.log("Falling back to static portfolio generator");
      html = generateStaticPortfolioHtml(portfolioData, template, customStyle, profilePhoto);
      provider = "static";
    }

    html = html.replace(/^```html?\n?/i, "").replace(/\n?```$/i, "").trim();

    if (provider !== "static" && profilePhoto.startsWith("data:")) {
      html = html.replace(/(<img[^>]*id=["']profile-photo["'][^>]*src=["'])[^"']*["']/i, `$1${profilePhoto}"`);
      html = html.replace(/(<img[^>]*class=["'][^"']*profile-img[^"']*["'][^>]*src=["'])[^"']*["']/i, `$1${profilePhoto}"`);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const slugBase = String(portfolioData.name || "portfolio")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "portfolio";
    const slug = `${slugBase}-${Date.now().toString(36)}`;

    const { error: insertError } = await supabase.from("portfolios").insert({
      user_id: userId,
      name: String(portfolioData.name || "My Portfolio"),
      template,
      portfolio_data: portfolioData,
      generated_html: html,
      is_published: true,
      slug,
    });

    if (insertError) {
      throw new Error(insertError.message);
    }

    return jsonResponse({
      ok: true,
      html,
      slug,
      provider,
      warning:
        provider === "static"
          ? "AI generation is currently unavailable, so a built-in portfolio template was used instead."
          : providerErrors.length > 0
            ? "Primary AI provider failed, so a fallback provider was used."
            : undefined,
    });
  } catch (error) {
    console.error("generate-portfolio error:", error);
    return jsonResponse({
      ok: false,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

async function callOpenAI(apiKey: string, messages: ChatMessage[]): Promise<string> {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages,
      max_tokens: 12000,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`OpenAI API error: ${response.status} - ${text}`);
  }

  const result = await response.json();
  return result.choices?.[0]?.message?.content || "";
}

async function callGemini(apiKey: string, messages: ChatMessage[]): Promise<string> {
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model: "gemini-2.5-flash", messages }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Gemini API error: ${response.status} - ${text}`);
  }

  const result = await response.json();
  return result.choices?.[0]?.message?.content || "";
}

function generateStaticPortfolioHtml(
  portfolioData: Record<string, unknown>,
  template: string,
  customStyle: string,
  profilePhoto: string,
): string {
  const theme = staticThemes[template] || staticThemes.minimal;
  const name = escapeHtml(portfolioData.name || "Your Name");
  const title = escapeHtml(portfolioData.title || "Professional Portfolio");
  const bio = escapeHtml(portfolioData.bio || portfolioData.summary || "");
  const email = escapeHtml(portfolioData.email || "");
  const phone = escapeHtml(portfolioData.phone || "");
  const socials = (portfolioData.socials && typeof portfolioData.socials === "object"
    ? portfolioData.socials
    : {}) as Record<string, unknown>;
  const skills = Array.isArray(portfolioData.skills) ? portfolioData.skills.filter(Boolean).map((skill) => String(skill)) : [];
  const experience = Array.isArray(portfolioData.experience) ? portfolioData.experience : [];
  const education = Array.isArray(portfolioData.education) ? portfolioData.education : [];
  const projects = Array.isArray(portfolioData.projects) ? portfolioData.projects : [];
  const achievements = Array.isArray(portfolioData.achievements) ? portfolioData.achievements : [];
  const workshops = Array.isArray(portfolioData.workshops) ? portfolioData.workshops : [];

  const contactItems = [
    email ? `<a href="mailto:${escapeAttribute(email)}">${email}</a>` : "",
    phone ? `<a href="tel:${escapeAttribute(phone)}">${phone}</a>` : "",
    renderSocialLink("GitHub", socials.github),
    renderSocialLink("LinkedIn", socials.linkedin),
    renderSocialLink("Twitter", socials.twitter),
    renderSocialLink("Website", socials.website),
  ].filter(Boolean);

  const skillItems = skills
    .map((skill) => `<button class="skill-pill" type="button" data-skill="${escapeAttribute(skill.toLowerCase())}">${escapeHtml(skill)}</button>`)
    .join("");

  const experienceItems = experience
    .map((item) => {
      const entry = item as Record<string, unknown>;
      const company = escapeHtml(entry.company || "");
      const role = escapeHtml(entry.role || "");
      const duration = escapeHtml(entry.duration || "");
      const description = escapeHtml(entry.description || "");
      if (!company && !role) return "";
      return `<article class="timeline-item"><h3>${role || company}</h3><p class="meta">${[company, duration].filter(Boolean).join(" · ")}</p>${description ? `<p>${description}</p>` : ""}</article>`;
    })
    .filter(Boolean)
    .join("");

  const educationItems = education
    .map((item) => {
      const entry = item as Record<string, unknown>;
      const institution = escapeHtml(entry.institution || "");
      const degree = escapeHtml(entry.degree || "");
      const year = escapeHtml(entry.year || "");
      if (!institution && !degree) return "";
      return `<article class="timeline-item"><h3>${degree || institution}</h3><p class="meta">${[institution, year].filter(Boolean).join(" · ")}</p></article>`;
    })
    .filter(Boolean)
    .join("");

  const projectItems = projects
    .map((item) => {
      const entry = item as Record<string, unknown>;
      const projectName = escapeHtml(entry.name || "Untitled Project");
      const description = escapeHtml(entry.description || "");
      const url = sanitizeUrl(entry.url);
      const projectSkills = Array.isArray(entry.skills) ? entry.skills.map((skill) => String(skill).toLowerCase()) : [];
      const skillMarkup = projectSkills.length
        ? `<div class="chip-row">${projectSkills.map((skill) => `<span class="mini-chip">${escapeHtml(skill)}</span>`).join("")}</div>`
        : "";
      return `<article class="project-card fade-in" data-project data-skills="${escapeAttribute(projectSkills.join("|"))}"><h3>${projectName}</h3>${description ? `<p>${description}</p>` : ""}${skillMarkup}${url ? `<a href="${escapeAttribute(url)}" target="_blank" rel="noreferrer">View project</a>` : ""}</article>`;
    })
    .join("");

  const achievementItems = achievements
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");

  const workshopItems = workshops
    .map((item) => {
      const entry = item as Record<string, unknown>;
      const label = escapeHtml(entry.name || "");
      const meta = [entry.organizer, entry.date].filter(Boolean).map((value) => escapeHtml(value)).join(" · ");
      if (!label) return "";
      return `<li><strong>${label}</strong>${meta ? ` <span>${meta}</span>` : ""}</li>`;
    })
    .filter(Boolean)
    .join("");

  const customStyleNote = customStyle
    ? `<p class="style-note">Custom style request: ${escapeHtml(customStyle)}</p>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${name} Portfolio</title>
  <style>
    :root {
      --page-bg: ${theme.pageBackground};
      --panel-bg: ${theme.panelBackground};
      --panel-border: ${theme.panelBorder};
      --text: ${theme.text};
      --muted: ${theme.muted};
      --accent: ${theme.accent};
      --accent-soft: ${theme.accentSoft};
      --hero-bg: ${theme.heroBackground};
      --shadow: ${theme.shadow};
      --body-font: ${theme.bodyFont};
      --display-font: ${theme.displayFont};
    }
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      font-family: var(--body-font);
      background: var(--page-bg);
      color: var(--text);
      line-height: 1.6;
    }
    a { color: var(--accent); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .shell {
      width: min(1120px, calc(100% - 32px));
      margin: 32px auto 56px;
      display: grid;
      gap: 24px;
    }
    .hero,
    .section,
    .project-card {
      background: var(--panel-bg);
      border: 1px solid var(--panel-border);
      border-radius: 28px;
      box-shadow: var(--shadow);
      backdrop-filter: blur(16px);
    }
    .hero {
      background: var(--hero-bg);
      padding: 36px;
      display: grid;
      gap: 24px;
      align-items: center;
      grid-template-columns: auto 1fr;
    }
    .hero-copy h1 {
      margin: 0;
      font-family: var(--display-font);
      font-size: clamp(2.4rem, 6vw, 4.8rem);
      line-height: 0.95;
    }
    .hero-copy p { margin: 10px 0 0; color: var(--muted); }
    .profile-img {
      width: 128px;
      height: 128px;
      border-radius: 999px;
      object-fit: cover;
      border: 3px solid var(--accent-soft);
      background: rgba(255,255,255,0.15);
    }
    .contact-row,
    .chip-row,
    .skills-row,
    .grid {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }
    .contact-row { margin-top: 18px; }
    .contact-row a,
    .mini-chip,
    .skill-pill {
      border: 1px solid var(--panel-border);
      background: var(--accent-soft);
      color: var(--text);
      border-radius: 999px;
      padding: 10px 14px;
      font: inherit;
    }
    .skill-pill { cursor: pointer; }
    .skill-pill.active { background: var(--accent); color: #ffffff; }
    .style-note {
      margin: 0;
      padding: 12px 16px;
      border-left: 3px solid var(--accent);
      color: var(--muted);
      background: var(--accent-soft);
      border-radius: 14px;
    }
    .content-grid {
      display: grid;
      gap: 24px;
      grid-template-columns: 1.15fr 0.85fr;
    }
    .stack { display: grid; gap: 24px; }
    .section { padding: 28px; }
    .section h2 {
      margin: 0 0 18px;
      font-family: var(--display-font);
      font-size: 1.15rem;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .timeline-item + .timeline-item {
      margin-top: 18px;
      padding-top: 18px;
      border-top: 1px solid var(--panel-border);
    }
    .timeline-item h3,
    .project-card h3 { margin: 0 0 6px; }
    .meta { margin: 0 0 8px; color: var(--muted); }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 18px;
    }
    .project-card { padding: 22px; }
    ul { margin: 0; padding-left: 18px; }
    li + li { margin-top: 10px; }
    .fade-in {
      opacity: 0;
      transform: translateY(18px);
      transition: opacity 0.45s ease, transform 0.45s ease;
    }
    .fade-in.visible {
      opacity: 1;
      transform: translateY(0);
    }
    @media (max-width: 860px) {
      .hero,
      .content-grid { grid-template-columns: 1fr; }
      .hero { text-align: center; justify-items: center; }
      .contact-row,
      .skills-row { justify-content: center; }
    }
  </style>
</head>
<body>
  <main class="shell">
    <section class="hero fade-in">
      ${profilePhoto ? `<img id="profile-photo" class="profile-img" src="${escapeAttribute(profilePhoto)}" alt="${name} profile photo" />` : ""}
      <div class="hero-copy">
        <h1>${name}</h1>
        <p>${title}</p>
        ${bio ? `<p>${bio}</p>` : ""}
        ${customStyleNote}
        ${contactItems.length ? `<div class="contact-row">${contactItems.join("")}</div>` : ""}
      </div>
    </section>

    <section class="content-grid">
      <div class="stack">
        ${projectItems ? `<section class="section fade-in"><h2>Projects</h2><div class="grid">${projectItems}</div></section>` : ""}
        ${experienceItems ? `<section class="section fade-in"><h2>Experience</h2>${experienceItems}</section>` : ""}
        ${achievementItems ? `<section class="section fade-in"><h2>Achievements</h2><ul>${achievementItems}</ul></section>` : ""}
      </div>
      <div class="stack">
        ${skillItems ? `<section class="section fade-in"><h2>Skills</h2><div class="skills-row"><button class="skill-pill active" type="button" data-skill="all">All</button>${skillItems}</div></section>` : ""}
        ${educationItems ? `<section class="section fade-in"><h2>Education</h2>${educationItems}</section>` : ""}
        ${workshopItems ? `<section class="section fade-in"><h2>Workshops & Certifications</h2><ul>${workshopItems}</ul></section>` : ""}
      </div>
    </section>
  </main>

  <script>
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.fade-in').forEach((el) => observer.observe(el));

    const pills = Array.from(document.querySelectorAll('[data-skill]'));
    const cards = Array.from(document.querySelectorAll('[data-project]'));
    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const skill = pill.getAttribute('data-skill');
        pills.forEach((item) => item.classList.toggle('active', item === pill));
        cards.forEach((card) => {
          const skills = card.getAttribute('data-skills') || '';
          card.style.display = !skill || skill === 'all' || skills.includes(skill) ? '' : 'none';
        });
      });
    });
  </script>
</body>
</html>`;
}

function renderSocialLink(label: string, value: unknown): string {
  const url = sanitizeUrl(value);
  if (!url) return "";
  return `<a href="${escapeAttribute(url)}" target="_blank" rel="noreferrer">${escapeHtml(label)}</a>`;
}

function sanitizeUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttribute(value: unknown): string {
  return escapeHtml(value).replace(/`/g, "&#96;");
}
