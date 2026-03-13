import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye } from "lucide-react";

interface StyleTheme {
  bg: string;
  accent: string;
  text: string;
  card: string;
  border: string;
  glow?: string;
  font: string;
  chipText?: string;
}

const keywordThemes: Record<string, Partial<StyleTheme>> = {
  dark: { bg: "#0d1117", text: "#e6edf3", card: "rgba(255,255,255,0.06)", border: "rgba(255,255,255,0.1)", chipText: "#ffffff" },
  light: { bg: "#fafafa", text: "#1a1a1a", card: "rgba(0,0,0,0.03)", border: "rgba(0,0,0,0.08)", chipText: "#111111" },
  neon: { bg: "#0a0015", accent: "#ff00ff", glow: "0 0 20px rgba(255,0,255,0.4)", text: "#fff", chipText: "#ffffff" },
  cyber: { bg: "#0a0020", accent: "#00ffff", glow: "0 0 15px rgba(0,255,255,0.3)", text: "#e0e0e0", chipText: "#04131a" },
  retro: { bg: "#2d1b4e", accent: "#ff6ec7", text: "#ffd1ec", card: "rgba(255,110,199,0.1)", chipText: "#2d1b4e" },
  vaporwave: { bg: "#1a0a2e", accent: "#ff71ce", text: "#b967ff", card: "rgba(185,103,255,0.1)", border: "rgba(255,113,206,0.2)", chipText: "#250f3a" },
  minimal: { bg: "#ffffff", text: "#111", accent: "#333", card: "rgba(0,0,0,0.02)", border: "rgba(0,0,0,0.06)", chipText: "#ffffff" },
  elegant: { bg: "#faf5ef", accent: "#b8860b", text: "#3d2b1f", card: "rgba(184,134,11,0.05)", border: "rgba(184,134,11,0.15)", chipText: "#2c1f13" },
  luxury: { bg: "#0a0a0f", accent: "#d4a843", text: "#e8e0d0", card: "rgba(212,168,67,0.06)", border: "rgba(212,168,67,0.15)", chipText: "#1a1203" },
  gold: { accent: "#d4a843", border: "rgba(212,168,67,0.2)", chipText: "#2a2008" },
  pastel: { bg: "#fef0f5", accent: "#c9a0dc", text: "#5a4a6a", card: "rgba(201,160,220,0.1)", border: "rgba(201,160,220,0.2)", chipText: "#382b45" },
  blue: { bg: "linear-gradient(135deg, hsl(216 65% 16%), hsl(205 70% 22%))", accent: "hsl(210 90% 62%)", text: "hsl(210 40% 95%)", card: "hsl(210 80% 80% / 0.12)", border: "hsl(210 85% 82% / 0.25)", chipText: "hsl(214 63% 14%)" },
  green: { bg: "linear-gradient(135deg, hsl(145 55% 14%), hsl(158 60% 20%))", accent: "hsl(148 70% 58%)", text: "hsl(145 45% 92%)", card: "hsl(145 70% 80% / 0.12)", border: "hsl(145 80% 80% / 0.24)", chipText: "hsl(145 55% 14%)" },
  red: { bg: "linear-gradient(135deg, hsl(358 58% 14%), hsl(12 62% 21%))", accent: "hsl(4 82% 62%)", text: "hsl(0 30% 94%)", card: "hsl(6 75% 82% / 0.12)", border: "hsl(6 80% 82% / 0.25)", chipText: "hsl(358 58% 14%)" },
  purple: { bg: "linear-gradient(135deg, hsl(262 52% 16%), hsl(278 56% 24%))", accent: "hsl(268 80% 65%)", text: "hsl(275 45% 94%)", card: "hsl(275 75% 82% / 0.12)", border: "hsl(275 80% 82% / 0.25)", chipText: "hsl(262 52% 16%)" },
  pink: { bg: "linear-gradient(135deg, hsl(329 58% 18%), hsl(340 62% 24%))", accent: "hsl(332 84% 64%)", text: "hsl(338 45% 95%)", card: "hsl(332 75% 82% / 0.12)", border: "hsl(332 80% 82% / 0.25)", chipText: "hsl(329 58% 18%)" },
  orange: { bg: "linear-gradient(135deg, hsl(25 65% 16%), hsl(17 62% 22%))", accent: "hsl(25 90% 60%)", text: "hsl(33 45% 94%)", card: "hsl(27 75% 82% / 0.12)", border: "hsl(27 80% 82% / 0.25)", chipText: "hsl(24 63% 15%)" },
  gradient: { bg: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", chipText: "#ffffff" },
  glass: { card: "rgba(255,255,255,0.15)", border: "rgba(255,255,255,0.2)", bg: "linear-gradient(135deg, #4f46e5, #7c3aed, #06b6d4)", chipText: "#ffffff" },
  terminal: { bg: "#0d1117", accent: "#22c55e", text: "#22c55e", card: "rgba(34,197,94,0.05)", border: "rgba(34,197,94,0.15)", font: "monospace", chipText: "#0f2516" },
  code: { bg: "#1e1e1e", accent: "#569cd6", text: "#d4d4d4", font: "monospace", chipText: "#0d2740" },
  ocean: { bg: "#0c1929", accent: "#06b6d4", text: "#94d2e8", card: "rgba(6,182,212,0.08)", chipText: "#082333" },
  sunset: { bg: "#1a0a0a", accent: "#f97316", text: "#fbbf24", card: "rgba(249,115,22,0.08)", chipText: "#2f1603" },
  forest: { bg: "#0a1a0a", accent: "#22c55e", text: "#86efac", card: "rgba(34,197,94,0.06)", chipText: "#0a2e12" },
};

const defaultTheme: StyleTheme = {
  bg: "hsl(var(--background))",
  accent: "hsl(var(--primary))",
  text: "hsl(var(--foreground))",
  card: "hsl(var(--card))",
  border: "hsl(var(--border))",
  font: "inherit",
  chipText: "hsl(var(--primary-foreground))",
};

const backgroundIntentPattern = /(background|backdrop|bg|theme|palette|gradient|canvas)/;

function hashText(input: string) {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) % 100000;
  }
  return hash;
}

