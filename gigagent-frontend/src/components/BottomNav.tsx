import { useNavigate } from "react-router-dom";
import { ConnectButton } from "@rainbow-me/rainbowkit";

export default function BottomNav() {
  const navigate = useNavigate();

  return (
    <nav
      aria-label="Site navigation"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
    >
      <div
        className="bg-white rounded-full px-5 py-3 flex items-center gap-3"
        style={{
          boxShadow:
            "0 1px 2px 0 rgba(5,26,36,0.1), 0 4px 4px 0 rgba(5,26,36,0.09), 0 9px 6px 0 rgba(5,26,36,0.05), 0 17px 7px 0 rgba(5,26,36,0.01), inset 0 2px 8px 0 rgba(255,255,255,0.5)",
        }}
      >
        <button
          type="button"
          onClick={() => navigate("/")}
          className="font-mondwest text-xl font-semibold text-[#051A24] cursor-pointer select-none hover:opacity-70 transition-opacity duration-200 focus-visible:outline-none"
          aria-label="Go to home"
        >
          GA
        </button>

        <div className="w-px h-4 bg-[#051A24]/20" aria-hidden="true" />

        <button
          type="button"
          onClick={() => navigate("/jobs")}
          className="text-sm font-medium text-[#051A24] cursor-pointer hover:opacity-60 transition-opacity duration-200 focus-visible:outline-none"
        >
          Jobs
        </button>

        <div className="w-px h-4 bg-[#051A24]/20" aria-hidden="true" />

        <button
          type="button"
          onClick={() => navigate("/post")}
          className="text-sm font-medium text-[#051A24] cursor-pointer hover:opacity-60 transition-opacity duration-200 focus-visible:outline-none"
        >
          Post
        </button>

        <div className="w-px h-4 bg-[#051A24]/20" aria-hidden="true" />

        <ConnectButton
          chainStatus="none"
          showBalance={false}
          accountStatus="avatar"
        />
      </div>
    </nav>
  );
}
