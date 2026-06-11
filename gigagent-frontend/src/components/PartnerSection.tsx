import { useState, useRef, useCallback, useEffect } from "react";
import { useInViewAnimation } from "../hooks/useInViewAnimation";

const scrollTo = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

// ─── Mouse trail dot ─────────────────────────────

interface Dot { id: number; x: number; y: number }

function TrailDot({ x, y }: { x: number; y: number }) {
  const [opacity, setOpacity] = useState(1);

  useEffect(() => {
    // One RAF to let the element paint at opacity 1, then start fade
    const frame = requestAnimationFrame(() => setOpacity(0));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <span
      className="w-3 h-3 rounded-full bg-[#00C896] absolute pointer-events-none"
      style={{
        left: x - 6,
        top:  y - 6,
        opacity,
        transition: "opacity 800ms ease-out",
      }}
      aria-hidden="true"
    />
  );
}

// ─── Main component ───────────────────────────────

export default function PartnerSection() {
  const { ref: eyebrowRef } = useInViewAnimation("0.1s");
  const { ref: headingRef } = useInViewAnimation("0.2s");
  const { ref: buttonsRef } = useInViewAnimation("0.3s");

  const [dots, setDots]   = useState<Dot[]>([]);
  const containerRef      = useRef<HTMLDivElement>(null);
  const lastSpawnRef      = useRef(0);
  const dotIdRef          = useRef(0);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const now = Date.now();
    if (now - lastSpawnRef.current < 80) return;
    lastSpawnRef.current = now;

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const id = ++dotIdRef.current;
    const x  = e.clientX - rect.left;
    const y  = e.clientY - rect.top;

    setDots((prev) => [...prev, { id, x, y }]);

    // Remove after fade completes
    setTimeout(() => {
      setDots((prev) => prev.filter((d) => d.id !== id));
    }, 900);
  }, []);

  return (
    <section className="px-6 py-20">
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        className="max-w-5xl mx-auto bg-white rounded-[40px] py-24 px-8 text-center relative overflow-hidden"
        style={{
          boxShadow:
            "0 0 0 0.5px rgba(0,0,0,0.05), 0 4px 30px rgba(0,0,0,0.08)",
        }}
      >
        {/* Trail dots */}
        {dots.map((dot) => (
          <TrailDot key={dot.id} x={dot.x} y={dot.y} />
        ))}

        {/* Eyebrow */}
        <p
          ref={eyebrowRef}
          style={{ opacity: 0 }}
          className="font-mono text-xs text-[#00C896] mb-6"
        >
          READY TO BUILD
        </p>

        {/* Heading */}
        <div ref={headingRef} style={{ opacity: 0 }}>
          <p className="font-neue-montreal font-normal text-[48px] md:text-[64px] leading-[1.05] text-[#0D212C] tracking-tight">
            Start earning
          </p>
          <p className="font-mondwest font-semibold text-[48px] md:text-[64px] leading-[1.05] text-[#0D212C] tracking-tight mb-12">
            trustlessly.
          </p>
        </div>

        {/* Buttons */}
        <div
          ref={buttonsRef}
          style={{ opacity: 0 }}
          className="flex justify-center gap-4 flex-wrap"
        >
          <button
            type="button"
            onClick={() => scrollTo("post")}
            className="bg-[#051A24] text-white rounded-full px-8 py-3.5 text-sm font-medium cursor-pointer hover:opacity-90 transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#051A24] focus-visible:ring-offset-2"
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
            className="bg-white text-[#051A24] rounded-full px-8 py-3.5 text-sm font-medium cursor-pointer hover:opacity-75 transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#051A24] focus-visible:ring-offset-2"
            style={{
              boxShadow:
                "0 0 0 0.5px rgba(0,0,0,0.05), 0 4px 30px rgba(0,0,0,0.08)",
            }}
          >
            Browse Gigs
          </button>
        </div>
      </div>
    </section>
  );
}
