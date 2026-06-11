import HeroSection from "./components/HeroSection";
import MarqueeStrip from "./components/MarqueeStrip";
import TrustSection from "./components/TrustSection";
import JobBoard from "./components/JobBoard";
import PostJobSection from "./components/PostJobSection";
import AIVerifierSection from "./components/AIVerifierSection";
import PartnerSection from "./components/PartnerSection";
import Footer from "./components/Footer";
import CopyrightBar from "./components/CopyrightBar";
import BottomNav from "./components/BottomNav";

function App() {
  return (
    <div className="min-h-screen bg-white pb-24">
      <div id="home"><HeroSection /></div>
      <MarqueeStrip />
      <TrustSection />
      <div id="jobs"><JobBoard /></div>
      <div id="post"><PostJobSection /></div>
      <AIVerifierSection />
      <PartnerSection />
      <Footer />
      <CopyrightBar />
      <BottomNav />
    </div>
  );
}

export default App;
