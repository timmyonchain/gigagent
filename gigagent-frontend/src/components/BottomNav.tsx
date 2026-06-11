import { ConnectButton } from "@rainbow-me/rainbowkit";

export default function BottomNav() {
  return (
    <nav
      aria-label="Site navigation"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
    >
      <div
        className="bg-white rounded-full px-6 py-3 flex items-center gap-4"
        style={{
          boxShadow:
            "0 1px 2px 0 rgba(5,26,36,0.1), 0 4px 4px 0 rgba(5,26,36,0.09), 0 9px 6px 0 rgba(5,26,36,0.05), 0 17px 7px 0 rgba(5,26,36,0.01), inset 0 2px 8px 0 rgba(255,255,255,0.5)",
        }}
      >
        <span className="font-mondwest text-xl font-semibold text-[#051A24] select-none">
          GA
        </span>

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
