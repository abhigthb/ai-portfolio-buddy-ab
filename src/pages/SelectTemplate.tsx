import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";

const templates = [
  {
    id: "minimal",
    name: "Minimal",
    description: "Clean, whitespace-heavy design with focus on content",
    preview: "bg-gradient-to-br from-background to-secondary",
  },
  {
    id: "modern",
    name: "Modern Bold",
    description: "Dynamic layout with strong accent colors and animations",
    preview: "bg-gradient-to-br from-primary/20 to-accent/20",
  },
  {
    id: "developer",
    name: "Developer",
    description: "Terminal-inspired aesthetic with monospace fonts",
    preview: "bg-gradient-to-br from-foreground/10 to-foreground/5",
  },
  {
    id: "creative",
    name: "Creative",
    description: "Asymmetric layout with artistic flair and gradients",
    preview: "bg-gradient-to-br from-primary/15 via-accent/10 to-destructive/10",
  },
];

const SelectTemplate = () => {
  const [selected, setSelected] = useState("minimal");
  const navigate = useNavigate();

  const handleGenerate = () => {
    sessionStorage.setItem("selectedTemplate", selected);
    navigate("/preview-portfolio");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto pt-28 pb-16 px-4 max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold text-center mb-2">Choose a template</h1>
          <p className="text-muted-foreground text-center mb-10">
            Select the style that best represents you
          </p>

          <div className="grid md:grid-cols-2 gap-6 mb-10">
            {templates.map((t) => (
              <Card
                key={t.id}
                className={`card-surface cursor-pointer transition-all hover:scale-[1.02] ${
                  selected === t.id ? "ring-2 ring-primary" : "border-border"
                }`}
                onClick={() => setSelected(t.id)}
              >
                <CardContent className="p-0">
                  <div className={`h-40 rounded-t-lg ${t.preview} relative`}>
                    {selected === t.id && (
                      <div className="absolute top-3 right-3 h-7 w-7 rounded-full bg-primary flex items-center justify-center">
                        <Check className="h-4 w-4 text-primary-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="font-display font-semibold text-lg">{t.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{t.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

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
