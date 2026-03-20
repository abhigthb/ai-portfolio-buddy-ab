import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Plus, FileText, Eye, Trash2, Download, Share2, RefreshCw } from "lucide-react";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Portfolio {
  id: string;
  name: string;
  template: string;
  created_at: string;
  generated_html: string | null;
  is_published: boolean | null;
  slug: string | null;
  portfolio_data: Record<string, unknown> | null;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [previewName, setPreviewName] = useState("");

  useEffect(() => {
    if (!user) return;
    const fetchPortfolios = async () => {
      const { data, error } = await supabase
        .from("portfolios")
        .select("id, name, template, created_at, generated_html, is_published, slug, portfolio_data")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error(error);
      } else {
        setPortfolios((data as unknown as Portfolio[]) || []);
      }
      setLoading(false);
    };
    fetchPortfolios();
  }, [user]);

  const deletePortfolio = async (id: string) => {
    const { error } = await supabase.from("portfolios").delete().eq("id", id);
    if (error) {
      toast.error("Failed to delete");
    } else {
      setPortfolios((prev) => prev.filter((p) => p.id !== id));
      toast.success("Portfolio deleted");
    }
  };

  const handleView = (portfolio: Portfolio) => {
    if (!portfolio.generated_html) {
      toast.error("This portfolio has no generated content yet");
      return;
    }
    setPreviewName(portfolio.name);
    setPreviewHtml(portfolio.generated_html);
  };

  const handleDownload = (portfolio: Portfolio) => {
    if (!portfolio.generated_html) {
      toast.error("No HTML to download");
      return;
    }
    const blob = new Blob([portfolio.generated_html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `portfolio-${portfolio.name.toLowerCase().replace(/\s+/g, "-")}.html`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded!");
  };

  const handleShare = (portfolio: Portfolio) => {
    if (!portfolio.is_published || !portfolio.slug) {
      toast.error("Publish the portfolio first to share it");
      return;
    }
    const publicUrl = `${window.location.origin}/p/${portfolio.slug}`;
    navigator.clipboard.writeText(publicUrl).then(() => {
      toast.success("Share link copied to clipboard!");
    }).catch(() => {
      // Fallback for older browsers
      const input = document.createElement("input");
      input.value = publicUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      toast.success("Share link copied!");
    });
  };

  const handleRegenerate = (portfolio: Portfolio) => {
    if (!portfolio.portfolio_data) {
      toast.error("No saved data to regenerate from");
      return;
    }
    // Navigate to template selection with portfolio data pre-loaded
    navigate("/select-template", {
      state: {
        portfolioData: portfolio.portfolio_data,
        regenerateId: portfolio.id,
      },
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto pt-28 pb-16 px-4 max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between mb-10">
            <div>
              <h1 className="font-display text-3xl font-bold">Dashboard</h1>
              <p className="text-muted-foreground mt-1">Manage your portfolios</p>
            </div>
            <Button variant="hero" onClick={() => navigate("/upload")}>
              <Plus className="h-4 w-4 mr-2" /> New Portfolio
            </Button>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : portfolios.length === 0 ? (
            <Card className="card-surface border-border">
              <CardContent className="flex flex-col items-center py-16">
                <FileText className="h-16 w-16 text-muted-foreground/40 mb-4" />
                <h3 className="font-display text-xl font-semibold mb-2">No portfolios yet</h3>
                <p className="text-muted-foreground mb-6">Upload your resume to create your first portfolio</p>
                <Button variant="hero" onClick={() => navigate("/upload")}>
                  <Plus className="h-4 w-4 mr-2" /> Create Portfolio
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {portfolios.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.4 }}
                >
                  <Card className="card-surface border-border group hover:shadow-lg transition-shadow duration-300">
                    <CardHeader className="flex flex-row items-start justify-between pb-2">
                      <div>
                        <CardTitle className="font-display text-lg">{p.name}</CardTitle>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-muted-foreground capitalize">{p.template} template</span>
                          {p.is_published && (
                            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-accent/15 text-accent border border-accent/20">
                              Published
                            </span>
                          )}
                          {p.generated_html && !p.is_published && (
                            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border">
                              Draft
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => deletePortfolio(p.id)}
                        className="text-muted-foreground hover:text-destructive transition-colors p-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs text-muted-foreground mb-4">
                        Created {new Date(p.created_at).toLocaleDateString()}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleView(p)}
                          disabled={!p.generated_html}
                        >
                          <Eye className="h-4 w-4 mr-1" /> View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDownload(p)}
                          disabled={!p.generated_html}
                        >
                          <Download className="h-4 w-4 mr-1" /> Download
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleShare(p)}
                          disabled={!p.is_published || !p.slug}
                        >
                          <Share2 className="h-4 w-4 mr-1" /> Share
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRegenerate(p)}
                          disabled={!p.portfolio_data}
                        >
                          <RefreshCw className="h-4 w-4 mr-1" /> Regenerate
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Portfolio Preview Dialog */}
      <Dialog open={!!previewHtml} onOpenChange={(open) => !open && setPreviewHtml(null)}>
        <DialogContent className="max-w-5xl h-[85vh] flex flex-col p-0">
          <DialogHeader className="p-4 pb-2 border-b border-border">
            <DialogTitle className="font-display">{previewName}</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-hidden">
            {previewHtml && (
              <iframe
                srcDoc={previewHtml}
                title="Portfolio Preview"
                className="w-full h-full border-0"
                sandbox="allow-scripts"
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Dashboard;
