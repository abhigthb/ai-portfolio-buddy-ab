import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

const PublicPortfolio = () => {
  const { slug } = useParams<{ slug: string }>();
  const [html, setHtml] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    const fetch = async () => {
      const { data, error } = await supabase
        .from("portfolios")
        .select("generated_html")
        .eq("slug", slug)
        .eq("is_published", true)
        .maybeSingle();

      if (error || !data?.generated_html) {
        setNotFound(true);
      } else {
        setHtml(data.generated_html);
      }
      setLoading(false);
    };
    fetch();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
        <h1 className="text-2xl font-bold text-foreground">Portfolio not found</h1>
        <p className="text-muted-foreground">This portfolio may have been removed or unpublished.</p>
      </div>
    );
  }

  return (
    <iframe
      srcDoc={html!}
      title="Portfolio"
      className="w-full h-screen border-0"
      sandbox="allow-scripts"
    />
  );
};

export default PublicPortfolio;
