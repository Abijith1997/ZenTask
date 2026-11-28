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
import { NeuBadge, NeuButton, NeuCard, neumorphicLight } from "@shared";

interface WelcomeProps {
  onComplete: () => void;
}

const SAMPLE_STEPS = [
  {
    step: "1. Draft core release checklist & freeze scope (25 min)",
    tag: "Quick win",
  },
  {
    step: "2. Run staging smoke test on priority user flows (40 min)",
    tag: "Core focus",
  },
  {
    step: "3. Send 3-bullet status update to stakeholders (10 min)",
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
    <div
      className="min-h-screen w-screen flex flex-col justify-between overflow-x-hidden"
      style={{
        backgroundColor: neumorphicLight.bg,
        color: neumorphicLight.textPrimary,
      }}
    >
      {/* Top Header */}
      <header className="w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <NeuCard variant="sm" className="w-11 h-11 p-2.5 flex items-center justify-center">
            <LogoSVG fillColor={neumorphicLight.primary} />
          </NeuCard>
          <div>
            <span className="text-xl font-extrabold tracking-tight text-[#0F172A]">
              ZenTask
            </span>
            <p className="text-[11px] font-medium text-[#475569]">
              Calm Focus · AI Clarity
            </p>
          </div>
        </div>

        <NeuButton variant="neu" size="sm" onPress={handleSignIn}>
          <IconLogin size={15} />
          <span>Sign In (Optional)</span>
        </NeuButton>
      </header>

      {/* Main Hero */}
      <main className="w-full max-w-6xl mx-auto px-6 py-6 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left Column */}
        <div className="lg:col-span-7 flex flex-col items-start gap-6 text-left">
          <NeuBadge
            tone="ai"
            label="✨ AI-Powered Task Analysis & Simplification"
          />

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-[#0F172A]">
            Turn overwhelming tasks into{" "}
            <span className="text-[#0F766E]">calm, simple steps.</span>
          </h1>

          <p className="text-sm sm:text-base text-[#334155] max-w-xl leading-relaxed font-normal">
            ZenTask pairs a tactile, high-contrast workspace with on-demand AI
            assistance. Capture everything on your plate, then ask AI anytime to
            analyze deadlines, prioritize focus, and break complex goals into
            manageable next actions.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1 w-full sm:w-auto">
            <NeuButton
              variant="primary"
              size="lg"
              onPress={handleGetStarted}
              className="w-full sm:w-auto"
            >
              <span>Enter Workspace</span>
              <IconArrowRight size={18} />
            </NeuButton>

            <NeuButton
              variant="neu"
              size="lg"
              onPress={handleSignIn}
              className="w-full sm:w-auto"
            >
              <span>Sign in to sync devices</span>
            </NeuButton>
          </div>

          <p className="text-xs font-medium text-[#475569]">
            No login required — tasks and notes save locally right away, with
            optional cloud sync whenever you want it.
          </p>
        </div>

        {/* Right Column: Interactive Tactile Neumorphic AI Preview */}
        <div className="lg:col-span-5 w-full">
          <NeuCard variant="raised" className="p-5 sm:p-6">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#CBD5E1]">
              <div className="flex items-center gap-2.5">
                <NeuCard
                  variant="sm"
                  className="w-8 h-8 p-1.5 flex items-center justify-center rounded-xl"
                >
                  <GeminiSVG />
                </NeuCard>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
                    Live AI Preview
                  </p>
                  <p className="text-[11px] text-[#475569]">
                    Simplify on request
                  </p>
                </div>
              </div>
              <NeuButton
                variant={simplified ? "neu" : "ai"}
                size="sm"
                active={simplified}
                onPress={() => setSimplified((prev) => !prev)}
              >
                <IconWand size={14} />
                <span>{simplified ? "Reset" : "Simplify"}</span>
              </NeuButton>
            </div>

            {/* Sample Task inside recessed well */}
            <NeuCard
              variant="sm"
              accentColor="#DC2626"
              className="p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                <NeuBadge priority="High" />
                <NeuBadge tag="work" />
              </div>

              <h3 className="font-bold text-base text-[#0F172A]">
                Prepare Q4 product launch &amp; client rollout
              </h3>

              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#B45309]">
                <IconClock size={14} />
                <span>Due today at 5:00 PM</span>
              </div>

              {simplified ? (
                <div className="pt-3 border-t border-[#CBD5E1] space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#312E81]">
                    <IconSparkles size={14} className="text-[#4F46E5]" />
                    <span>AI Action Plan (75 min total):</span>
                  </div>
                  {SAMPLE_STEPS.map((item) => (
                    <NeuCard
                      key={item.step}
                      variant="inset"
                      className="p-3 flex items-start gap-2.5 rounded-xl"
                    >
                      <span className="mt-0.5 w-5 h-5 rounded-md bg-[#0F766E] text-white flex items-center justify-center shrink-0">
                        <IconCheck size={12} />
                      </span>
                      <div className="flex-1">
                        <p className="text-xs font-semibold text-[#0F172A] leading-snug">
                          {item.step}
                        </p>
                        <span className="text-[11px] font-semibold text-[#0F766E]">
                          {item.tag}
                        </span>
                      </div>
                    </NeuCard>
                  ))}
                </div>
              ) : (
                <div className="pt-3 border-t border-[#CBD5E1] flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#475569]">
                    Need an actionable starting point?
                  </span>
                  <NeuButton
                    variant="ai"
                    size="sm"
                    onPress={() => setSimplified(true)}
                  >
                    <IconSparkles size={13} />
                    <span>Analyze &amp; Simplify</span>
                  </NeuButton>
                </div>
              )}
            </NeuCard>
          </NeuCard>
        </div>
      </main>

      {/* Feature Cards Strip */}
      <footer className="w-full max-w-6xl mx-auto px-6 pb-8 pt-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <NeuCard variant="sm" className="p-4 flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-[#E0E7FF] text-[#312E81] shrink-0">
              <IconWand size={18} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#0F172A]">
                Simplify on Request
              </h4>
              <p className="text-xs text-[#334155] mt-1 leading-relaxed">
                Tap the AI button on any task or ask the workspace bar to break
                down priorities into simple steps.
              </p>
            </div>
          </NeuCard>

          <NeuCard variant="sm" className="p-4 flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-[#CCFBF1] text-[#115E59] shrink-0">
              <IconClock size={18} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#0F172A]">
                Clear Priority &amp; Urgency
              </h4>
              <p className="text-xs text-[#334155] mt-1 leading-relaxed">
                High-contrast priority badges, due-time indicators, and Work,
                Personal, and Idea filters.
              </p>
            </div>
          </NeuCard>

          <NeuCard variant="sm" className="p-4 flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-[#FEF3C7] text-[#78350F] shrink-0">
              <IconNotes size={18} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#0F172A]">
                Web &amp; Mobile Ready
              </h4>
              <p className="text-xs text-[#334155] mt-1 leading-relaxed">
                Unified neumorphic components across web and mobile with
                optional cloud sync.
              </p>
            </div>
          </NeuCard>
        </div>
      </footer>
    </div>
  );
};
