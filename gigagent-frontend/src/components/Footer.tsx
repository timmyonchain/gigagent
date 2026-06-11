const scrollTo = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

const platformLinks = [
  { label: "Post a Job",    action: () => scrollTo("post")          },
  { label: "Find Work",     action: () => scrollTo("jobs")          },
  { label: "How it Works",  action: () => scrollTo("how-it-works")  },
];

const externalLinks = [
  { label: "GitHub →",      href: "https://github.com/timmyonchain/gigagent" },
  { label: "QIE Explorer →", href: "https://testnet.qie.digital/address/0xD06B4A44127053cb053559995ad6c95229DA4995" },
  { label: "Twitter/X →",   href: "https://twitter.com/QIEBlockchain" },
];

const stats = ["Chain ID: 1983", "2% Fee", "Testnet"];

const linkClass =
  "text-sm text-[#051A24] hover:opacity-60 transition-opacity duration-200 block mb-2 cursor-pointer";

const colHeaderClass =
  "text-xs font-mono text-[#051A24]/40 mb-3 uppercase tracking-wider";

export default function Footer() {
  return (
    <footer className="px-6 py-12 max-w-[1100px] mx-auto border-t border-[#051A24]/10 pt-12">
      <div className="flex flex-col md:flex-row justify-between gap-8">

        {/* Left — brand */}
        <div>
          <p className="font-mondwest text-xl font-semibold text-[#051A24]">
            GigAgent
          </p>
          <p className="text-sm text-[#273C46] mt-1">
            AI-powered escrow on QIE blockchain
          </p>
          <div className="flex gap-3 flex-wrap mt-4">
            {stats.map((s) => (
              <span key={s} className="font-mono text-xs text-[#051A24]/50">
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* Right — link columns */}
        <div className="flex gap-12">

          {/* Platform */}
          <div>
            <p className={colHeaderClass}>Platform</p>
            {platformLinks.map(({ label, action }) => (
              <button
                key={label}
                type="button"
                onClick={action}
                className={linkClass}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Links */}
          <div>
            <p className={colHeaderClass}>Links</p>
            {externalLinks.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
