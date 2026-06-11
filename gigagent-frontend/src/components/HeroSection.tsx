import { Cpu, CheckCircle } from "lucide-react";
import { useInViewAnimation } from "../hooks/useInViewAnimation";

const scrollTo = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

// ─── Floating UI mockup ───────────────────────────

function HeroMockup() {
  return (
    <div className="relative w-[320px] h-[280px]">

      {/* Radial glow behind cards */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(circle at 60% 50%, rgba(0,200,150,0.12) 0%, rgba(0,200,150,0.04) 40%, transparent 70%)",
        }}
        aria-hidden="true"
      />

      {/* Card 3 — Payment (dark glass, floats medium) */}
      <div
        className="absolute top-[-16px] right-[-32px] w-[180px] rounded-[20px] p-4 animate-float-medium"
        style={{
          background: "rgba(5, 26, 36, 0.82)",
          backdropFilter: "blur(20px) saturate(180%)",
          WebkitBackdropFilter: "blur(20px) saturate(180%)",
          border: "1px solid rgba(255, 255, 255, 0.10)",
          boxShadow: "0 8px 32px rgba(0, 200, 150, 0.15), 0 2px 8px rgba(0,0,0,0.2)",
        }}
        aria-hidden="true"
      >
        <p className="font-mono text-[10px] text-[#F6FCFF]/50">Payment</p>
        <p className="font-mondwest text-xl font-semibold text-[#F6FCFF] mt-1">
          800 QIE
        </p>
        <div className="flex items-center gap-1.5 mt-2">
          <CheckCircle className="w-3 h-3 text-[#00C896] shrink-0" />
          <span className="font-mono text-[10px] text-[#00C896]">Released</span>
        </div>
      </div>

      {/* Card 1 — Job Card (glass, normal flow) */}
      <div
        className="relative mt-8 w-[280px] rounded-[24px] p-6"
        style={{
          background: "rgba(255, 255, 255, 0.55)",
          backdropFilter: "blur(16px) saturate(180%)",
          WebkitBackdropFilter: "blur(16px) saturate(180%)",
          border: "1px solid rgba(255, 255, 255, 0.7)",
          boxShadow: "0 8px 32px rgba(0, 200, 150, 0.08), 0 2px 8px rgba(0,0,0,0.06)",
        }}
        aria-hidden="true"
      >
        {/* Top row */}
        <div className="flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full bg-[#00C896] animate-pulse-dot shrink-0"
          />
          <span className="font-mono text-[10px] text-[#051A24]/50">LIVE JOB</span>
        </div>

        {/* Title */}
        <p className="font-mondwest text-lg font-semibold text-[#051A24] mt-2">
          Build REST API
        </p>

        {/* Description */}
        <p className="text-xs text-[#273C46] leading-relaxed mt-1">
          Node.js + Express. /health endpoint required.
        </p>

        {/* Divider */}
        <div className="w-full h-px bg-[#051A24]/[0.08] my-3" />

        {/* Bottom row */}
        <div className="flex items-center justify-between">
          <span className="bg-[#00C896]/10 text-[#00C896] font-mono text-xs rounded-full px-3 py-1">
            800 QIE
          </span>
          <span className="text-xs text-[#273C46]">2 applicants</span>
        </div>
      </div>

      {/* Card 2 — AI Verdict (glass, floats slow) */}
      <div
        className="absolute bottom-[-20px] right-[-20px] w-[200px] rounded-[20px] p-4 animate-float-slow"
        style={{
          background: "rgba(255, 255, 255, 0.45)",
          backdropFilter: "blur(20px) saturate(200%)",
          WebkitBackdropFilter: "blur(20px) saturate(200%)",
          border: "1px solid rgba(255, 255, 255, 0.75)",
          boxShadow: "0 8px 32px rgba(0, 200, 150, 0.10), 0 2px 8px rgba(0,0,0,0.05)",
        }}
        aria-hidden="true"
      >
        {/* Top row */}
        <div className="flex items-center gap-1.5">
          <Cpu className="w-3 h-3 text-[#00C896] shrink-0" />
          <span className="font-mono text-[10px] text-[#051A24]/50">AI Verdict</span>
        </div>

        {/* Score */}
        <p className="font-mondwest text-2xl font-semibold text-[#051A24] mt-1">
          87 / 100
        </p>

        {/* Status badge */}
        <span className="inline-block font-mono text-[10px] font-medium text-[#00C896] bg-[#00C896]/10 rounded-full px-2 py-0.5 mt-1">
          PASSED ✓
        </span>

        {/* Progress bar */}
        <div className="w-full h-1 bg-[#051A24]/[0.08] rounded-full mt-3">
          <div className="h-1 w-[87%] bg-[#00C896] rounded-full" />
        </div>
      </div>

    </div>
  );
}

