# Cinematic Precision — Video Production OS design master prompt

Act as a senior creative director, product designer, frontend engineer and motion designer. Build a premium, original Next.js experience for Cut Ledger (working brand). Read `video_production_product_specification.md` for business logic. This document defines visual language and frontend quality, not a different product. Inspect existing code before changes. Implement, test and refine rather than stopping at a moodboard.

## 1. Creative direction

Cinematic creative technology meets Swiss editorial typography and a professional post-production workstation. Think precision, timecode, film frames, waveform, shot sequence and quiet confidence. Unlike the previous construction site, avoid forest green, limestone, architectural photography and earthy textures. Use cool graphite, neutral whites and electric indigo. Avoid generic AI gradients, neon overload, glass cards, giant pill buttons, excessive rounding, random bento grids and decorative dashboards that do not tell a story. The product should look like an independent creative software studio built it.

## 2. Dual-theme design tokens

Centralize semantic CSS variables, map to Tailwind tokens, use no hardcoded component colors. Suggested palette:

| Token | Light | Dark |
|---|---|---|
| background | #F6F7F9 | #101115 |
| surface | #FFFFFF | #1A1C23 |
| elevated | #ECEEF3 | #22242C |
| foreground | #17181C | #F4F5F8 |
| muted text | #60636F | #A1A1AA |
| border | #DDE0E7 | #30323C |
| primary button | #5046D8 | #7774F5 |
| primary foreground | #FFFFFF | #101115 |
| accent text | #5046D8 | #A5A3FF |

Verify actual contrast, including text on buttons and semantic states. Use green only for confirmed approval, amber for review needed, red for blocking errors, neutral for evidence recorded. Always pair status color with text/icon. Dark media viewer can remain dark in light theme where intentional. Theme toggle supports light/dark/system, defaults to system, persists preference, avoids hydration mismatch and flash (e.g. next-themes or equivalent). Theme applies to public pages, workspace, forms, menus, dialogs, charts, skeletons, focus rings and player chrome. Respect browser color-scheme. Test both independently; do not invert images.

## 3. Grid and noise system

Use a small square grid, 20–24px cells, 1px lines, approximately 3–5% opacity in light and 4–7% in dark. Add faint static monochromatic grain, 1–2% opacity, as a tiny local SVG or raster texture. Mask grid toward edges or behind focal visuals. Restrict effects to hero, showcase and closing CTA; keep reading surfaces and workspace tables clean. Decorative layers are aria-hidden, pointer-events none, no layout shift. Avoid animated noise, expensive full-screen filters and external texture requests.

Example starting CSS (adapt tokens):

```css
.technical-grid {
  background-image: linear-gradient(var(--grid-line) 1px, transparent 1px),
    linear-gradient(90deg, var(--grid-line) 1px, transparent 1px);
  background-size: 24px 24px;
  mask-image: radial-gradient(ellipse at center, black 25%, transparent 78%);
}
```

Implement configurable `TechnicalGrid`, `FilmGrain`, `FrameCorners`, `SectionRule`; do not put all effects on every section. Small registration marks, frame numbers and timecode labels can reinforce visual identity when meaningful.

## 4. Typography and layout

Use Geist or comparable modern grotesk for display and body, Geist Mono for timecodes, technical labels and version IDs. Use next/font or local fonts with fallbacks. Hero clamp roughly 40–80px, line-height 0.98–1.08, controlled measure; section headings 32–48px desktop; body 16–18px; metadata 11–13px. Workspace text 13–15px with tabular numerals. No excessive uppercase or letter spacing. Use 12-column desktop grid, max width 1320px, 64–80px gutters large desktop, 20–24px mobile. Section rhythm 88–128px desktop, 48–72px mobile. Use 6–10px radius, hairline borders, subtle elevation only where needed. Mix editorial asymmetry with aligned baselines. Avoid every section being centered or card-based.

## 5. Public page composition

Header: compact wordmark, Workflow, Sample project, About, Contact, theme switch, Start a project; sign-in only if operational. Sticky with restrained surface change, keyboard-accessible mobile menu, active route and clear focus. No fake dropdowns.

Hero: left headline “From approved script to finished documentary.” with AI-powered supporting line and two CTAs; right large cinematic frame inside an authentic product preview, narration excerpt, timecode, waveform and shot decision. Use fictional railway episode consistently. Small grid/noise behind composition. On mobile show promise and actions first, then preview. Do not use a generic laptop mockup or fake terminal. Preview should demonstrate actual relationship between narration and visual.

Below hero: a horizontal three-stage workflow (Plan the edit / Track the footage / Approve the cut), then editorial problem section, interactive before/after shot correction at 00:07, AI capability section with clear human review, managed pilot deliverables, sample project CTA, FAQ and closing CTA. Use alternating full-width film frames and structured content, not repetitive feature cards. No fake logo cloud, testimonials, pricing or vanity metrics.

Sample page: cinematic opening frame or labelled storyboard, synced guide rows, source evidence panel, timestamped note, version comparison. Distinguish pending replacement from resolved revised cut. Provide meaningful interaction with keyboard and touch. If media is unavailable use storyboard, not fake playback. Public sample must be labelled fictional and use original/cleared media. Never use random unrelated stock images. Keep asset credits and usage records.

