const steps = [
  { number: "01", label: "Post Job" },
  { number: "02", label: "Funds Locked" },
  { number: "03", label: "Freelancer Applies" },
  { number: "04", label: "Work Submitted" },
  { number: "05", label: "AI Verifies" },
  { number: "06", label: "Payment Released" },
];

function StepItem({ number, label }: { number: string; label: string }) {
  return (
    <>
      <div className="flex items-center gap-3 px-8 shrink-0">
        <span className="font-mono text-sm font-medium text-[#00C896]">
          {number}
        </span>
        <span className="font-neue-montreal text-sm font-medium text-[#F6FCFF] tracking-wide">
          {label}
        </span>
      </div>
      <div
        className="w-1 h-1 rounded-full bg-[#F6FCFF]/20 shrink-0"
        aria-hidden="true"
      />
    </>
  );
}

export default function MarqueeStrip() {
  return (
    <div id="how-it-works" className="bg-[#051A24] py-5 mt-0 overflow-hidden" aria-hidden="true">
      <div className="flex w-fit animate-marquee">
        {/* First copy */}
        {steps.map((step) => (
          <StepItem key={`a-${step.number}`} {...step} />
        ))}
        {/* Second copy — seamless loop */}
        {steps.map((step) => (
          <StepItem key={`b-${step.number}`} {...step} />
        ))}
      </div>
    </div>
  );
}
