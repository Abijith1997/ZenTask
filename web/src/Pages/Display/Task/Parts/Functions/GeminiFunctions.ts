import DOMPurify from "dompurify";
import { toast } from "sonner";
import { handleGeminiSaveProps, invokeGeminiProps } from "@/Interface/Types";
import { updateTaskInDB } from "@/Slices/TodoSlice";
import { supabase } from "@/supabaseClient";
import { GoogleGenAI } from "@google/genai";
import { getGeminiApiKey } from "@/lib/geminiKey";

export const invokeGemini = async ({
  setGenerateNew,
  setResponse,
  setLoading,
  e,
  task,
}: invokeGeminiProps) => {
  e.preventDefault();
  e.stopPropagation();

  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    toast.info(
      "Add your Gemini API key in Settings & AI (top-right menu) to simplify tasks with AI."
    );
    return;
  }

  const ai = new GoogleGenAI({ apiKey });

  setGenerateNew(true);
  setLoading(true);
  const timeNow = new Date();
  const timeOffset = timeNow.getTimezoneOffset();
  const generalPrompt = `The current time is ${timeNow.toString()} (with timezone offset ${timeOffset} minutes from UTC).
My task is titled "${task.Title}"${
    task.description ? `, with description: "${task.description}"` : ""
  }${task.Due ? `, due at ${task.Due}` : ""}.
Break this task down and simplify it into 3-5 clear, calm, actionable steps I can follow in the time available.
Respond ONLY with clean HTML inside a <div> (do not include <html>, <head>, <style>, <script>, or <body> tags).
Speak naturally, convert times to my local timezone, and never mention UTC or GMT.`;

  try {
    const result = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [{ text: generalPrompt }],
        },
      ],
    });
    if (result.text) {
      const cleaned = result.text
        .replace(/<!DOCTYPE html>.*<body>/s, "")
        .replace(/<\/body>.*<\/html>/s, "")
        .replace(/```html/g, "")
        .replace(/```/g, "")
        .trim();
      setResponse(DOMPurify.sanitize(cleaned));
    }
  } catch (error) {
    console.error("Gemini error:", error);
    toast.error("Failed to simplify task with Gemini. Check your API key.");
  } finally {
    setLoading(false);
  }
};

export const handleGeminiSave = async ({
  response,
  dispatch,
  task,
}: handleGeminiSaveProps) => {
  if (!response) return;

  let geminiValue = `data:text/html;charset=utf-8,${encodeURIComponent(
    response
  )}`;

  const { data: sessionData } = await supabase.auth.getSession();
  if (sessionData.session) {
    const uuid = crypto.randomUUID();
    const fileName = `gemini-response-${uuid}.txt`;
    const blob = new Blob([response], { type: "text/plain" });
    const { error } = await supabase.storage
      .from("geminiresponse")
      .upload(fileName, blob);
    if (!error) {
      const { data: url } = supabase.storage
        .from("geminiresponse")
        .getPublicUrl(fileName);
      geminiValue = url.publicUrl;
    }
  }

  try {
    await dispatch(
      updateTaskInDB({
        id: task.id,
        updates: {
          Gemini_ID: geminiValue,
        },
      })
    ).unwrap();
    toast.success("AI breakdown saved to task");
  } catch (err) {
    console.error("Error saving AI breakdown:", err);
  }
};
