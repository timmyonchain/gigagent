import { useNavigate } from "react-router-dom";
import HeroSection from "../components/HeroSection";
import MarqueeStrip from "../components/MarqueeStrip";
import TrustSection from "../components/TrustSection";
import JobBoard from "../components/JobBoard";
import AIVerifierSection from "../components/AIVerifierSection";
import PartnerSection from "../components/PartnerSection";
import Footer from "../components/Footer";
import CopyrightBar from "../components/CopyrightBar";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="pb-24">
      <HeroSection />
      <MarqueeStrip />
      <TrustSection />
      <JobBoard maxJobs={3} />

      {/* Post / Submit CTA */}
      <section className="px-6 py-12">
        <div
          className="max-w-4xl mx-auto bg-[#051A24] rounded-[40px] py-16 px-8 text-center"
          style={{
            boxShadow:
              "0 1px 2px 0 rgba(5,26,36,0.1), 0 4px 4px 0 rgba(5,26,36,0.09)",
          }}
        >
          <p className="font-mono text-xs text-[#00C896] mb-4">GET STARTED</p>
          <p className="font-mondwest font-semibold text-[32px] md:text-[40px] leading-[1.05] text-[#F6FCFF] tracking-tight mb-8">
            Start working trustlessly.
          </p>
          <div className="flex justify-center gap-4 flex-wrap">
            <button
              type="button"
              onClick={() => navigate("/post")}
              className="bg-[#00C896] text-[#051A24] font-semibold text-sm rounded-full px-8 py-3.5 cursor-pointer hover:opacity-90 transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C896] focus-visible:ring-offset-2 focus-visible:ring-offset-[#051A24]"
              style={{
                boxShadow:
                  "0 1px 2px 0 rgba(0,200,150,0.2), 0 4px 16px 0 rgba(0,200,150,0.3)",
              }}
            >
              Post a Job
            </button>
            <button
              type="button"
              onClick={() => navigate("/submit")}
              className="text-[#F6FCFF] font-semibold text-sm rounded-full px-8 py-3.5 cursor-pointer hover:bg-white/[0.12] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#051A24]"
              style={{ border: "1px solid rgba(255,255,255,0.15)" }}
            >
              Submit Work
            </button>
          </div>
        </div>
      </section>

      <AIVerifierSection />
      <PartnerSection />
      <Footer />
      <CopyrightBar />
    </div>
  );
}
