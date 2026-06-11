import { Quote } from "lucide-react";
import { useInViewAnimation } from "../hooks/useInViewAnimation";

const stats = [
  "2% Platform Fee",
  "$0 Chargebacks",
  "AI-Verified ✓",
];

export default function TrustSection() {
  const { ref: quoteRef }   = useInViewAnimation("0.1s");
  const { ref: headingRef } = useInViewAnimation("0.2s");
  const { ref: subtextRef } = useInViewAnimation("0.3s");
  const { ref: statsRef }   = useInViewAnimation("0.4s");

  return (
    <section className="max-w-2xl mx-auto px-6 py-20 text-center">

      {/* Quote icon */}
      <div
        ref={quoteRef}
        style={{ opacity: 0 }}
        className="flex justify-center mb-6"
      >
        <Quote className="w-6 h-6 text-[#051A24]" aria-hidden="true" />
      </div>

      {/* Heading */}
      <div
        ref={headingRef}
        style={{ opacity: 0 }}
      >
        <p className="font-neue-montreal font-normal text-[32px] md:text-[40px] lg:text-[44px] leading-[1.1] text-[#0D212C] tracking-tight">
          Freelancers get paid.
        </p>
        <p className="font-mondwest font-semibold text-[32px] md:text-[40px] lg:text-[44px] leading-[1.1] text-[#0D212C] tracking-tight">
          Clients get results.
        </p>
      </div>

      {/* Subtext */}
      <p
        ref={subtextRef}
        style={{ opacity: 0 }}
        className="mt-5 text-sm md:text-base text-[#273C46] leading-relaxed max-w-lg mx-auto"
      >
        Every job is backed by a smart contract. Every payment is verified by AI
        before release. Built on QIE blockchain.
      </p>

      {/* Stat pills */}
      <div
        ref={statsRef}
        style={{ opacity: 0 }}
        className="mt-8 flex flex-wrap justify-center gap-3"
      >
        {stats.map((stat) => (
          <span
            key={stat}
            className="rounded-full px-5 py-2 text-sm font-mono border border-[#051A24]/10 bg-[#051A24]/[0.03] text-[#051A24]"
          >
            {stat}
          </span>
        ))}
      </div>
    </section>
  );
}
