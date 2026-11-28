import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  IconArrowRight,
  IconCheck,
  IconClock,
  IconLogin,
  IconNotes,
  IconSparkles,
  IconWand,
} from "@tabler/icons-react";
import { LogoSVG, GeminiSVG } from "@/SVG/SVGs";
import { SwissBadge, SwissButton, SwissCard } from "@shared";

interface WelcomeProps {
  onComplete: () => void;
}

const SAMPLE_STEPS = [
  {
    step: "01 — Draft core release checklist & freeze scope (25 min)",
    tag: "Quick win",
  },
  {
    step: "02 — Run staging smoke test on priority user flows (40 min)",
    tag: "Core focus",
  },
  {
    step: "03 — Send 3-bullet status update to stakeholders (10 min)",
    tag: "Wrap up",
  },
];

export const Welcome = ({ onComplete }: WelcomeProps) => {
  const navigate = useNavigate();
  const [simplified, setSimplified] = useState(true);

  const handleGetStarted = () => {
    onComplete();
    navigate("/");
  };

  const handleSignIn = () => {
    onComplete();
    navigate("/login");
  };

  return (
    <div className="min-h-screen w-screen flex flex-col justify-between bg-[#FFFFFF] text-[#000000] overflow-x-hidden">
      {/* Top Header */}
      <header className="w-full border-b border-[#E5E7EB]">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 flex items-center justify-center" aria-hidden="true">
              <LogoSVG fillColor="#000000" />
            </div>
            <div>
              <span className="text-lg font-medium tracking-tight text-[#000000]">
                ZenTask
              </span>
              <span className="hidden sm:inline-block ml-3 text-xs uppercase tracking-[0.1em] text-[#4B5563]">
                Task Analysis &amp; Clarity
              </span>
            </div>
          </div>

          <SwissButton
            variant="outline"
            size="sm"
            onPress={handleSignIn}
            ariaLabel="Sign in (optional)"
          >
            <IconLogin size={14} />
            <span>Sign In (Optional)</span>
          </SwissButton>
        </div>
      </header>

      {/* Main Swiss 12-Column Grid Hero */}
      <main className="w-full flex-1 flex items-center">
        <section className="max-w-6xl w-full mx-auto px-6 sm:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column (7 cols) */}
          <div className="lg:col-span-7 flex flex-col items-start gap-6">
            <p className="eyebrow flex items-center gap-2">
              <IconSparkles size={14} className="text-[#000000]" aria-hidden="true" />
              <span>AI-Powered Task Analysis &amp; Simplification</span>
            </p>

            <h1 className="text-4xl sm:text-6xl font-light tracking-[-0.01em] leading-[1.08] text-[#000000]">
              Turn overwhelming tasks into calm, simple steps.
            </h1>

            <p className="text-base text-[#4B5563] max-w-xl leading-relaxed">
              ZenTask pairs an objective, distraction-free workspace with
              on-demand AI analysis. Capture everything on your plate, then ask
              AI anytime to prioritize deadlines, untangle complexity, and break
              goals into clear next actions.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2 w-full sm:w-auto">
              <SwissButton
                variant="primary"
                size="lg"
                onPress={handleGetStarted}
                className="w-full sm:w-auto"
              >
                <span>Enter Workspace</span>
                <IconArrowRight size={16} />
              </SwissButton>

              <SwissButton
                variant="outline"
                size="lg"
                onPress={handleSignIn}
                className="w-full sm:w-auto"
              >
                <span>Sign In to Sync</span>
              </SwissButton>
            </div>

            <p className="text-xs text-[#4B5563]">
              No login required — tasks and notes save locally until you choose
              to connect an account.
            </p>
          </div>

          {/* Right Column (5 cols): Interactive AI Preview on Swiss Paper Band */}
          <div className="lg:col-span-5 w-full">
            <SwissCard variant="band" className="p-6 sm:p-7">
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E5E7EB]">
                <div className="flex items-center gap-2.5">
                  <div className="w-5 h-5 flex items-center justify-center" aria-hidden="true">
                    <GeminiSVG />
                  </div>
                  <span className="eyebrow !text-xs">
                    Live Preview — Simplify on Request
                  </span>
                </div>
                <SwissButton
                  variant="outline"
                  size="sm"
                  active={!simplified}
                  onPress={() => setSimplified((prev) => !prev)}
                  ariaLabel={simplified ? "Reset preview" : "Simplify sample task"}
                >
                  <IconWand size={13} />
                  <span>{simplified ? "Reset" : "Simplify"}</span>
                </SwissButton>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <SwissBadge priority="High" />
                  <SwissBadge tag="work" />
                </div>

                <h2 className="text-xl font-normal text-[#000000]">
                  Prepare Q4 product launch &amp; client rollout
                </h2>

                <div className="flex items-center gap-1.5 text-xs uppercase tracking-[0.08em] text-[#4B5563]">
                  <IconClock size={14} aria-hidden="true" />
                  <span>Due today — 17:00</span>
                </div>

                {simplified ? (
                  <div className="pt-4 border-t border-[#E5E7EB] space-y-3">
                    <p className="eyebrow !text-xs !text-[#000000]">
                      AI Action Plan · 75 Minutes Total
                    </p>
                    {SAMPLE_STEPS.map((item) => (
                      <div
                        key={item.step}
                        className="bg-[#FFFFFF] border-t border-[#000000] p-3.5 flex items-start gap-3"
                      >
                        <span
                          className="mt-0.5 w-4 h-4 bg-[#000000] text-[#FFFFFF] flex items-center justify-center shrink-0"
                          aria-hidden="true"
                        >
                          <IconCheck size={11} />
                        </span>
                        <div className="flex-1">
                          <p className="text-xs text-[#000000] font-normal leading-snug">
                            {item.step}
                          </p>
                          <span className="text-[11px] uppercase tracking-[0.08em] text-[#4B5563]">
                            {item.tag}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="pt-4 border-t border-[#E5E7EB] flex items-center justify-between gap-2">
                    <span className="text-xs text-[#4B5563]">
                      Need an objective starting point?
                    </span>
                    <SwissButton
                      variant="primary"
                      size="sm"
                      onPress={() => setSimplified(true)}
                    >
                      <IconSparkles size={13} />
                      <span>Analyze &amp; Simplify</span>
                    </SwissButton>
                  </div>
                )}
              </div>
            </SwissCard>
          </div>
        </section>
      </main>

      {/* Bottom Swiss Paper Band Feature Strip */}
      <section className="band w-full border-t border-[#E5E7EB]">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 py-10 grid grid-cols-1 sm:grid-cols-3 gap-8">
          <div className="card">
            <div className="flex items-center gap-2 mb-2 text-[#000000]">
              <IconWand size={16} aria-hidden="true" />
              <h3 className="text-xs uppercase tracking-[0.1em] font-medium text-[#000000]">
                01 / Simplify on Request
              </h3>
            </div>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              Select the AI action on any task or query the workspace bar to
              break priorities into concise steps.
            </p>
          </div>

          <div className="card">
            <div className="flex items-center gap-2 mb-2 text-[#000000]">
              <IconClock size={16} aria-hidden="true" />
              <h3 className="text-xs uppercase tracking-[0.1em] font-medium text-[#000000]">
                02 / Objective Priority
              </h3>
            </div>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              Clear typographic hierarchy, due-time indicators, and structured
              Work, Personal, and Idea filters.
            </p>
          </div>

          <div className="card">
            <div className="flex items-center gap-2 mb-2 text-[#000000]">
              <IconNotes size={16} aria-hidden="true" />
              <h3 className="text-xs uppercase tracking-[0.1em] font-medium text-[#000000]">
                03 / Structured Notes
              </h3>
            </div>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              Capture reference notes, pin essentials, and share components
              across web and mobile.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