// ─── Main component ───────────────────────────────

export default function HeroSection() {
  const { ref: eyebrowRef }   = useInViewAnimation("0.1s");
  const { ref: logoRef }      = useInViewAnimation("0.2s");
  const { ref: headlineRef }  = useInViewAnimation("0.3s");
  const { ref: descRef }      = useInViewAnimation("0.4s");
  const { ref: buttonsRef }   = useInViewAnimation("0.5s");

  return (
    <section className="max-w-[1100px] mx-auto px-6 pt-16 pb-20 flex flex-col md:flex-row items-center gap-16">

      {/* ── Left column ────────────────────────────── */}
      <div className="flex-1 max-w-[520px]">

        {/* Eyebrow — trust signal */}
        <div
          ref={eyebrowRef}
          style={{ opacity: 0 }}
          className="flex items-center gap-2 font-mono text-xs text-[#051A24]"
        >
          <span
            className="w-2 h-2 rounded-full bg-[#00C896] animate-pulse-dot shrink-0"
            aria-hidden="true"
          />
          AI-Powered Escrow · QIE Blockchain
        </div>

        {/* Logo */}
        <h1
          ref={logoRef}
          style={{ opacity: 0 }}
          className="font-mondwest text-[44px] md:text-[52px] font-semibold text-[#051A24] tracking-tight leading-none mt-4"
        >
          GigAgent
        </h1>

        {/* Headline */}
        <div
          ref={headlineRef}
          style={{ opacity: 0 }}
          className="mt-3"
        >
          <p className="font-neue-montreal text-[36px] md:text-[44px] leading-[1.1] text-[#0D212C] tracking-tight font-normal">
            Work gets done,
          </p>
          <p className="font-mondwest font-semibold text-[36px] md:text-[44px] leading-[1.1] text-[#0D212C] tracking-tight">
            trustlessly.
          </p>
        </div>

        {/* Description */}
        <p
          ref={descRef}
          style={{ opacity: 0 }}
          className="mt-5 text-sm md:text-base text-[#051A24] leading-relaxed max-w-[380px]"
        >
          GigAgent uses AI to verify freelance work and automatically release
          payment on-chain. No middlemen. No disputes. No chargebacks.
        </p>

        {/* CTAs */}
        <div
          ref={buttonsRef}
          style={{ opacity: 0 }}
          className="mt-6 flex flex-col sm:flex-row gap-3"
        >
          <button
            type="button"
            onClick={() => scrollTo("post")}
            className="bg-[#051A24] text-white rounded-full px-7 py-3 text-sm font-medium cursor-pointer hover:opacity-90 transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#051A24] focus-visible:ring-offset-2"
            style={{
              boxShadow:
                "0 1px 2px 0 rgba(5,26,36,0.1), 0 4px 4px 0 rgba(5,26,36,0.09), 0 9px 6px 0 rgba(5,26,36,0.05), inset 0 2px 8px 0 rgba(255,255,255,0.5)",
            }}
          >
            Post a Job
          </button>

          <button
            type="button"
            onClick={() => scrollTo("jobs")}
            className="bg-white text-[#051A24] rounded-full px-7 py-3 text-sm font-medium cursor-pointer hover:opacity-75 transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#051A24] focus-visible:ring-offset-2"
            style={{
              boxShadow:
                "0 0 0 0.5px rgba(0,0,0,0.05), 0 4px 30px rgba(0,0,0,0.08)",
            }}
          >
            Find Work
          </button>
        </div>
      </div>

      {/* ── Right column — floating mockup ─────────── */}
      <div className="hidden md:flex flex-1 items-center justify-center">
        <HeroMockup />
      </div>

    </section>
  );
}
