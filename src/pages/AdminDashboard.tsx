import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Shield, Users, FileText, Eye, ArrowLeft, TrendingUp, BarChart3 } from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface UserProfile {
  user_id: string;
  full_name: string | null;
  created_at: string;
}

interface Portfolio {
  id: string;
  name: string;
  template: string;
  created_at: string;
  generated_html: string | null;
  is_published: boolean | null;
  slug: string | null;
  user_id: string;
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [previewName, setPreviewName] = useState("");

  useEffect(() => {
    if (!user) return;
    const checkAdmin = async () => {
      const { data } = await supabase.rpc("has_role", {
        _user_id: user.id,
        _role: "admin",
      });
      if (!data) {
        toast.error("Access denied");
        navigate("/dashboard");
        return;
      }
      setIsAdmin(true);
      // Fetch all users and portfolios
      const [usersRes, portfoliosRes] = await Promise.all([
        supabase.from("profiles").select("user_id, full_name, created_at").order("created_at", { ascending: false }),
        supabase.from("portfolios").select("id, name, template, created_at, generated_html, is_published, slug, user_id").order("created_at", { ascending: false }),
      ]);
      if (usersRes.data) setUsers(usersRes.data);
      if (portfoliosRes.data) setPortfolios(portfoliosRes.data as unknown as Portfolio[]);
      setLoading(false);
    };
    checkAdmin();
  }, [user, navigate]);

  if (!isAdmin || loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center pt-32">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto pt-28 pb-16 px-4 max-w-5xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3 mb-8">
            <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="h-4 w-4 mr-1" /> Back
            </Button>
            <div className="flex items-center gap-2">
              <Shield className="h-6 w-6 text-primary" />
              <h1 className="font-display text-3xl font-bold">Admin Panel</h1>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card className="card-surface border-border">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{users.length}</p>
                  <p className="text-sm text-muted-foreground">Total Users</p>
                </div>
              </CardContent>
            </Card>
            <Card className="card-surface border-border">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-accent/10 flex items-center justify-center">
                  <FileText className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{portfolios.length}</p>
                  <p className="text-sm text-muted-foreground">Total Portfolios</p>
                </div>
              </CardContent>
            </Card>
            <Card className="card-surface border-border">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-green-500/10 flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{portfolios.filter(p => p.is_published).length}</p>
                  <p className="text-sm text-muted-foreground">Published</p>
                </div>
              </CardContent>
            </Card>
            <Card className="card-surface border-border">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-orange-500/10 flex items-center justify-center">
                  <BarChart3 className="h-6 w-6 text-orange-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{portfolios.filter(p => !p.is_published).length}</p>
                  <p className="text-sm text-muted-foreground">Drafts</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="analytics">
            <TabsList className="mb-6">
              <TabsTrigger value="analytics"><BarChart3 className="h-4 w-4 mr-1" /> Analytics</TabsTrigger>
              <TabsTrigger value="users"><Users className="h-4 w-4 mr-1" /> Users</TabsTrigger>
              <TabsTrigger value="portfolios"><FileText className="h-4 w-4 mr-1" /> Portfolios</TabsTrigger>
            </TabsList>

            <TabsContent value="analytics">
              <AnalyticsSection portfolios={portfolios} users={users} />
            </TabsContent>

            <TabsContent value="users">
              <div className="space-y-3">
                {users.map((u) => (
                  <Card key={u.user_id} className="card-surface border-border">
                    <CardContent className="p-4 flex items-center justify-between">
                      <div>
                        <p className="font-semibold">{u.full_name || "Unnamed User"}</p>
                        <p className="text-xs text-muted-foreground">ID: {u.user_id}</p>
                        <p className="text-xs text-muted-foreground">
                          Joined: {new Date(u.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {portfolios.filter((p) => p.user_id === u.user_id).length} portfolios
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="portfolios">
              <div className="space-y-3">
                {portfolios.map((p) => {
                  const owner = users.find((u) => u.user_id === p.user_id);
                  return (
                    <Card key={p.id} className="card-surface border-border">
                      <CardContent className="p-4 flex items-center justify-between">
                        <div>
                          <p className="font-semibold">{p.name}</p>
                          <p className="text-xs text-muted-foreground">
                            By: {owner?.full_name || "Unknown"} · {p.template} · {new Date(p.created_at).toLocaleDateString()}
                          </p>
                          {p.is_published && (
                            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-accent/15 text-accent border border-accent/20 mt-1 inline-block">
                              Published
                            </span>
                          )}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (p.generated_html) {
                              setPreviewName(p.name);
                              setPreviewHtml(p.generated_html);
                            } else {
                              toast.error("No generated content");
                            }
                          }}
                          disabled={!p.generated_html}
                        >
                          <Eye className="h-4 w-4 mr-1" /> View
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>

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

const CHART_COLORS = ["hsl(250, 84%, 54%)", "hsl(170, 70%, 45%)", "hsl(280, 80%, 60%)", "hsl(40, 90%, 55%)", "hsl(0, 84%, 60%)"];

const AnalyticsSection = ({ portfolios, users }: { portfolios: Portfolio[]; users: UserProfile[] }) => {
  const trendData = useMemo(() => {
    const grouped: Record<string, number> = {};
    portfolios.forEach((p) => {
      const date = new Date(p.created_at);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      grouped[key] = (grouped[key] || 0) + 1;
    });
    return Object.entries(grouped)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, count]) => ({ month, portfolios: count }));
  }, [portfolios]);

  const templateData = useMemo(() => {
    const grouped: Record<string, number> = {};
    portfolios.forEach((p) => {
      grouped[p.template] = (grouped[p.template] || 0) + 1;
    });
    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [portfolios]);

  const userSignupData = useMemo(() => {
    const grouped: Record<string, number> = {};
    users.forEach((u) => {
      const date = new Date(u.created_at);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      grouped[key] = (grouped[key] || 0) + 1;
    });
    return Object.entries(grouped)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, count]) => ({ month, signups: count }));
  }, [users]);

  return (
    <div className="space-y-6">
      {/* Portfolio Generation Trend */}
      <Card className="card-surface border-border">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" /> Portfolio Generation Trend
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorPortfolios" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(250, 84%, 54%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(250, 84%, 54%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 87%)" opacity={0.3} />
                <XAxis dataKey="month" stroke="hsl(220, 10%, 46%)" fontSize={12} />
                <YAxis stroke="hsl(220, 10%, 46%)" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(225, 20%, 12%)",
                    border: "1px solid hsl(225, 15%, 20%)",
                    borderRadius: "8px",
                    color: "hsl(220, 15%, 95%)",
                  }}
                />
                <Area type="monotone" dataKey="portfolios" stroke="hsl(250, 84%, 54%)" fill="url(#colorPortfolios)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Template Usage */}
        <Card className="card-surface border-border">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-accent" /> Template Usage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={templateData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={4} dataKey="value" label={({ name, value }) => `${name} (${value})`}>
                    {templateData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* User Signups */}
        <Card className="card-surface border-border">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" /> User Signups
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={userSignupData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 13%, 87%)" opacity={0.3} />
                  <XAxis dataKey="month" stroke="hsl(220, 10%, 46%)" fontSize={12} />
                  <YAxis stroke="hsl(220, 10%, 46%)" fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(225, 20%, 12%)",
                      border: "1px solid hsl(225, 15%, 20%)",
                      borderRadius: "8px",
                      color: "hsl(220, 15%, 95%)",
                    }}
                  />
                  <Bar dataKey="signups" fill="hsl(170, 70%, 45%)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
