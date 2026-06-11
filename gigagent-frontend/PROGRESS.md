# GigAgent Frontend — Progress

## Components Built

| Component | File Path |
|-----------|-----------|
| BottomNav | `src/components/BottomNav.tsx` |
| HeroSection | `src/components/HeroSection.tsx` |
| MarqueeStrip | `src/components/MarqueeStrip.tsx` |
| TrustSection | `src/components/TrustSection.tsx` |
| JobBoard | `src/components/JobBoard.tsx` |
| PostJobSection | `src/components/PostJobSection.tsx` |
| AIVerifierSection | `src/components/AIVerifierSection.tsx` |

## Hooks

| Hook | File Path |
|------|-----------|
| useInViewAnimation | `src/hooks/useInViewAnimation.ts` |

## Current App.tsx Component Order

```
<HeroSection />
<MarqueeStrip />
<TrustSection />
<JobBoard />
<PostJobSection />
<AIVerifierSection />
<BottomNav />   {/* fixed, bottom-6 */}
```

## Contract & Backend

| Key | Value |
|-----|-------|
| QIE Contract Address | `0xD06B4A44127053cb053559995ad6c95229DA4995` |
| QIE Testnet Chain ID | `1983` |
| QIE Testnet RPC | `https://rpc1testnet.qie.digital/` |
| Backend URL | `http://localhost:3001` |
| Backend verify endpoint | `POST http://localhost:3001/verify` |
| Backend health endpoint | `GET http://localhost:3001/health` |

## Remaining Work

- [ ] `PartnerSection` — partner/ecosystem logos strip
- [ ] `Footer` — links, description, social
- [ ] `CopyrightBar` — bottom copyright line
- [ ] Wagmi setup — configure QIE Testnet chain, RainbowKit provider, QueryClient in `main.tsx`
- [ ] Contract hooks — `usePostJob`, `useApplyForJob`, `useSubmitWork`, `useGetJob` wired to the deployed contract
- [ ] Wire `PostJobSection` form → `usePostJob` hook
- [ ] Wire `JobBoard` Apply buttons → `useApplyForJob` hook
- [ ] Wire `PostJobSection` Submit Work form → backend `POST /verify`
- [ ] Connect Wallet button in `BottomNav` — RainbowKit `ConnectButton`
