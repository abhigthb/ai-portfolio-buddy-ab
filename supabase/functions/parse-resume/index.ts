import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import pdfParse from "npm:pdf-parse@1.1.1/lib/pdf-parse.js";
import { Buffer } from "node:buffer";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Safe base64 encoding for large arrays (avoids stack overflow with spread operator)
function uint8ArrayToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 8192;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { filePath, userId } = await req.json();
    const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");
    const GOOGLE_GEMINI_API_KEY = Deno.env.get("GOOGLE_GEMINI_API_KEY");
    if (!OPENAI_API_KEY && !GOOGLE_GEMINI_API_KEY) throw new Error("No AI API key configured");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Step 1: Download the PDF from storage
    console.log("Downloading PDF from:", filePath);
    const { data: fileData, error: downloadError } = await supabase.storage
      .from("resumes")
      .download(filePath);

    if (downloadError || !fileData) {
      console.error("Download error:", downloadError);
      throw new Error("Failed to download resume file");
    }

    const arrayBuffer = await fileData.arrayBuffer();
    const pdfBytes = new Uint8Array(arrayBuffer);
    console.log("PDF size:", pdfBytes.length, "bytes");

    // Step 2: Try native text extraction first
    let resumeText = "";
    let useVision = false;

    try {
      const pdfData = await pdfParse(Buffer.from(pdfBytes));
      resumeText = pdfData.text || "";
      console.log("Native extraction got", resumeText.length, "chars");

      // Quality check: if text is too short or mostly garbage, fall back to vision
      const letterCount = (resumeText.match(/[a-zA-Z]/g) || []).length;
      if (resumeText.length < 100 || letterCount < 50) {
        console.log("Poor native extraction, falling back to vision API");
        useVision = true;
      }
    } catch (pdfErr) {
      console.error("pdf-parse failed, using vision fallback:", pdfErr);
      useVision = true;
    }

    // Step 3: Build AI request
    let messages;

    if (useVision) {
      // Vision-based: send PDF as base64 image for OCR
      const base64 = uint8ArrayToBase64(pdfBytes);
      console.log("Using vision API with base64 PDF");
      messages = [
        {
          role: "system",
          content: `You are a precise resume parser. You are given a resume PDF document. Extract ONLY the actual information present in it. Do NOT invent, fabricate, or hallucinate any data. If a field is not found, omit it entirely. Every piece of data you return must come directly from the document.`,
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Extract all real information from this resume. Return ONLY what is actually written in the document. Do not make up any names, companies, skills, or other details.",
            },
            {
              type: "image_url",
              image_url: {
                url: `data:application/pdf;base64,${base64}`,
              },
            },
          ],
        },
      ];
    } else {
      // Text-based: send extracted text directly (more reliable)
      console.log("Using extracted text for AI parsing");
      messages = [
        {
          role: "system",
          content: `You are a precise resume parser. You are given the raw text extracted from a resume PDF. Extract ONLY the actual information present in the text. Do NOT invent, fabricate, or hallucinate any data. If a field is not found in the text, omit it entirely. Every single piece of data you return MUST come directly from the provided text. Do not add example or placeholder data.`,
        },
        {
          role: "user",
          content: `Here is the exact text extracted from the user's resume PDF. Parse it and return ONLY the real information found in this text:\n\n---\n${resumeText}\n---`,
        },
      ];
    }

    // Step 4: Call AI to structure the data
    const tools = [
      {
        type: "function",
        function: {
          name: "return_parsed_resume",
          description: "Return the parsed resume data. ONLY include fields that were actually found in the resume text. Do not fabricate any data.",
          parameters: {
            type: "object",
            properties: {
              name: { type: "string", description: "The person's full name exactly as written in the resume" },
              title: { type: "string", description: "Job title or professional headline from the resume" },
              summary: { type: "string", description: "Professional summary/objective from the resume, if present" },
              skills: { type: "array", items: { type: "string" }, description: "Skills listed in the resume" },
              experience: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    company: { type: "string" },
                    role: { type: "string" },
                    duration: { type: "string" },
                    description: { type: "string" },
                  },
                  required: ["company", "role", "duration", "description"],
                },
                description: "Work experience entries from the resume",
              },
              education: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    institution: { type: "string" },
                    degree: { type: "string" },
                    year: { type: "string" },
                  },
                  required: ["institution", "degree", "year"],
                },
                description: "Education entries from the resume",
              },
              email: { type: "string", description: "Email address from the resume" },
              phone: { type: "string", description: "Phone number from the resume" },
              achievements: {
                type: "array",
                items: { type: "string" },
                description: "Achievements, awards, honors, or accomplishments mentioned in the resume",
              },
              workshops: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    organizer: { type: "string" },
                    date: { type: "string" },
                  },
                  required: ["name"],
                },
                description: "Workshops, certifications, courses, or training programs from the resume",
              },
            },
            required: ["name"],
          },
        },
      },
    ];
    const toolChoice = { type: "function", function: { name: "return_parsed_resume" } };

    let response: Response;

    if (OPENAI_API_KEY) {
      console.log("Using OpenAI API for parsing");
      response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages,
          tools,
          tool_choice: toolChoice,
        }),
      });

      if (!response.ok && GOOGLE_GEMINI_API_KEY) {
        const errText = await response.text();
        console.error("OpenAI failed, falling back to Gemini:", response.status, errText);
        response = await fetch("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${GOOGLE_GEMINI_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "gemini-2.5-flash",
            messages,
            tools,
            tool_choice: toolChoice,
          }),
        });
      }
    } else {
      console.log("Using Gemini API for parsing");
      response = await fetch("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${GOOGLE_GEMINI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gemini-2.5-flash",
          messages,
          tools,
          tool_choice: toolChoice,
        }),
      });
    }

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded, please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Payment required, please add credits." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI error:", response.status, t);
      throw new Error("AI parsing failed");
    }

    const aiResult = await response.json();
    const toolCall = aiResult.choices?.[0]?.message?.tool_calls?.[0];
    const parsedData = toolCall ? JSON.parse(toolCall.function.arguments) : {};

    console.log("Successfully parsed resume for:", parsedData.name || "unknown");

    return new Response(JSON.stringify(parsedData), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("parse-resume error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
