import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion, useScroll, useTransform } from "framer-motion";
import { Upload, Sparkles, Globe, ArrowRight, Zap, Palette, Download } from "lucide-react";
import Navbar from "@/components/Navbar";
import heroImage from "@/assets/hero-illustration.png";
import { useRef } from "react";

const Index = () => {
  const navigate = useNavigate();
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const heroY = useTransform(scrollYProgress, [0, 0.3], [0, -60]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0.6]);

  const features = [
    { icon: Upload, title: "Upload Resume", description: "Drop your PDF resume and our AI extracts everything automatically" },
    { icon: Sparkles, title: "AI Enhancement", description: "Smart suggestions to make your portfolio stand out from the crowd" },
    { icon: Globe, title: "Publish Instantly", description: "Get a live portfolio URL or download your site as a package" },
  ];

  const extras = [
    { icon: Zap, title: "Lightning Fast", description: "Generate your portfolio in seconds with AI-powered processing" },
    { icon: Palette, title: "8+ Templates", description: "Choose from handcrafted templates or describe your own custom style" },
    { icon: Download, title: "Multi-Format Export", description: "Download as HTML, PDF, PNG, or JPEG — your portfolio, your format" },
  ];

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      <Navbar />

      {/* Hero */}
      <section ref={heroRef} className="relative pt-32 pb-20 px-4 overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-20 left-10 w-72 h-72 rounded-full bg-primary/5 blur-3xl"
          />
          <motion.div
            animate={{ x: [0, -20, 0], y: [0, 30, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-accent/5 blur-3xl"
          />
        </div>

        <div className="container mx-auto relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              style={{ y: heroY, opacity: heroOpacity }}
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

      {/* How It Works */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-display text-3xl md:text-4xl font-bold text-center mb-4"
          >
            How it works
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-muted-foreground text-center mb-16 max-w-md mx-auto"
          >
            Three simple steps to go from resume to live portfolio
          </motion.p>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="card-surface rounded-2xl border border-border p-8 text-center hover:shadow-lg hover:border-primary/20 transition-all duration-300 group"
              >
                <div className="inline-flex items-center justify-center h-14 w-14 rounded-xl bg-primary/10 text-primary mb-6 group-hover:scale-110 transition-transform duration-300">
                  <f.icon className="h-7 w-7" />
                </div>
                <h3 className="font-display text-xl font-semibold mb-3">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Extra Features */}
      <section className="py-20 px-4 relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            animate={{ x: [0, 40, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-1/2 left-1/4 w-80 h-80 rounded-full bg-primary/3 blur-3xl"
          />
        </div>
        <div className="container mx-auto relative">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-display text-3xl md:text-4xl font-bold text-center mb-16"
          >
            Why choose PortfolioAI?
          </motion.h2>
          <div className="grid md:grid-cols-3 gap-8">
            {extras.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card-surface rounded-2xl border border-border p-8 text-center hover:shadow-lg hover:border-accent/20 transition-all duration-300 group"
              >
                <div className="inline-flex items-center justify-center h-14 w-14 rounded-xl bg-accent/10 text-accent mb-6 group-hover:scale-110 transition-transform duration-300">
                  <f.icon className="h-7 w-7" />
                </div>
                <h3 className="font-display text-xl font-semibold mb-3">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="card-surface rounded-3xl border border-border p-12 md:p-16 text-center"
          >
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Ready to build your portfolio?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              Join thousands of professionals showcasing their work with AI-powered portfolios.
            </p>
            <Button variant="hero" size="xl" onClick={() => navigate("/signup")}>
              Start Building <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </motion.div>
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