About: editorial hero, mission and problem, workflow philosophy, principles and audience, restrained documentary imagery, final CTA. Contact: split layout with clear enquiry form and explanation of next steps, no dummy email or contact details. Intake: short progressive form, clear required fields, real errors, persistent answers and reference confirmation. Legal: narrow readable text column, table of contents where useful, actual policy dates only. Footer: brand, workflow, sample, about, contact, privacy, terms; no empty links or invented social accounts.

## 6. Workspace design

Desktop: compact left sidebar (projects, overview, brief, VO, guide, assets, review, delivery), top project breadcrumb/version/status, central working area and optional inspector. Prioritize blocked task and next action. Use resizable panels only if accessible and useful. Visual guide: waveform/time ruler above dense but readable table, selected row highlighted, right preview/asset evidence inspector. Stable timecode columns, thumbnails, narration excerpts, source state and fallback. Keep row selection synchronized with actual player. Cut review: 16:9 player, version selector, markers, timestamped threads, assign/resolve controls and explicit approval. Delivery: master versus proxy clearly distinguished, actual specs and private downloads. Asset ledger: evidence recorded neutral, permission confirmed separate. Show version history and stale dependency warnings without hiding old versions.

Mobile: collapse sidebar into accessible navigation, stack player, current shot, feedback; use cards for guide rows rather than forcing wide horizontal scroll. Allow playback, timestamped note and approval on phone. Tables on desktop may scroll within region with sticky headers. Use real empty states with next action, skeletons that match layout, retryable errors, upload progress and job state. No decorative fake data in authenticated production projects.

## 7. Signature interactions and motion

One memorable interaction: select a sample guide row and seek preview (or select storyboard frame); show narration, matching shot, evidence and note. At 00:07 compare wide station frame with entrance replacement, show the review decision on correct version. Keep interaction truthful and labelled illustrative. Optional waveform scrubber uses actual media timing, not random bars pretending to be audio.

Use Motion for React only where needed; CSS for hover/focus. Hero reveal 350–600ms, stagger 50–80ms, translate 8–16px. Section reveals once, subtle frame crop reveal, timeline selection transitions 150–220ms. Buttons use restrained arrow movement and background transition. Avoid scroll hijacking, autoplay audio, looping distraction, cursor trails and heavy parallax. Reduced motion disables nonessential movement; content visible without JS animation. No layout jumps during theme switch or media load.

## 8. Frontend engineering and reusable architecture

Use Next.js App Router, TypeScript, Tailwind CSS, semantic HTML, Lucide icons, next/font, Motion where appropriate. Server components by default; client islands for theme, player, forms, menus and interactive preview. Use existing compatible UI primitives; do not add redundant libraries. Suggested structure:

```text
app/(marketing)/
app/(workspace)/
components/ui/
components/navigation/
components/marketing/
components/production/
components/media/
components/effects/
config/brand.ts
config/navigation.ts
config/content.ts
styles/tokens.css
lib/
```

Reusable primitives: Container, SectionHeading, Button, TextLink, StatusLabel, ThemeToggle, FormField, Dialog, Tabs, DataTable, EmptyState, ErrorState, UploadProgress. Domain components: DocumentaryFrame, Timecode, Waveform, ShotRow, AssetInspector, VersionSelector, ReviewThread, DeliveryFile, ProjectMilestone. Effects: TechnicalGrid, FilmGrain, Reveal, Stagger. Keep content, brand, theme and feature visibility configurable. Separate fictional sample data from real API data. No hardcoded production customer records. Use typed props and consistent spacing tokens. All controls must work or be omitted from public UI.

## 9. Media, performance and accessibility

Use optimized local or licensed images with correct aspect ratios and descriptive alt text. Reserve dimensions, responsive srcsets, lazy load below fold; prioritize hero image only. Video poster, preload metadata, user-initiated playback, captions/transcript where available. Do not bundle large masters into frontend or autoplay high-resolution video. Use private signed media URLs in workspace. Keep JS lean, defer heavy player/waveform components, avoid costly filters. Aim for LCP <=2.5s, CLS <=0.1, INP <=200ms under representative conditions; measure rather than claim. WCAG 2.2 AA target: contrast, keyboard, focus, skip link, labels, live regions, accessible dialogs, touch targets ~44px, no color-only statuses. Test 320, 375, 768, 1024, 1440 and 1920px, both themes and reduced motion.

## 10. Finished-site quality gate

No lorem ipsum, placeholder brand copy, fake customers, fabricated claims, dummy links, empty sections, coming soon, unfinished badges or fake success. Use real product copy from specification. Fictional sample explicitly labelled; genuine empty/error states are not placeholders. Hide unimplemented capabilities rather than pretending. Legal/contact details must reflect approved facts; keep unresolved setup in private checklist. Configure metadata, favicon, OG imagery, sitemap and canonical URLs; private pages noindex and authenticated. Do not publish invented pricing or guarantees.

Inspect rendered pages at desktop/mobile in both themes; check hierarchy, spacing, line breaks, media relevance, contrast, grid subtlety, navigation, forms, sample interactions, keyboard and loading/error states. Run lint, typecheck, tests and production build. Fix issues before declaring complete. Provide concise implementation summary, screenshots if available, actual test outcomes and unresolved launch dependencies. Do not claim checks you did not run.
