import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, FileText, X, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

const ResumeUpload = () => {
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile?.type === "application/pdf") {
      setFile(droppedFile);
    } else {
      toast.error("Please upload a PDF file");
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected?.type === "application/pdf") {
      setFile(selected);
    } else {
      toast.error("Please upload a PDF file");
    }
  };

  const handleParse = async () => {
    if (!file || !user) return;
    setParsing(true);

    try {
      // Upload to storage
      const filePath = `${user.id}/${Date.now()}-${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from("resumes")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Call AI parse function
      const { data, error } = await supabase.functions.invoke("parse-resume", {
        body: { filePath, userId: user.id },
      });

      if (error) throw error;

      // Store parsed data in session and navigate
      sessionStorage.setItem("parsedResume", JSON.stringify(data));
      toast.success("Resume parsed successfully!");
      navigate("/add-details");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to parse resume");
    } finally {
      setParsing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto pt-28 pb-16 px-4 max-w-2xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold text-center mb-2">Upload your resume</h1>
          <p className="text-muted-foreground text-center mb-10">
            We'll extract your info and generate a portfolio for you
          </p>

          <Card
            className={`card-surface border-2 border-dashed transition-colors cursor-pointer ${
              dragging ? "border-primary bg-primary/5" : "border-border"
            }`}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
          >
            <CardContent className="flex flex-col items-center justify-center py-16">
              {file ? (
                <div className="flex items-center gap-3">
                  <FileText className="h-8 w-8 text-primary" />
                  <div>
                    <p className="font-medium text-foreground">{file.name}</p>
                    <p className="text-sm text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <button onClick={() => setFile(null)} className="ml-4 text-muted-foreground hover:text-destructive">
                    <X className="h-5 w-5" />
                  </button>
                </div>
              ) : (
                <>
                  <Upload className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="font-medium text-foreground mb-1">Drag & drop your PDF resume</p>
                  <p className="text-sm text-muted-foreground mb-4">or click to browse</p>
                  <label>
                    <input type="file" accept=".pdf" className="hidden" onChange={handleFileSelect} />
                    <Button variant="outline" size="sm" asChild>
                      <span>Browse Files</span>
                    </Button>
                  </label>
                </>
              )}
            </CardContent>
          </Card>

          {file && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 text-center">
              <Button variant="hero" size="lg" onClick={handleParse} disabled={parsing}>
                {parsing ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Parsing resume...</>
                ) : (
                  <>Parse & Continue</>
                )}
              </Button>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default ResumeUpload;
