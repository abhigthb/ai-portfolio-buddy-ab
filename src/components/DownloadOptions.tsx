import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Download, FileText, FileImage, File, Loader2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

interface DownloadOptionsProps {
  html: string;
  name: string;
  variant?: "default" | "hero-outline";
  size?: "sm" | "lg";
}

const DownloadOptions = ({ html, name, variant = "hero-outline", size = "lg" }: DownloadOptionsProps) => {
  const [converting, setConverting] = useState(false);
  const slug = name?.replace(/\s+/g, "-").toLowerCase() || "portfolio";

  const downloadHtml = () => {
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}.html`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("HTML downloaded!");
  };

  const downloadImage = async (format: "png" | "jpeg") => {
    setConverting(true);
    try {
      const iframe = document.createElement("iframe");
      iframe.style.position = "fixed";
      iframe.style.left = "-9999px";
      iframe.style.width = "1440px";
      iframe.style.height = "900px";
      iframe.sandbox.add("allow-scripts");
      document.body.appendChild(iframe);
      iframe.srcdoc = html;

      await new Promise((resolve) => {
        iframe.onload = resolve;
        setTimeout(resolve, 3000);
      });

      // Use canvas to capture
      const canvas = document.createElement("canvas");
      canvas.width = 1440;
      canvas.height = 900;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context not available");

      // Draw a styled representation
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Create an SVG foreignObject from the HTML
      const svgData = `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900">
        <foreignObject width="100%" height="100%">
          <div xmlns="http://www.w3.org/1999/xhtml">${html}</div>
        </foreignObject>
      </svg>`;

      const img = new Image();
      const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
      const svgUrl = URL.createObjectURL(svgBlob);

      await new Promise<void>((resolve, reject) => {
        img.onload = () => {
          ctx.drawImage(img, 0, 0);
          resolve();
        };
        img.onerror = () => {
          // Fallback: just download HTML with a note
          reject(new Error("Image conversion not fully supported in browser"));
        };
        img.src = svgUrl;
      });

      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${slug}.${format}`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success(`${format.toUpperCase()} downloaded!`);
      }, `image/${format}`);

      URL.revokeObjectURL(svgUrl);
      document.body.removeChild(iframe);
    } catch {
      // Fallback: offer HTML download
      toast.info("Image export limited in browser. Downloading HTML instead — open it in a browser and use Print > Save as PDF for other formats.");
      downloadHtml();
    } finally {
      setConverting(false);
    }
  };

  const downloadPdf = () => {
    // Open print dialog which allows saving as PDF
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
      setTimeout(() => {
        printWindow.print();
      }, 500);
      toast.success("Print dialog opened — select 'Save as PDF'");
    } else {
      toast.error("Please allow popups to download PDF");
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} size={size} disabled={converting}>
          {converting ? (
            <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Converting...</>
          ) : (
            <><Download className="h-4 w-4 mr-2" /> Download</>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={downloadHtml}>
          <FileText className="h-4 w-4 mr-2" /> HTML File
        </DropdownMenuItem>
        <DropdownMenuItem onClick={downloadPdf}>
          <File className="h-4 w-4 mr-2" /> PDF (Print)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => downloadImage("png")}>
          <FileImage className="h-4 w-4 mr-2" /> PNG Image
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => downloadImage("jpeg")}>
          <FileImage className="h-4 w-4 mr-2" /> JPEG Image
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default DownloadOptions;
