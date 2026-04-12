import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Globe, Loader2, ExternalLink, Github, Linkedin, Twitter, Mail } from "lucide-react";
import Navbar from "@/components/Navbar";
import DownloadOptions from "@/components/DownloadOptions";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface PortfolioData {
  name?: string;
  title?: string;
  summary?: string;
  bio?: string;
  skills?: string[];
  experience?: { company: string; role: string; duration: string; description: string }[];
  education?: { institution: string; degree: string; year: string }[];
  email?: string;
  phone?: string;
  socials?: { github?: string; linkedin?: string; twitter?: string; website?: string };
  projects?: { name: string; description: string; url: string; skills?: string[] }[];
  achievements?: string[];
  workshops?: { name: string; organizer?: string; date?: string }[];
  profilePhoto?: string;
}

const PreviewPortfolio = () => {
  const [data, setData] = useState<PortfolioData>({});
  const [template, setTemplate] = useState("minimal");
  const [generating, setGenerating] = useState(false);
  const [generatedHtml, setGeneratedHtml] = useState<string | null>(null);
  const { user } = useAuth();
  const [customStyle, setCustomStyle] = useState("");

  useEffect(() => {
    const pd = sessionStorage.getItem("portfolioData");
    const tmpl = sessionStorage.getItem("selectedTemplate");
    const cs = sessionStorage.getItem("customTemplateStyle");
    if (pd) setData(JSON.parse(pd));
    if (tmpl) setTemplate(tmpl);
    if (cs) setCustomStyle(cs);
  }, []);

  const cleanData = (d: PortfolioData): PortfolioData => {
    const clean = { ...d };
    if (clean.experience) {
      clean.experience = clean.experience
        .filter(e => e.role && e.company && !e.role.toLowerCase().includes("not specified") && !e.company.toLowerCase().includes("not specified"))
        .map(e => ({
          ...e,
          duration: e.duration?.toLowerCase().includes("not specified") ? "" : e.duration,
          description: e.description?.toLowerCase().includes("not specified") ? "" : e.description,
        }));
    }
    if (clean.education) {
      clean.education = clean.education.filter(e => e.institution && !e.institution.toLowerCase().includes("not specified"));
    }
    return clean;
  };

  const getErrorMessage = async (error: unknown) => {
    if (error && typeof error === "object" && "context" in error) {
      const response = (error as { context?: Response }).context;
      if (response instanceof Response) {
        try {
          const payload = await response.json();
          if (payload?.error) return payload.error as string;
        } catch {
          try {
            const text = await response.text();
            if (text) return text;
          } catch {
            return error instanceof Error ? error.message : "Generation failed";
          }
        }
      }
    }

    return error instanceof Error ? error.message : "Generation failed";
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const cleanedData = cleanData(data);
      const { data: result, error } = await supabase.functions.invoke("generate-portfolio", {
        body: { portfolioData: cleanedData, template, customStyle: customStyle || undefined, userId: user?.id },
      });
      if (error) throw error;
      if (!result?.ok || !result?.html) {
        throw new Error(result?.error || "Generation failed");
      }

      setGeneratedHtml(result.html);
      if (result.warning) toast.warning(result.warning);
      toast.success("Portfolio generated!");
    } catch (err) {
      console.error(err);
      toast.error(await getErrorMessage(err));
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto pt-28 pb-16 px-4 max-w-5xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold text-center mb-2">Your Portfolio</h1>
          <p className="text-muted-foreground text-center mb-10">
            Preview, generate, and download your portfolio
          </p>

          <Card className="card-surface border-border mb-8">
            <CardContent className="p-8">
              <div className="text-center mb-8">
                {data.profilePhoto && (
                  <img
                    src={data.profilePhoto}
                    alt="Profile"
                    className="w-24 h-24 rounded-full mx-auto mb-4 object-cover border-2 border-primary/20"
                  />
                )}
                <h2 className="font-display text-4xl font-bold gradient-text mb-2">{data.name || "Your Name"}</h2>
                <p className="text-xl text-muted-foreground">{data.title || "Your Title"}</p>
              </div>

              {(data.bio || data.summary) && (
                <p className="text-center text-muted-foreground max-w-2xl mx-auto mb-8">
                  {data.bio || data.summary}
                </p>
              )}

              {data.socials && (
                <div className="flex justify-center gap-4 mb-8">
                  {data.socials.github && (
                    <a href={data.socials.github} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                      <Github className="h-5 w-5" />
                    </a>
                  )}
                  {data.socials.linkedin && (
                    <a href={data.socials.linkedin} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                      <Linkedin className="h-5 w-5" />
                    </a>
                  )}
                  {data.socials.twitter && (
                    <a href={data.socials.twitter} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                      <Twitter className="h-5 w-5" />
                    </a>
                  )}
                  {data.email && (
                    <a href={`mailto:${data.email}`} className="text-muted-foreground hover:text-primary transition-colors">
                      <Mail className="h-5 w-5" />
                    </a>
                  )}
                </div>
              )}

              {data.skills && data.skills.length > 0 && (
                <div className="mb-8">
                  <h3 className="font-display text-lg font-semibold mb-3 text-center">Skills</h3>
                  <div className="flex flex-wrap justify-center gap-2">
                    {data.skills.map((skill) => (
                      <span key={skill} className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {data.experience && data.experience.filter(e => e.role && e.company && !e.role.toLowerCase().includes("not specified") && !e.company.toLowerCase().includes("not specified")).length > 0 && (
                <div className="mb-8">
                  <h3 className="font-display text-lg font-semibold mb-4 text-center">Experience</h3>
                  <div className="space-y-4 max-w-2xl mx-auto">
                    {data.experience.filter(e => e.role && e.company && !e.role.toLowerCase().includes("not specified") && !e.company.toLowerCase().includes("not specified")).map((exp, i) => {
                      const duration = exp.duration && !exp.duration.toLowerCase().includes("not specified") ? exp.duration : "";
                      const description = exp.description && !exp.description.toLowerCase().includes("not specified") ? exp.description : "";
                      return (
                        <div key={i} className="border-l-2 border-primary/30 pl-4">
                          <p className="font-semibold text-foreground">{exp.role}</p>
                          <p className="text-sm text-primary">{exp.company}{duration ? ` · ${duration}` : ""}</p>
                          {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {data.projects && data.projects.length > 0 && (
                <div className="mb-8">
                  <h3 className="font-display text-lg font-semibold mb-4 text-center">Projects</h3>
                  <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                    {data.projects.map((p, i) => (
                      <Card key={i} className="card-surface border-border">
                        <CardContent className="p-4">
                          <h4 className="font-semibold text-foreground">{p.name}</h4>
                          <p className="text-sm text-muted-foreground mt-1">{p.description}</p>
                          {p.url && (
                            <a href={p.url} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline inline-flex items-center gap-1 mt-2">
                              View <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {data.achievements && data.achievements.length > 0 && (
                <div className="mb-8">
                  <h3 className="font-display text-lg font-semibold mb-3 text-center">Achievements</h3>
                  <ul className="list-disc list-inside max-w-2xl mx-auto space-y-1">
                    {data.achievements.map((a, i) => (
                      <li key={i} className="text-sm text-muted-foreground">{a}</li>
                    ))}
                  </ul>
                </div>
              )}

              {data.workshops && data.workshops.length > 0 && (
                <div className="mb-8">
                  <h3 className="font-display text-lg font-semibold mb-4 text-center">Workshops & Certifications</h3>
                  <div className="space-y-3 max-w-2xl mx-auto">
                    {data.workshops.map((w, i) => (
                      <div key={i} className="border-l-2 border-accent/30 pl-4">
                        <p className="font-semibold text-foreground text-sm">{w.name}</p>
                        {(w.organizer || w.date) && (
                          <p className="text-xs text-muted-foreground">{[w.organizer, w.date].filter(Boolean).join(" · ")}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-xs text-center text-muted-foreground">
                Template: <span className="capitalize">{template}</span>
              </p>
            </CardContent>
          </Card>

          <div className="flex flex-wrap justify-center gap-4">
            <Button variant="hero" size="lg" onClick={handleGenerate} disabled={generating}>
              {generating ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Generating...</>
              ) : (
                <><Globe className="h-4 w-4 mr-2" /> Generate & Publish</>
              )}
            </Button>
            {generatedHtml && (
              <DownloadOptions html={generatedHtml} name={data.name || "portfolio"} />
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PreviewPortfolio;
