import { useState } from "react";
import DOMPurify from "dompurify";
import { GoogleGenAI } from "@google/genai";
import { GeminiProps } from "@/Interface/Types";
import { IconKey, IconSend, IconSparkles, IconX } from "@tabler/icons-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { getGeminiApiKey, setGeminiApiKey } from "@/lib/geminiKey";
import { NeuButton, NeuCard, NeuInput } from "@shared";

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
    <div className="whole-gemini w-full px-1 sm:px-2 flex flex-col items-center justify-center gap-3 z-0">
      <form
        onSubmit={handleGemini}
        className="gemini-form w-full flex justify-center items-center gap-3"
      >
        <div className="flex-1">
          <NeuInput
            value={question}
            onChangeText={setQuestion}
            placeholder="Ask AI to analyze or simplify your tasks (e.g. 'Break down my top priority')..."
          />
        </div>
        <NeuButton
          type="submit"
          variant="ai"
          size="md"
          disabled={loading}
          className="shrink-0"
        >
          {!isMobile ? (
            <>
              <IconSparkles size={16} />
              <span>{loading ? "Analyzing..." : "Simplify with AI"}</span>
            </>
          ) : (
            <IconSend size={16} />
          )}
        </NeuButton>
      </form>

      {/* Tactile Neumorphic Quick-Prompt Pills */}
      <div className="flex flex-wrap items-center justify-start w-full gap-2">
        {QUICK_PROMPTS.map((prompt) => (
          <NeuButton
            key={prompt}
            variant="neu"
            size="sm"
            onPress={() => {
              setQuestion(prompt);
              generateGeminiResponse(prompt);
            }}
          >
            <span className="text-[#4F46E5]">✨</span>
            <span>{prompt}</span>
          </NeuButton>
        ))}
      </div>

      {/* Inline Gemini key prompt if not configured yet */}
      {needsKey && (
        <NeuCard variant="inset" className="w-full p-3.5">
          <form
            onSubmit={handleSaveKeyAndRun}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
          >
            <div className="flex items-center gap-1.5 text-xs text-[#0F172A] font-bold shrink-0">
              <IconKey size={15} className="text-[#4F46E5]" />
              <span>Enter Gemini API key to enable AI analysis:</span>
            </div>
            <div className="flex-1">
              <NeuInput
                secureTextEntry
                placeholder="AIza..."
                value={keyInput}
                onChangeText={setKeyInput}
              />
            </div>
            <div className="flex items-center gap-2">
              <NeuButton type="submit" variant="ai" size="sm">
                Save &amp; Analyze
              </NeuButton>
              <NeuButton
                variant="neu"
                size="sm"
                onPress={() => setNeedsKey(false)}
              >
                <IconX size={14} />
              </NeuButton>
            </div>
          </form>
        </NeuCard>
      )}

      {loading ? (
        <div className="gemini-loading w-full h-24 rounded-2xl" />
      ) : response ? (
        <NeuCard
          variant="inset"
          accentColor="#4F46E5"
          className="w-full p-4 flex items-start justify-between gap-3"
        >
          <div
            className="gemini-parser text-xs sm:text-sm text-[#0F172A] leading-relaxed flex-1 space-y-1.5"
            dangerouslySetInnerHTML={{ __html: response }}
          />
          <NeuButton
            variant="neu"
            size="sm"
            onPress={() => setResponse(undefined)}
          >
            <IconX size={14} />
          </NeuButton>
        </NeuCard>
      ) : null}
    </div>
  );
};
