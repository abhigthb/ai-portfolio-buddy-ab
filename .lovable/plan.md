

# Plan: Switch to Direct Google Gemini API Key

## Summary
Replace the Lovable AI gateway calls in both edge functions (`parse-resume` and `generate-portfolio`) with direct calls to Google's Generative Language API using your own API key. This eliminates the 402 payment error.

## Steps

### 1. Add your Google Gemini API key as a secret
- You'll be prompted to provide your API key from [Google AI Studio](https://aistudio.google.com/apikey)
- It will be stored securely as `GOOGLE_GEMINI_API_KEY`

### 2. Update `supabase/functions/parse-resume/index.ts`
- Change the API endpoint from `https://ai.gateway.lovable.dev/v1/chat/completions` to `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`
- Replace `LOVABLE_API_KEY` auth with `GOOGLE_GEMINI_API_KEY`
- Keep the same model (`gemini-2.5-flash`) and request format (Google's OpenAI-compatible endpoint)

### 3. Update `supabase/functions/generate-portfolio/index.ts`
- Same changes: switch endpoint and API key
- All existing prompt logic, template styles, and portfolio saving remain unchanged

### 4. Redeploy both edge functions

## Technical Detail
Google provides an OpenAI-compatible endpoint, so the request/response format stays nearly identical. The only changes are:
- **URL**: `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`
- **Auth header**: `Bearer <GOOGLE_GEMINI_API_KEY>`
- **Model**: `gemini-2.5-flash` (no `google/` prefix needed)

