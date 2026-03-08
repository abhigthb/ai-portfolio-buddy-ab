import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Upload, Sparkles, Globe, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import heroImage from "@/assets/hero-illustration.png";

const Index = () => {
  const navigate = useNavigate();

  const features = [
    { icon: Upload, title: "Upload Resume", description: "Drop your PDF resume and our AI extracts everything automatically" },
    { icon: Sparkles, title: "AI Enhancement", description: "Smart suggestions to make your portfolio stand out from the crowd" },
    { icon: Globe, title: "Publish Instantly", description: "Get a live portfolio URL or download your site as a package" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-6">
                Turn your resume into a{" "}
                <span className="gradient-text">stunning portfolio</span>
              </h1>
              <p className="text-lg text-muted-foreground mb-8 max-w-lg">
                Upload your resume, let AI do the heavy lifting, customize with optional extras, and launch a beautiful portfolio website in minutes.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button variant="hero" size="xl" onClick={() => navigate("/signup")}>
                  Get Started Free <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button variant="hero-outline" size="xl" onClick={() => navigate("/login")}>
                  Sign In
                </Button>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="relative"
            >
              <div className="animate-float">
                <img
                  src={heroImage}
                  alt="AI-powered portfolio generation"
                  className="w-full max-w-lg mx-auto rounded-2xl"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="font-display text-3xl md:text-4xl font-bold text-center mb-16"
          >
            How it works
          </motion.h2>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="card-surface rounded-2xl border border-border p-8 text-center"
              >
                <div className="inline-flex items-center justify-center h-14 w-14 rounded-xl bg-primary/10 text-primary mb-6">
                  <f.icon className="h-7 w-7" />
                </div>
                <h3 className="font-display text-xl font-semibold mb-3">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-4">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} PortfolioAI. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default Index;
