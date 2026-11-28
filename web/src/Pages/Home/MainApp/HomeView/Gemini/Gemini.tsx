import { useState } from "react";
import DOMPurify from "dompurify";
import { GoogleGenAI } from "@google/genai";
import { GeminiProps } from "@/Interface/Types";
import { IconKey, IconSend, IconSparkles, IconX } from "@tabler/icons-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { getGeminiApiKey, setGeminiApiKey } from "@/lib/geminiKey";
import { SwissButton, SwissCard, SwissInput } from "@shared";

const QUICK_PROMPTS = [
  "Simplify my tasks into quick next steps",
  "Help me prioritize what to tackle first",
  "Group my tasks into a calm schedule",
];

export const Gemini = ({ homeTasks }: GeminiProps) => {
  const [question, setQuestion] = useState<string>("");
  const [response, setResponse] = useState<string | undefined>();
  const [loading, setLoading] = useState<boolean>(false);
  const [needsKey, setNeedsKey] = useState<boolean>(false);
  const [keyInput, setKeyInput] = useState<string>("");
  const isMobile = useIsMobile();

  const generateGeminiResponse = async (overridePrompt?: string) => {
    const apiKey = getGeminiApiKey();
    if (!apiKey) {
      setNeedsKey(true);
      return;
    }

    setNeedsKey(false);
    setLoading(true);

    const ai = new GoogleGenAI({ apiKey });
    const timeNow = new Date();
    const timeOffset = timeNow.getTimezoneOffset();

    const activeQuery = (overridePrompt ?? question).trim();
    const filteredTasks = homeTasks.filter((task) => !task.completed);

    let taskPrompt = "";
    if (filteredTasks.length === 0) {
      taskPrompt =
        'I currently have no active tasks. Give me a short, calm tip on capturing and breaking down my next goal in "ZenTask". ';
    } else {
      taskPrompt = filteredTasks
        .map((task, idx) => {
          const dueText = task.Due
            ? ` due at ${new Date(task.Due).toLocaleString()}`
            : "";
          const priorityText =
            task.Priority && task.Priority !== "None"
              ? ` [${task.Priority} priority]`
              : "";
          const descText = task.description ? ` (${task.description})` : "";
          return `Task ${idx + 1}: "${task.Title}"${priorityText}${descText}${dueText}.`;
        })
        .join(" ");
    }

    const generalPrompt = `
Current local time: ${timeNow.toString()} (offset ${timeOffset} min).
Analyze my tasks and simplify them into clear, actionable steps based on this request: "${
      activeQuery || "Analyze my tasks and suggest the simplest way to start."
    }".
Respond ONLY with clean HTML inside a single <div> (omit <html>, <head>, <style>, <script>, and <body> tags).
Use concise bullet points or numbered steps, speak calmly and naturally, use my local time phrasing (never say UTC/GMT), and keep it easy to scan.`;

    try {
      const result = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          {
            role: "user",
            parts: [{ text: `${taskPrompt}\n${generalPrompt}` }],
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
      setResponse(
        "<div>Unable to reach Gemini right now. Please verify your Gemini API key in Settings &amp; AI Key.</div>"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGemini = async (e: React.FormEvent) => {
    e.preventDefault();
    await generateGeminiResponse();
  };

  const handleSaveKeyAndRun = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyInput.trim()) return;
    setGeminiApiKey(keyInput.trim());
    setKeyInput("");
    setNeedsKey(false);
    await generateGeminiResponse();
  };

  return (
    <div className="whole-gemini band w-full p-5 sm:p-6 flex flex-col items-start justify-center gap-4">
      <div className="eyebrow !text-xs flex items-center gap-2">
        <IconSparkles size={14} className="text-[#000000]" aria-hidden="true" />
        <span>AI Task Analysis &amp; Simplification</span>
      </div>

      <form
        onSubmit={handleGemini}
        className="gemini-form w-full flex justify-center items-center gap-3"
      >
        <div className="flex-1">
          <SwissInput
            value={question}
            onChangeText={setQuestion}
            ariaLabel="Ask AI to analyze or simplify your tasks"
            placeholder="Ask AI to analyze or simplify your tasks (e.g. 'Break down my top priority')..."
          />
        </div>
        <SwissButton
          type="submit"
          variant="primary"
          size="md"
          disabled={loading}
          ariaLabel="Simplify tasks with AI"
          className="shrink-0 h-10"
        >
          {!isMobile ? (
            <>
              <IconSparkles size={15} />
              <span>{loading ? "Analyzing..." : "Simplify"}</span>
            </>
          ) : (
            <IconSend size={15} />
          )}
        </SwissButton>
      </form>

      {/* Swiss Outline Quick-Prompt Controls */}
      <div className="flex flex-wrap items-center justify-start w-full gap-2">
        {QUICK_PROMPTS.map((prompt) => (
          <SwissButton
            key={prompt}
            variant="outline"
            size="sm"
            onPress={() => {
              setQuestion(prompt);
              generateGeminiResponse(prompt);
            }}
          >
            <span>{prompt}</span>
          </SwissButton>
        ))}
      </div>

      {/* Inline Gemini key prompt if not configured yet */}
      {needsKey && (
        <SwissCard
          variant="overlay"
          backgroundColor="#FFFFFF"
          className="w-full p-4"
        >
          <form
            onSubmit={handleSaveKeyAndRun}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          >
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.08em] text-[#000000] shrink-0">
              <IconKey size={14} aria-hidden="true" />
              <span>Gemini API Key:</span>
            </div>
            <div className="flex-1">
              <SwissInput
                secureTextEntry
                ariaLabel="Gemini API Key"
                placeholder="AIza..."
                value={keyInput}
                onChangeText={setKeyInput}
              />
            </div>
            <div className="flex items-center gap-2">
              <SwissButton type="submit" variant="primary" size="sm">
                Save &amp; Analyze
              </SwissButton>
              <SwissButton
                variant="outline"
                size="sm"
                ariaLabel="Close API key prompt"
                onPress={() => setNeedsKey(false)}
              >
                <IconX size={14} />
              </SwissButton>
            </div>
          </form>
        </SwissCard>
      )}

      {loading ? (
        <div
          role="status"
          className="gemini-loading w-full py-4 px-4 text-xs uppercase tracking-[0.1em] text-[#4B5563]"
        >
          Analyzing tasks...
        </div>
      ) : response ? (
        <SwissCard
          variant="rule"
          backgroundColor="#FFFFFF"
          className="w-full p-5 flex items-start justify-between gap-4"
        >
          <div
            className="gemini-parser text-sm text-[#000000] leading-relaxed flex-1 space-y-1.5"
            dangerouslySetInnerHTML={{ __html: response }}
          />
          <SwissButton
            variant="outline"
            size="sm"
            ariaLabel="Dismiss AI response"
            onPress={() => setResponse(undefined)}
          >
            <IconX size={14} />
          </SwissButton>
        </SwissCard>
      ) : null}
    </div>
  );
};
