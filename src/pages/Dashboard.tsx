import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Plus, FileText, Eye, Trash2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Portfolio {
  id: string;
  name: string;
  template: string;
  created_at: string;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchPortfolios = async () => {
      const { data, error } = await supabase
        .from("portfolios")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error(error);
      } else {
        setPortfolios(data || []);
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
              {portfolios.map((p) => (
                <Card key={p.id} className="card-surface border-border">
                  <CardHeader className="flex flex-row items-start justify-between">
                    <div>
                      <CardTitle className="font-display text-lg">{p.name}</CardTitle>
                      <p className="text-sm text-muted-foreground capitalize mt-1">{p.template} template</p>
                    </div>
                    <button
                      onClick={() => deletePortfolio(p.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground mb-4">
                      Created {new Date(p.created_at).toLocaleDateString()}
                    </p>
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-1" /> View
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
