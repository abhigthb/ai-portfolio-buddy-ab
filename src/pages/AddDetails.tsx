import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Plus, Trash2, ArrowRight, Camera, X } from "lucide-react";
import Navbar from "@/components/Navbar";
import { toast } from "sonner";

interface ParsedResume {
  name?: string;
  title?: string;
  summary?: string;
  skills?: string[];
  experience?: { company: string; role: string; duration: string; description: string }[];
  education?: { institution: string; degree: string; year: string }[];
  email?: string;
  phone?: string;
  achievements?: string[];
  workshops?: { name: string; organizer?: string; date?: string }[];
}

interface Project {
  name: string;
  description: string;
  url: string;
  skills?: string[];
}

const AddDetails = () => {
  const navigate = useNavigate();
  const [parsed, setParsed] = useState<ParsedResume>({});
  const [customTitle, setCustomTitle] = useState("");
  const [bio, setBio] = useState("");
  const [github, setGithub] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [twitter, setTwitter] = useState("");
  const [website, setWebsite] = useState("");
  const [projects, setProjects] = useState<Project[]>([{ name: "", description: "", url: "" }]);
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const data = sessionStorage.getItem("parsedResume");
    if (data) {
      setParsed(JSON.parse(data));
    }
  }, []);

  const addProject = () => setProjects([...projects, { name: "", description: "", url: "" }]);
  const removeProject = (i: number) => setProjects(projects.filter((_, idx) => idx !== i));
  const updateProject = (i: number, field: keyof Project, value: string) => {
    const updated = [...projects];
    (updated[i] as any)[field] = value;
    setProjects(updated);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Photo must be under 5MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setProfilePhoto(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleContinue = () => {
    const fullData = {
      ...parsed,
      ...(customTitle.trim() ? { title: customTitle.trim() } : {}),
      bio,
      socials: { github, linkedin, twitter, website },
      projects: projects.filter((p) => p.name.trim()),
      ...(profilePhoto ? { profilePhoto } : {}),
    };
    sessionStorage.setItem("portfolioData", JSON.stringify(fullData));
    toast.success("Details saved!");
    navigate("/select-template");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto pt-28 pb-16 px-4 max-w-2xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold text-center mb-2">Add optional details</h1>
          <p className="text-muted-foreground text-center mb-10">
            Enhance your portfolio with extra info (all optional)
          </p>

          {/* Parsed Summary */}
          {parsed.name && (
            <Card className="card-surface border-border mb-6">
              <CardHeader>
                <CardTitle className="text-lg font-display">Extracted from resume</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-4">
                <div className="space-y-1">
                  <p><strong className="text-foreground">Name:</strong> {parsed.name}</p>
                  {parsed.title && <p><strong className="text-foreground">Title:</strong> {parsed.title}</p>}
                  {parsed.email && <p><strong className="text-foreground">Email:</strong> {parsed.email}</p>}
                  {parsed.phone && <p><strong className="text-foreground">Phone:</strong> {parsed.phone}</p>}
                </div>

                {parsed.summary && (
                  <div>
                    <p className="font-semibold text-foreground mb-1">Summary</p>
                    <p>{parsed.summary}</p>
                  </div>
                )}

                {parsed.skills && parsed.skills.length > 0 && (
                  <div>
                    <p className="font-semibold text-foreground mb-1">Skills</p>
                    <div className="flex flex-wrap gap-1.5">
                      {parsed.skills.map((skill, i) => (
                        <span key={i} className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {parsed.experience && parsed.experience.length > 0 && (
                  <div>
                    <p className="font-semibold text-foreground mb-2">Experience</p>
                    <div className="space-y-3">
                      {parsed.experience.map((exp, i) => (
                        <div key={i} className="border-l-2 border-primary/30 pl-3">
                          <p className="font-medium text-foreground">{exp.role}</p>
                          <p className="text-xs">{exp.company} · {exp.duration}</p>
                          <p className="text-xs mt-0.5">{exp.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {parsed.education && parsed.education.length > 0 && (
                  <div>
                    <p className="font-semibold text-foreground mb-2">Education</p>
                    <div className="space-y-2">
                      {parsed.education.map((edu, i) => (
                        <div key={i} className="border-l-2 border-accent/30 pl-3">
                          <p className="font-medium text-foreground">{edu.degree}</p>
                          <p className="text-xs">{edu.institution} · {edu.year}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {parsed.achievements && parsed.achievements.length > 0 && (
                  <div>
                    <p className="font-semibold text-foreground mb-1">Achievements</p>
                    <ul className="list-disc list-inside space-y-0.5">
                      {parsed.achievements.map((a, i) => (
                        <li key={i} className="text-xs">{a}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {parsed.workshops && parsed.workshops.length > 0 && (
                  <div>
                    <p className="font-semibold text-foreground mb-2">Workshops & Certifications</p>
                    <div className="space-y-2">
                      {parsed.workshops.map((w, i) => (
                        <div key={i} className="border-l-2 border-primary/20 pl-3">
                          <p className="font-medium text-foreground text-xs">{w.name}</p>
                          {(w.organizer || w.date) && (
                            <p className="text-xs">{[w.organizer, w.date].filter(Boolean).join(" · ")}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Profile Photo */}
          <Card className="card-surface border-border mb-6">
            <CardHeader>
              <CardTitle className="text-lg font-display">Profile Photo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-6">
                <div
                  className="w-24 h-24 rounded-full border-2 border-dashed border-border flex items-center justify-center cursor-pointer hover:border-primary/50 transition-colors overflow-hidden relative group"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {profilePhoto ? (
                    <>
                      <img src={profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-foreground/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Camera className="h-5 w-5 text-background" />
                      </div>
                    </>
                  ) : (
                    <Camera className="h-8 w-8 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground mb-2">
                    Upload a profile photo to display on your portfolio
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                      {profilePhoto ? "Change Photo" : "Upload Photo"}
                    </Button>
                    {profilePhoto && (
                      <Button variant="ghost" size="sm" onClick={() => setProfilePhoto(null)}>
                        <X className="h-4 w-4 mr-1" /> Remove
                      </Button>
                    )}
                  </div>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
              </div>
            </CardContent>
          </Card>

          {/* Bio */}
          <Card className="card-surface border-border mb-6">
            <CardHeader>
              <CardTitle className="text-lg font-display">About You</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Your Title / Headline</Label>
                <Input
                  placeholder={parsed.title || "e.g. Full Stack Developer, UI/UX Designer"}
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  {parsed.title ? `Extracted: "${parsed.title}" — override it here or leave blank to keep it` : "Add a professional headline for your portfolio"}
                </p>
              </div>
              <div className="space-y-2">
                <Label>Custom Bio</Label>
                <Textarea placeholder="Tell visitors about yourself..." value={bio} onChange={(e) => setBio(e.target.value)} rows={4} />
              </div>
            </CardContent>
          </Card>

          {/* Social Links */}
          <Card className="card-surface border-border mb-6">
            <CardHeader>
              <CardTitle className="text-lg font-display">Social Links</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>GitHub</Label>
                <Input placeholder="https://github.com/you" value={github} onChange={(e) => setGithub(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>LinkedIn</Label>
                <Input placeholder="https://linkedin.com/in/you" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Twitter / X</Label>
                <Input placeholder="https://x.com/you" value={twitter} onChange={(e) => setTwitter(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Personal Website</Label>
                <Input placeholder="https://yoursite.com" value={website} onChange={(e) => setWebsite(e.target.value)} />
              </div>
            </CardContent>
          </Card>

          {/* Projects */}
          <Card className="card-surface border-border mb-8">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-display">Projects</CardTitle>
              <Button variant="ghost" size="sm" onClick={addProject}>
                <Plus className="h-4 w-4 mr-1" /> Add
              </Button>
            </CardHeader>
            <CardContent className="space-y-6">
              {projects.map((p, i) => (
                <div key={i} className="space-y-3 relative">
                  {projects.length > 1 && (
                    <button onClick={() => removeProject(i)} className="absolute top-0 right-0 text-muted-foreground hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                  <Input placeholder="Project name" value={p.name} onChange={(e) => updateProject(i, "name", e.target.value)} />
                  <Textarea placeholder="Brief description" value={p.description} onChange={(e) => updateProject(i, "description", e.target.value)} rows={2} />
                  <Input placeholder="Project URL (optional)" value={p.url} onChange={(e) => updateProject(i, "url", e.target.value)} />
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="text-center">
            <Button variant="hero" size="lg" onClick={handleContinue}>
              Choose Template <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AddDetails;