function buildGeneratedTheme(input: string): Partial<StyleTheme> {
  const hash = hashText(input);
  const hueA = hash % 360;
  const hueB = (hueA + 40 + (hash % 70)) % 360;
  const saturation = 58 + (hash % 18);
  const lightA = 14 + (hash % 10);
  const lightB = 22 + (hash % 10);
  const accentLight = 58 + (hash % 10);

  return {
    bg: `linear-gradient(135deg, hsl(${hueA} ${saturation}% ${lightA}%), hsl(${hueB} ${Math.max(45, saturation - 8)}% ${lightB}%))`,
    accent: `hsl(${(hueA + 12) % 360} 88% ${accentLight}%)`,
    text: "hsl(0 0% 96%)",
    card: "hsl(0 0% 100% / 0.08)",
    border: "hsl(0 0% 100% / 0.18)",
    chipText: `hsl(${hueA} 60% 12%)`,
  };
}

function parseTheme(input: string): StyleTheme {
  const lower = input.toLowerCase().trim();
  let theme = { ...defaultTheme };

  if (!lower) return theme;

  let matched = false;
  for (const [keyword, overrides] of Object.entries(keywordThemes)) {
    if (lower.includes(keyword)) {
      theme = { ...theme, ...overrides };
      matched = true;
    }
  }

  if (!matched || backgroundIntentPattern.test(lower)) {
    theme = { ...theme, ...buildGeneratedTheme(lower) };
  }

  return theme;
}

export function getPageBackground(input: string): string | null {
  if (!input.trim()) return null;
  const theme = parseTheme(input);
  if (/^(linear-gradient|radial-gradient|#|rgb|hsl)/i.test(theme.bg)) {
    return theme.bg;
  }
  return null;
}

export default function CustomStylePreview({ customStyle }: { customStyle: string }) {
  const theme = useMemo(() => parseTheme(customStyle), [customStyle]);
  const isGradientBg = theme.bg.startsWith("linear-gradient");

  if (!customStyle.trim()) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={{ opacity: 0, height: 0 }}
        className="mt-4 rounded-xl overflow-hidden border border-border/50"
      >
        <div className="flex items-center gap-2 px-4 py-2 bg-muted/50 border-b border-border/50">
          <Eye className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-xs font-medium text-muted-foreground">Live Style Preview</span>
        </div>
        <div
          className="p-6 min-h-[180px] transition-all duration-500"
          style={{
            background: isGradientBg ? theme.bg : theme.bg,
            fontFamily: theme.font,
          }}
        >
          {/* Mock portfolio preview */}
          <div className="flex flex-col gap-3 max-w-sm mx-auto">
            {/* Header */}
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full"
                style={{
                  background: theme.accent,
                  opacity: 0.7,
                  boxShadow: theme.glow || "none",
                }}
              />
              <div className="flex flex-col gap-1">
                <div
                  className="h-3 w-24 rounded"
                  style={{ background: theme.text, opacity: 0.8 }}
                />
                <div
                  className="h-2 w-16 rounded"
                  style={{ background: theme.text, opacity: 0.3 }}
                />
              </div>
            </div>

            {/* Bio */}
            <div
              className="rounded-lg p-3 transition-all duration-300"
              style={{
                background: theme.card,
                border: `1px solid ${theme.border}`,
              }}
            >
              <div className="flex flex-col gap-1.5">
                <div className="h-2 w-full rounded" style={{ background: theme.text, opacity: 0.15 }} />
                <div className="h-2 w-3/4 rounded" style={{ background: theme.text, opacity: 0.15 }} />
                <div className="h-2 w-1/2 rounded" style={{ background: theme.text, opacity: 0.1 }} />
              </div>
            </div>

            {/* Skills */}
            <div className="flex gap-2 flex-wrap">
              {["Skill 1", "Skill 2", "Skill 3"].map((s) => (
                <div
                  key={s}
                  className="px-3 py-1 rounded-full text-[10px] font-medium transition-all duration-300"
                  style={{
                    background: theme.accent,
                    color: theme.bg.startsWith("#") && parseInt(theme.bg.slice(1), 16) < 0x888888 ? "#fff" : "#000",
                    opacity: 0.75,
                    boxShadow: theme.glow || "none",
                  }}
                >
                  {s}
                </div>
              ))}
            </div>

            {/* Project cards */}
            <div className="grid grid-cols-2 gap-2">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="rounded-lg p-3 transition-all duration-300"
                  style={{
                    background: theme.card,
                    border: `1px solid ${theme.border}`,
                  }}
                >
                  <div className="h-2 w-12 rounded mb-2" style={{ background: theme.accent, opacity: 0.6 }} />
                  <div className="h-1.5 w-full rounded mb-1" style={{ background: theme.text, opacity: 0.1 }} />
                  <div className="h-1.5 w-2/3 rounded" style={{ background: theme.text, opacity: 0.08 }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
