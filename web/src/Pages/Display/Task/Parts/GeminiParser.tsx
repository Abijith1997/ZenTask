import DOMPurify from "dompurify";
import { GeminiHTMLViewerProps } from "@/Interface/Types";
import { useEffect, useState } from "react";
import { NeuCard } from "@shared";

export const GeminiHTMLViewer = ({ url }: GeminiHTMLViewerProps) => {
  const [htmlContent, setHtmlContent] = useState<string>("");

  useEffect(() => {
    const fetchHtml = async () => {
      if (!url) return;

      if (url.startsWith("data:text/html")) {
        const commaIdx = url.indexOf(",");
        if (commaIdx !== -1) {
          setHtmlContent(
            DOMPurify.sanitize(decodeURIComponent(url.slice(commaIdx + 1)))
          );
        }
        return;
      }

      if (url.trim().startsWith("<")) {
        setHtmlContent(DOMPurify.sanitize(url));
        return;
      }

      try {
        const res = await fetch(url);
        const html = await res.text();
        setHtmlContent(DOMPurify.sanitize(html));
      } catch (err) {
        console.error("Failed to fetch Gemini HTML:", err);
      }
    };

    fetchHtml();
  }, [url]);

  if (!htmlContent) return null;

  return (
    <NeuCard variant="inset" accentColor="#4F46E5" className="p-3.5 w-full">
      <div
        className="text-xs sm:text-sm text-[#0F172A] gemini-parser flex flex-col gap-2"
        dangerouslySetInnerHTML={{ __html: htmlContent }}
      />
    </NeuCard>
  );
};
