import { useState, useEffect, useRef } from "react";
import { CheckCircle } from "lucide-react";
import { useInViewAnimation } from "../hooks/useInViewAnimation";

// ─── Data ────────────────────────────────────────

const features = [
  "Reads job requirements and submission together",
  "Scores submission from 0 to 100",
  "Auto-releases payment on-chain if score passes",
];

const terminalLines = [
  { text: "> Analyzing submission...",                        color: "rgba(246,252,255,0.5)",  delay: 600  },
  { text: '> Job: "Build a REST API with /health endpoint"', color: "rgba(246,252,255,0.5)",  delay: 1200 },
  { text: "> Submission: github.com/timmyonchain/gigagent",  color: "rgba(246,252,255,0.5)",  delay: 1800 },
  { text: "> Score: 87 / 100",                               color: "#00C896",                delay: 2400 },
  { text: "> Verdict: PASSED ✓",                             color: "#00C896",                delay: 3000 },
  { text: "> Releasing payment on-chain...",                 color: "rgba(246,252,255,0.7)",  delay: 3600 },
  { text: "> TX: 0xD06B4A...4995 ✓",                        color: "#00C896",                delay: 4200 },
];

// ─── TerminalLine ─────────────────────────────────

function TerminalLine({
  text,
  color,
  delay,
  isVisible,
}: {
  text: string;
  color: string;
  delay: number;
  isVisible: boolean;
}) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!isVisible) return;
    const timer = setTimeout(() => setShow(true), delay);
    return () => clearTimeout(timer);
  }, [isVisible, delay]);

  return (
    <span
      className="transition-opacity duration-500"
      style={{ opacity: show ? 1 : 0, color }}
    >
      {text}
    </span>
  );
}

// ─── Main component ───────────────────────────────

export default function AIVerifierSection() {
  const { ref: eyebrowRef }  = useInViewAnimation("0.1s");
  const { ref: headingRef }  = useInViewAnimation("0.2s");
  const { ref: descRef }     = useInViewAnimation("0.3s");
  const { ref: featuresRef } = useInViewAnimation("0.4s");
  const { ref: terminalRef } = useInViewAnimation("0.5s");

  // Separate observer that gates terminal timer start
  const [terminalVisible, setTerminalVisible] = useState(false);
  const [showCursor, setShowCursor]           = useState(false);
  const terminalBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = terminalBoxRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTerminalVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Blinking cursor appears after last line
  useEffect(() => {
    if (!terminalVisible) return;
    const timer = setTimeout(() => setShowCursor(true), 5000);
    return () => clearTimeout(timer);
  }, [terminalVisible]);

  return (
    <section className="bg-[#051A24] px-6 py-24 overflow-hidden">
      <div className="max-w-2xl mx-auto text-center">

        {/* Eyebrow */}
        <div
          ref={eyebrowRef}
          style={{ opacity: 0 }}
          className="flex items-center justify-center gap-2 mb-6"
        >
          <span
            className="w-2 h-2 rounded-full bg-[#00C896] animate-pulse-dot shrink-0"
            aria-hidden="true"
          />
          <span className="font-mono text-xs font-medium text-[#00C896]">
            POWERED BY GROQ AI
          </span>
        </div>

        {/* Heading */}
        <div ref={headingRef} style={{ opacity: 0 }}>
          <p className="font-neue-montreal font-normal text-[36px] md:text-[48px] leading-[1.1] text-[#F6FCFF] tracking-tight">
            The AI that
          </p>
          <p className="font-mondwest font-semibold text-[36px] md:text-[48px] leading-[1.1] text-[#F6FCFF] tracking-tight">
            never sleeps.
          </p>
        </div>

        {/* Description */}
        <p
          ref={descRef}
          style={{ opacity: 0 }}
          className="mt-5 text-sm md:text-base text-[#E0EBF0]/70 leading-relaxed max-w-lg mx-auto"
        >
          When a freelancer submits work, our AI reads the job description and
          the submission — then makes a fair, instant decision. No human bias.
          No waiting days for review.
        </p>

        {/* Feature rows */}
        <div
          ref={featuresRef}
          style={{ opacity: 0 }}
          className="mt-8 flex flex-col items-center gap-3"
        >
          {features.map((feature) => (
            <div key={feature} className="flex items-center gap-3">
              <CheckCircle
                className="w-4 h-4 text-[#00C896] shrink-0"
                aria-hidden="true"
              />
              <span className="text-sm text-[#F6FCFF]">{feature}</span>
            </div>
          ))}
        </div>

        {/* Terminal box */}
        <div
          ref={terminalRef}
          style={{ opacity: 0 }}
          className="mt-12 mx-auto max-w-md text-left"
        >
          <div
            ref={terminalBoxRef}
            className="bg-black/40 rounded-2xl p-6 border border-white/[0.08]"
            style={{
              boxShadow:
                "0 0 0 0.5px rgba(255,255,255,0.05), 0 8px 32px rgba(0,0,0,0.4)",
            }}
          >
            {/* Traffic-light dots */}
            <div className="flex items-center gap-2 mb-4">
              <span className="w-3 h-3 rounded-full bg-red-400/60"    aria-hidden="true" />
              <span className="w-3 h-3 rounded-full bg-yellow-400/60" aria-hidden="true" />
              <span className="w-3 h-3 rounded-full bg-green-400/60"  aria-hidden="true" />
              <span className="font-mono text-xs text-[#F6FCFF]/30 ml-2">
                gigagent-ai
              </span>
            </div>

            {/* Lines */}
            <div className="font-mono text-xs flex flex-col gap-2">
              {terminalLines.map((line) => (
                <TerminalLine
                  key={line.delay}
                  text={line.text}
                  color={line.color}
                  delay={line.delay}
                  isVisible={terminalVisible}
                />
              ))}

              {/* Blinking cursor after last line */}
              <span
                className="font-mono text-xs text-[#00C896] animate-blink transition-opacity duration-500"
                style={{ opacity: showCursor ? 1 : 0 }}
                aria-hidden="true"
              >
                |
              </span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
