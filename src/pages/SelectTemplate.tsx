import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { motion } from "framer-motion";
import { Check, ArrowRight, Sparkles, Pen } from "lucide-react";
import Navbar from "@/components/Navbar";
import CustomStylePreview, { getPageBackground } from "@/components/CustomStylePreview";

const templates = [
  {
    id: "minimal",
    name: "Minimal",
    description: "Clean, whitespace-heavy design with elegant typography",
    tag: "Popular",
    colors: ["hsl(220, 20%, 97%)", "hsl(0, 0%, 100%)", "hsl(220, 25%, 10%)"],
    mockup: (
      <div className="w-full h-full p-4 flex flex-col gap-2">
        <div className="w-12 h-1.5 rounded-full bg-foreground/20" />
        <div className="w-24 h-3 rounded bg-foreground/10 mt-2" />
        <div className="w-full h-1.5 rounded bg-foreground/5 mt-1" />
        <div className="w-3/4 h-1.5 rounded bg-foreground/5" />
        <div className="flex gap-2 mt-auto">
          <div className="w-8 h-8 rounded-lg bg-foreground/10" />
          <div className="w-8 h-8 rounded-lg bg-foreground/10" />
          <div className="w-8 h-8 rounded-lg bg-foreground/10" />
        </div>
      </div>
    ),
  },
  {
    id: "modern",
    name: "Modern Bold",
    description: "Dynamic layout with vibrant gradients and animations",
    tag: "Trending",
    colors: ["hsl(250, 84%, 54%)", "hsl(280, 80%, 60%)", "hsl(0, 0%, 100%)"],
    mockup: (
      <div className="w-full h-full p-4 flex flex-col gap-2 bg-gradient-to-br from-primary/30 via-primary/10 to-transparent">
        <div className="flex justify-between items-center">
          <div className="w-16 h-2 rounded-full bg-primary/40" />
          <div className="flex gap-1">
            <div className="w-4 h-1 rounded bg-primary/30" />
            <div className="w-4 h-1 rounded bg-primary/30" />
          </div>
        </div>
        <div className="w-20 h-4 rounded bg-primary/20 mt-3" />
        <div className="w-full h-1.5 rounded bg-primary/10 mt-1" />
        <div className="flex gap-2 mt-auto">
          <div className="w-14 h-5 rounded-full bg-primary/30" />
          <div className="w-14 h-5 rounded-full bg-primary/10" />
        </div>
      </div>
    ),
  },
  {
    id: "developer",
    name: "Developer",
    description: "Terminal-inspired aesthetic with monospace code vibes",
    tag: "Tech",
    colors: ["hsl(220, 25%, 10%)", "hsl(150, 80%, 50%)", "hsl(220, 20%, 18%)"],
    mockup: (
      <div className="w-full h-full p-4 flex flex-col gap-1.5 bg-foreground/90 rounded-lg">
        <div className="flex gap-1">
          <div className="w-2 h-2 rounded-full bg-destructive/60" />
          <div className="w-2 h-2 rounded-full bg-yellow-400/60" />
          <div className="w-2 h-2 rounded-full bg-accent/60" />
        </div>
        <div className="w-20 h-1.5 rounded bg-accent/30 mt-2" />
        <div className="w-full h-1 rounded bg-background/10" />
        <div className="w-3/4 h-1 rounded bg-background/10" />
        <div className="w-2/3 h-1 rounded bg-accent/20" />
        <div className="w-full h-1 rounded bg-background/10" />
      </div>
    ),
  },
  {
    id: "creative",
    name: "Creative",
    description: "Artistic layout with asymmetric design and bold colors",
    tag: "Unique",
    colors: ["hsl(340, 80%, 55%)", "hsl(40, 90%, 60%)", "hsl(260, 60%, 50%)"],
    mockup: (
      <div className="w-full h-full p-4 flex flex-col gap-2 bg-gradient-to-tr from-destructive/15 via-accent/10 to-primary/20">
        <div className="flex gap-2">
          <div className="w-12 h-16 rounded-xl bg-destructive/20 rotate-2" />
          <div className="flex flex-col gap-1 flex-1 mt-2">
            <div className="w-16 h-2.5 rounded bg-foreground/15" />
            <div className="w-full h-1 rounded bg-foreground/8" />
            <div className="w-3/4 h-1 rounded bg-foreground/8" />
          </div>
        </div>
        <div className="flex gap-2 mt-auto">
          <div className="w-6 h-6 rounded-full bg-destructive/25" />
          <div className="w-6 h-6 rounded-full bg-primary/25" />
          <div className="w-6 h-6 rounded-full bg-accent/25" />
        </div>
      </div>
    ),
  },
  {
    id: "elegant",
    name: "Elegant",
    description: "Sophisticated serif typography with refined spacing",
    tag: "Classy",
    colors: ["hsl(30, 20%, 95%)", "hsl(30, 50%, 30%)", "hsl(40, 80%, 55%)"],
    mockup: (
      <div className="w-full h-full p-4 flex flex-col gap-2 bg-gradient-to-b from-amber-50/50 to-orange-50/30">
        <div className="w-8 h-8 rounded-full border-2 border-amber-700/20 mx-auto" />
        <div className="w-20 h-2 rounded bg-amber-800/15 mx-auto mt-1" />
        <div className="w-full h-[1px] bg-amber-700/10 mt-1" />
        <div className="w-full h-1 rounded bg-amber-800/8 mt-1" />
        <div className="w-3/4 h-1 rounded bg-amber-800/8 mx-auto" />
        <div className="flex gap-3 justify-center mt-auto">
          <div className="w-3 h-3 rounded-sm bg-amber-700/15" />
          <div className="w-3 h-3 rounded-sm bg-amber-700/15" />
          <div className="w-3 h-3 rounded-sm bg-amber-700/15" />
        </div>
      </div>
    ),
  },
  {
    id: "glassmorphism",
    name: "Glass",
    description: "Frosted glass effects with soft gradients and blur",
    tag: "New",
    colors: ["hsl(250, 60%, 65%)", "hsl(200, 80%, 70%)", "hsl(0, 0%, 100%)"],
    mockup: (
      <div className="w-full h-full p-4 flex flex-col gap-2 bg-gradient-to-br from-indigo-400/20 via-sky-300/15 to-purple-400/20">
        <div className="w-full h-12 rounded-xl bg-white/30 backdrop-blur-sm border border-white/20 p-2 flex flex-col gap-1">
          <div className="w-14 h-1.5 rounded bg-white/40" />
          <div className="w-24 h-1 rounded bg-white/25" />
        </div>
        <div className="flex gap-2 mt-1">
          <div className="flex-1 h-10 rounded-lg bg-white/20 border border-white/15" />
          <div className="flex-1 h-10 rounded-lg bg-white/20 border border-white/15" />
        </div>
      </div>
    ),
  },
  {
    id: "dark-luxury",
    name: "Dark Luxury",
    description: "Premium dark theme with gold accents and depth",
    tag: "Premium",
    colors: ["hsl(220, 25%, 8%)", "hsl(45, 80%, 55%)", "hsl(220, 15%, 20%)"],
    mockup: (
      <div className="w-full h-full p-4 flex flex-col gap-2 bg-gradient-to-b from-slate-900 to-slate-950 rounded-lg">
        <div className="w-6 h-6 rounded-full border border-yellow-500/30 mx-auto" />
        <div className="w-16 h-2 rounded bg-yellow-500/20 mx-auto mt-1" />
        <div className="w-full h-[1px] bg-yellow-500/10 mt-1" />
        <div className="w-full h-1 rounded bg-white/5 mt-1" />
        <div className="w-3/4 h-1 rounded bg-white/5" />
        <div className="w-16 h-5 rounded-full bg-yellow-500/20 border border-yellow-500/15 mx-auto mt-auto" />
      </div>
    ),
  },
  {
    id: "neon",
    name: "Neon Cyber",
    description: "Cyberpunk-inspired with neon glows and dark backgrounds",
    tag: "Bold",
    colors: ["hsl(260, 30%, 8%)", "hsl(320, 100%, 60%)", "hsl(180, 100%, 50%)"],
    mockup: (
      <div className="w-full h-full p-4 flex flex-col gap-2 bg-gradient-to-br from-purple-950 via-slate-950 to-blue-950 rounded-lg">
        <div className="w-20 h-2.5 rounded bg-fuchsia-500/30 shadow-[0_0_10px_hsl(320,100%,60%,0.3)]" />
        <div className="w-full h-1 rounded bg-cyan-400/10 mt-1" />
        <div className="w-3/4 h-1 rounded bg-cyan-400/10" />
        <div className="flex gap-2 mt-auto">
          <div className="w-12 h-4 rounded-full bg-fuchsia-500/20 border border-fuchsia-500/20 shadow-[0_0_6px_hsl(320,100%,60%,0.2)]" />
          <div className="w-12 h-4 rounded-full bg-cyan-400/15 border border-cyan-400/15 shadow-[0_0_6px_hsl(180,100%,50%,0.2)]" />
        </div>
      </div>
    ),
  },
];

const SelectTemplate = () => {
  const [selected, setSelected] = useState("minimal");
  const [customStyle, setCustomStyle] = useState("");
  const navigate = useNavigate();

  const handleGenerate = () => {
    sessionStorage.setItem("selectedTemplate", selected);
    if (customStyle.trim()) {
      sessionStorage.setItem("customTemplateStyle", customStyle.trim());
    } else {
      sessionStorage.removeItem("customTemplateStyle");
    }
    navigate("/preview-portfolio");
  };

  const pageBg = useMemo(() => getPageBackground(customStyle), [customStyle]);

  return (
    <div
      className="min-h-screen transition-all duration-700"
      style={{
        background: pageBg || "hsl(var(--background))",
      }}
    >
      <Navbar />
      <div className="container mx-auto pt-28 pb-16 px-4 max-w-5xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
              <Sparkles className="h-3.5 w-3.5" /> 8 Handcrafted Templates
            </div>
            <h1 className="font-display text-4xl font-bold mb-3">Choose your style</h1>
            <p className="text-muted-foreground text-lg max-w-md mx-auto">
              Each template is fully customizable and optimized for all devices
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
            {templates.map((t, i) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card
                  className={`card-surface cursor-pointer transition-all duration-200 hover:scale-[1.03] hover:shadow-lg group ${
                    selected === t.id
                      ? "ring-2 ring-primary shadow-[var(--glow-primary)]"
                      : "border-border hover:border-primary/30"
                  }`}
                  onClick={() => setSelected(t.id)}
                >
                  <CardContent className="p-0">
                    <div className="h-36 rounded-t-lg overflow-hidden relative">
                      {t.mockup}
                      {selected === t.id && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute top-2.5 right-2.5 h-6 w-6 rounded-full bg-primary flex items-center justify-center shadow-md"
                        >
                          <Check className="h-3.5 w-3.5 text-primary-foreground" />
                        </motion.div>
                      )}
                      <div className="absolute top-2.5 left-2.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-background/80 backdrop-blur-sm text-foreground/70 border border-border/50">
                          {t.tag}
                        </span>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-display font-semibold text-sm">{t.name}</h3>
                        <div className="flex gap-1">
                          {t.colors.map((c, idx) => (
                            <div
                              key={idx}
                              className="w-3 h-3 rounded-full border border-border/50"
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{t.description}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Custom Style Input */}
          <Card className="card-surface border-border mb-10 max-w-2xl mx-auto">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-3">
                <Pen className="h-4 w-4 text-primary" />
                <h3 className="font-display font-semibold text-sm">Custom Style (Optional)</h3>
              </div>
              <p className="text-xs text-muted-foreground mb-3">
                Describe your own template style. This will override the selected template above.
              </p>
              <Textarea
                placeholder="e.g. A retro 80s vaporwave theme with pastel gradients, pixel fonts, and neon grid backgrounds..."
                value={customStyle}
                onChange={(e) => setCustomStyle(e.target.value)}
                className="min-h-[80px] text-sm"
              />
              <CustomStylePreview customStyle={customStyle} />
            </CardContent>
          </Card>

          <div className="text-center">
            <Button variant="hero" size="lg" onClick={handleGenerate}>
              Generate Portfolio <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default SelectTemplate;
