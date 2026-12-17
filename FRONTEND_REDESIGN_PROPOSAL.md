# BIS Mitra Frontend Redesign Proposal

## Overview
Complete visual and UX redesign to achieve a **homely, warm, unmistakably Indian** aesthetic — like a trusted neighbourhood shop or government notice board with a human touch. No resemblance to manakmitra.me or any AI/SaaS template.

---

## 1. Design Tokens

### Color Palette (Light Theme Default)
```css
:root {
  /* Core Palette */
  --color-turmeric: #E8A317;       /* Primary brand - warm gold */
  --color-indigo: #2B3A67;         /* Deep trust - headings, footer */
  --color-terracotta: #B5523B;     /* Earth warmth - accents, CTAs */
  --color-leaf: #4F6F3A;           /* Growth/safety - success, labs */
  --color-kumkum: #C0392B;         /* Small accents only - alerts, mandatory */
  --color-paper: #FBF4E4;          /* Main background - warm off-white */
  
  /* Semantic mappings */
  --color-bg: var(--color-paper);
  --color-bg-elevated: #FFFFFF;
  --color-text: #1A1A1A;
  --color-text-muted: #5C5C5C;
  --color-border: #E8DCC8;
  --color-border-strong: #D4C4A8;
  
  /* Component colors */
  --color-primary: var(--color-turmeric);
  --color-primary-hover: #D49315;
  --color-primary-text: #1A1A1A;
  --color-secondary: var(--color-indigo);
  --color-accent: var(--color-terracotta);
  --color-success: var(--color-leaf);
  --color-warning: var(--color-turmeric);
  --color-danger: var(--color-kumkum);
  
  /* Surface variants */
  --color-card: #FFFFFF;
  --color-card-hover: #FEFBF5;
  --color-notice-board: #F5EEDC;
  --color-footer: var(--color-indigo);
  --color-footer-text: #F0E8D8;
}
```

### Typography
```css
/* Font imports - Google Fonts */
@import url('https://fonts.googleapis.com/css2?family=Eczar:wght@400;500;600;700&family=Mukta:wght@300;400;500;600;700&family=Hind:wght@300;400;500;600;700&display=swap');

/* CSS Variables */
--font-heading: 'Eczar', 'Noto Serif Devanagari', serif;
--font-body: 'Mukta', 'Noto Sans Devanagari', sans-serif;
--font-label: 'Hind', 'Noto Sans Devanagari', sans-serif;

/* Scale */
--text-xs: 0.75rem;    /* 12px - labels, captions */
--text-sm: 0.875rem;   /* 14px - body small */
--text-base: 1rem;     /* 16px - body */
--text-lg: 1.125rem;   /* 18px - body large */
--text-xl: 1.25rem;    /* 20px - subheadings */
--text-2xl: 1.5rem;    /* 24px - headings */
--text-3xl: 2rem;      /* 32px - page titles */
--text-4xl: 2.5rem;    /* 40px - hero */
```

### Spacing & Layout
```css
--space-1: 0.25rem;   /* 4px */
--space-2: 0.5rem;    /* 8px */
--space-3: 0.75rem;   /* 12px */
--space-4: 1rem;      /* 16px */
--space-5: 1.25rem;   /* 20px */
--space-6: 1.5rem;    /* 24px */
--space-8: 2rem;      /* 32px */
--space-10: 2.5rem;   /* 40px */
--space-12: 3rem;     /* 48px */
--space-16: 4rem;     /* 64px */

--container-max: 72rem;  /* 1152px */
--sidebar-width: 16rem;  /* 256px */
--drawer-width: 24rem;   /* 384px */
```

### Border Radius & Shadows
```css
--radius-sm: 0.25rem;   /* 4px */
--radius-md: 0.5rem;    /* 8px */
--radius-lg: 0.75rem;   /* 12px */
--radius-xl: 1rem;      /* 16px */
--radius-full: 9999px;

/* Paper-like shadows - subtle, warm */
--shadow-card: 0 2px 8px -2px rgba(43, 58, 103, 0.08), 0 1px 3px -1px rgba(43, 58, 103, 0.06);
--shadow-card-hover: 0 4px 16px -4px rgba(43, 58, 103, 0.12), 0 2px 6px -2px rgba(43, 58, 103, 0.08);
--shadow-drawer: -8px 0 24px -8px rgba(43, 58, 103, 0.12);
--shadow-stamp: 0 1px 2px rgba(176, 82, 59, 0.3);
```

### Motif System (CSS Classes)
```css
/* Kolam/Rangoli divider */
.divider-kolam {
  background: url("data:image/svg+xml,...") center/cover no-repeat;
  height: 2rem;
}

/* Jaali corners */
.jaali-corner::before, .jaali-corner::after {
  /* Lattice pattern at corners */
}

/* Block-print border */
.border-blockprint {
  border-image: url("data:image/svg+xml,...") 30 round;
}

/* Warli illustration container */
.warli-scene { /* SVG illustrations */ }

/* Rubber stamp badge */
.badge-stamp {
  border: 2px dashed var(--color-terracotta);
  border-radius: 4px;
  transform: rotate(-2deg);
}

/* Paper texture card */
.card-paper {
  background: var(--color-card);
  background-image: url("data:image/svg+xml,..."); /* Subtle paper grain */
  border-radius: var(--radius-lg) var(--radius-lg) var(--radius-xl) var(--radius-md); /* Uneven */
  box-shadow: var(--shadow-card);
}
```

---

## 2. File Structure

```
frontend/
├── app/
│   ├── layout.tsx              # Root layout with fonts, providers
│   ├── page.tsx                # Home - "Namaste!" greeting + Dukaan tiles
│   ├── globals.css             # Design tokens, base styles, motifs
│   ├── favicon.ico             # Diya + tick mark
│   ├── sitemap.ts              # SEO sitemap
│   ├── robots.ts               # SEO robots
│   │
│   ├── standards/              # Standards browsing page
│   │   ├── page.tsx
│   │   └── components/
│   │       ├── StandardsShelf.tsx
│   │       ├── StandardJar.tsx
│   │       └── StandardsFilters.tsx
│   │
│   ├── qco/                    # Quality Control Orders
│   │   ├── page.tsx            # Suchna Patta notice board
│   │   └── components/
│   │       ├── NoticeBoard.tsx
│   │       ├── QCOCard.tsx
│   │       └── QCOFilters.tsx
│   │
│   ├── labs/                   # Laboratories page
│   │   ├── page.tsx
│   │   └── components/
│   │       ├── LabsTable.tsx
│   │       ├── LabCard.tsx
│   │       └── LabsFilters.tsx
│   │
│   ├── partner/                # Partner API page
│   │   ├── page.tsx
│   │   └── components/
│   │       ├── APIDocs.tsx
│   │       ├── KeyGenerator.tsx
│   │       ├── RateLimits.tsx
│   │       └── EmbedWidget.tsx
│   │
│   ├── chat/                   # Chat page (optional deep link)
│   │   └── page.tsx
│   │
│   ├── compliance/             # Compliance checker page
│   │   └── page.tsx
│   │
│   ├── scan/                   # Label scan page
│   │   └── page.tsx
│   │
│   ├── benchmarks/             # Report card page
│   │   └── page.tsx
│   │
│   └── api/                    # API routes (if needed)
│       └── proxy/
│
├── components/
│   ├── ui/                     # Primitive UI components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   ├── Select.tsx
│   │   ├── Tabs.tsx
│   │   ├── Badge.tsx
│   │   ├── Divider.tsx         # Kolam divider
│   │   ├── StampBadge.tsx      # Rubber stamp
│   │   ├── PaperCard.tsx       # Uneven paper card
│   │   ├── JaaliCorner.tsx     # Lattice corners
│   │   ├── WarliIllustration.tsx
│   │   ├── LoadingSkeleton.tsx
│   │   ├── EmptyState.tsx
│   │   ├── ErrorState.tsx
│   │   └── Tooltip.tsx
│   │
│   ├── layout/
│   │   ├── Header.tsx          # Top bar with language switch
│   │   ├── Footer.tsx          # Deep indigo + kolam border
│   │   ├── Sidebar.tsx         # Left: persona, quick links
│   │   ├── CitationDrawer.tsx  # Right drawer (existing, restyled)
│   │   └── MobileSheet.tsx
│   │
│   ├── home/
│   │   ├── HeroGreeting.tsx    # "Namaste! What are you making or selling?"
│   │   ├── DukaanTiles.tsx     # Three big tiles
│   │   ├── QuestionBox.tsx     # Friendly question input
│   │   └── LanguageToggle.tsx  # HI/EN switch beside question
│   │
│   ├── chat/
│   │   ├── ChatInterface.tsx   # Main chat (existing, restyled)
│   │   ├── MessageBubble.tsx
│   │   ├── CitationInline.tsx
│   │   ├── DisclaimerBanner.tsx
│   │   └── TypingIndicator.tsx
│   │
│   ├── compliance/
│   │   ├── ComplianceChecker.tsx
│   │   ├── ProductInput.tsx
│   │   ├── ComplianceCard.tsx
│   │   ├── StandardRow.tsx
│   │   └── DownloadSummary.tsx
│   │
│   ├── standards/
│   │   ├── StandardsShelf.tsx  # Scrolling shelf of jars
│   │   ├── StandardJar.tsx     # Illustrated jar/box
│   │   ├── StandardDetail.tsx  # Modal/sheet with details
│   │   └── StandardsFilters.tsx
│   │
│   ├── qco/
│   │   ├── NoticeBoard.tsx     # Suchna Patta strip
│   │   ├── QCOCard.tsx         # Pinned card with stamp date
│   │   └── QCOFilters.tsx
│   │
│   ├── labs/
│   │   ├── LabsTable.tsx       # Plain report card table
│   │   ├── LabCard.tsx
│   │   └── LabsFilters.tsx
│   │
│   ├── partner/
│   │   ├── APIDocs.tsx
│   │   ├── KeyGenerator.tsx
│   │   ├── RateLimits.tsx
│   │   └── EmbedWidget.tsx
│   │
│   ├── scan/
│   │   ├── LabelScanner.tsx    # Camera upload + OCR
│   │   ├── FieldConfirmation.tsx
│   │   └── ScanResult.tsx
│   │
│   ├── benchmarks/
│   │   ├── ReportCard.tsx      # Honest metrics table
│   │   └── MetricRow.tsx
│   │
│   └── common/
│       ├── Disclaimer.tsx      # "What BIS-mitra cannot do"
│       ├── LanguageSelector.tsx # 11 languages
│       ├── PersonaSelector.tsx
│       └── Logo.tsx            # Diya + tick + wordmark
│
├── lib/
│   ├── api.ts                  # Typed API client
│   ├── i18n.ts                 # Translations for 11 languages
│   ├── utils.ts                # Helpers
│   ├── constants.ts            # Enums, config
│   └── validation.ts           # Zod schemas
│
├── hooks/
│   ├── useChat.ts
│   ├── useCompliance.ts
│   ├── useLabs.ts
│   ├── useStandards.ts
│   ├── useQCO.ts
│   ├── useLanguage.ts
│   ├── usePersona.ts
│   └── useSemanticCache.ts
│
├── styles/
│   ├── motifs.css              # Kolam, jaali, block-print, warli
│   ├── paper-textures.css      # Paper grain, uneven edges
│   ├── stamps.css              # Rubber stamp styles
│   └── print.css               # Print stylesheets
│
├── public/
│   ├── fonts/                  # Self-hosted fallback fonts
│   ├── illustrations/          # Warli SVGs
│   │   ├── kitchen.svg
│   │   ├── kirana-shop.svg
│   │   ├── workshop.svg
│   │   └── lab.svg
│   ├── motifs/
│   │   ├── kolam-divider.svg
│   │   ├── jaali-corner.svg
│   │   └── block-print-border.svg
│   ├── textures/
│   │   └── paper-grain.png
│   └── logo/
│       ├── logo.svg
│       ├── logo-dark.svg
│       └── favicon.ico
│
├── tailwind.config.ts          # Updated with design tokens
├── tsconfig.json
├── package.json
├── postcss.config.js
├── next.config.js
├── .env.local
└── .eslintrc.json
```

---

## 3. Page-by-Page Plan

### A. Home (`/`)
**Layout**: Single column, centered, generous whitespace
1. **Hero Greeting**: Large Eczar heading "नमस्ते! आप क्या बना या बेच रहे हैं?" / "Namaste! What are you making or selling?"
2. **Language Toggle**: Hindi/English pills beside the question box (not dropdown)
3. **Question Box**: Single friendly input with paper texture, placeholder "Type your question…"
4. **Dukaan Tiles** (3 equal cards, paper texture, uneven corners):
   - 🪔 **कौन सा मानक?** (Which standard?) → Links to `/standards`
   - 📋 **प्रमाणन चाहिए?** (Is certification needed?) → Links to `/compliance`
   - 🏭 **कहाँ जाँच करवाऊँ?** (Where to test?) → Links to `/labs`
5. **Suchna Patta Strip**: Horizontal scrolling notice board with 3-4 pinned QCO cards
6. **Disclaimer Banner**: "BIS-mitra is an assistant, not an authority. Always verify on bis.gov.in"
7. **Footer**: Deep indigo with kolam border

### B. Standards (`/standards`)
**Layout**: Two-column (sidebar filters + main shelf)
1. **Header**: Page title + search
2. **Sidebar Filters**: Category, Product type, Mandatory/Voluntary, Language
3. **Standards Shelf**: Horizontal scrolling shelf of illustrated jars/boxes
   - Each jar: Warli illustration, IS code, Title (truncated), Badge (Mandatory/Voluntary)
   - Click → Slide-over detail panel with full text, clauses, download
4. **Empty/Loading/Error**: Paper-style states

### C. Quality Control Orders (`/qco`)
**Layout**: Notice board metaphor
1. **Header**: "सूचना पट्टा" / "Suchna Patta" with jaali corners
2. **Pinned Cards**: Each QCO as a paper card with:
   - Rubber stamp: "GAZETTED" + date
   - Days left counter (red if < 30)
   - Product name, HSN, IS standard, Effective date
   - "View details" → modal with full gazette text
3. **Filters**: By product, by deadline proximity

### D. Laboratories (`/labs`)
**Layout**: Plain report card table
1. **Header**: "मान्यता प्राप्त प्रयोगशालाएँ" / "Recognised Laboratories"
2. **Filters**: State, City, IS Standard, NABL scope, Distance
3. **Table**: Columns - Lab Name, City, State, NABL Status, IS Standards, Distance, Contact
4. **Row hover**: Subtle paper lift
5. **Mobile**: Card stack

### E. Compliance Checker (`/compliance`)
**Layout**: Form → Results card
1. **Product Input**: HSN search + product name + category
2. **Persona Context**: Shows current persona badge
3. **Results Card** (paper texture):
   - QCO Status: Mandatory / Voluntary / Not covered (stamp badges)
   - Applicable Scheme: ISI / CRS / Scheme X / Hallmarking
   - Standards Table: IS Code, Title, Clause, Mandatory?
   - Recognised Labs: Top 3 by distance
   - Fees Summary
   - Download PDF button
4. **Disclaimer**: "This is guidance. Confirm with BIS regional office."

### F. Partner API (`/partner`)
**Layout**: Documentation style, copy-paste ready
1. **Overview**: What the API does, base URL
2. **Authentication**: API key generation (mock UI), scopes table
3. **Endpoints**: Table with method, path, description, rate limit
4. **Rate Limits**: Per-tier table (Free/Pro/Enterprise)
5. **Embeddable Widget**: `<script>` tag + config options + preview iframe
6. **Code Samples**: cURL, Python, JavaScript tabs
7. **Support**: Contact email, SLA note

### G. Label Scan (`/scan`)
**Layout**: Camera upload → Field confirmation → Result
1. **Upload Zone**: Drag-drop or camera, paper frame
2. **OCR Processing**: Loading with "Reading label…" + Warli animation
3. **Field Confirmation**: Each extracted field in editable row with ✓/✗
   - Brand, Model, IS Mark, License No, HUID, Date
4. **Result**: Compliance status + citations
5. **Privacy Note**: "Photos processed locally. Not stored. Not sent to servers."

### H. Benchmarks (`/benchmarks`)
**Layout**: Honest report card table
1. **Metric Rows**: Citation Grounding, Lab Lookup, Hallucination Refusal, Latency, Cache Hit Rate
2. **Columns**: Target, Actual, Status (✓/✗/⚠)
3. **Last Updated**: Date stamp
4. **Disclaimer**: "Self-reported. Independent audit pending."

---

## 4. Component Specifications

### Logo Component
```tsx
// Diya (lamp) + tick mark + "BIS-mitra" in Eczar
// SVG, 32px height default, scalable
// Variants: default, dark (for footer), icon-only
```

### PaperCard Component
```tsx
// Base card with:
// - Warm paper background
// - Subtle paper grain texture
// - Uneven border-radius (tl: 12px, tr: 16px, br: 8px, bl: 12px)
// - Warm shadow
// - Hover lift animation
// Props: children, className, hover?, padding?
```

### StampBadge Component
```tsx
// Rubber stamp look:
// - Dashed border (terracotta)
// - Slight rotation (-2deg to 2deg)
// - Ink texture overlay
// - Text in Eczar
// Variants: "MANDATORY" (kumkum), "GAZETTED" (indigo), "CHECKED" (leaf), "VOLUNTARY" (turmeric)
```

### DukaanTile Component
```tsx
// Large clickable card (min 280px wide)
// Warli illustration at top
// Title in Eczar, subtitle in Mukta
// Arrow indicator
// Full card is link/button
// Keyboard accessible
```

### NoticeBoard Component
```tsx
// Horizontal scroll container
// Sticky "सूचना पट्टा" header with jaali corners
// Cards pinned with "pushpin" visual
// Scroll indicator (fade edges)
```

### StandardsShelf Component
```tsx
// Horizontal scroll shelf
// Perspective: jars sitting on wooden shelf
// Each StandardJar: Warli illustration on label
// Hover/tap: jar lifts slightly, label expands
```

### LanguageSelector (11 languages)
```tsx
// Not a dropdown - pill group or segmented control
// Shows native script + English name
// Persists in localStorage + URL param
// Languages: EN, HI, BN, TA, TE, GU, KN, ML, PA, OR, UR
```

### DisclaimerBanner Component
```tsx
// Persistent, dismissible
// "BIS-mitra cannot: give legal advice, replace BIS officers, guarantee certification, access private data"
// Link to full disclaimer page
// Re-appears on new sessions
```

---

## 5. Accessibility Checklist

- [ ] **Contrast**: All text AA (4.5:1) on paper backgrounds
- [ ] **Tap targets**: Min 44×44px (tiles, buttons, pills)
- [ ] **Keyboard**: Full navigation, visible focus rings (indigo)
- [ ] **Text size**: Base 16px, user-scalable, no max-scale lock
- [ ] **ARIA**: Labels, roles, live regions for chat
- [ ] **Reduced motion**: Respect `prefers-reduced-motion`
- [ ] **Lang attributes**: `lang` on html, per-element for mixed scripts
- [ ] **RTL support**: For Urdu (future)
- [ ] **Screen readers**: Tested with NVDA/VoiceOver

---

## 6. SEO & Meta

```tsx
// layout.tsx metadata
export const metadata: Metadata = {
  title: {
    default: "BIS-mitra — Your Guide to Indian Standards",
    template: "%s | BIS-mitra",
  },
  description: "Ask about IS standards, certification, testing labs, and Quality Control Orders. BIS-mitra helps MSMEs, consumers, and students navigate BIS services.",
  keywords: ["BIS", "Indian Standards", "ISI mark", "CRS", "hallmarking", "QCO", "certification", "testing labs"],
  authors: [{ name: "Department of Consumer Affairs" }],
  creator: "BIS-mitra",
  publisher: "Department of Consumer Affairs",
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "BIS-mitra",
    title: "BIS-mitra — Your Guide to Indian Standards",
    description: "Ask about IS standards, certification, testing labs, and Quality Control Orders.",
    images: ["/og-image.jpg"], // Warli illustration + logo
  },
  twitter: {
    card: "summary_large_image",
  },
  verification: {
    google: "google-site-verification-code",
  },
};
```

### Favicon
- `favicon.ico` (32×32, 16×16)
- `favicon.svg` (diya + tick)
- `apple-touch-icon.png` (180×180)
- `android-chrome-192×192.png`, `512×512.png`

---

## 7. Implementation Phases

### Phase 1: Foundation (Week 1)
- [ ] Update `tailwind.config.ts` with design tokens
- [ ] Create `globals.css` with CSS variables, base styles, font imports
- [ ] Build primitive UI components (Button, Card, Input, Badge, Divider, PaperCard, StampBadge)
- [ ] Create motif components (KolamDivider, JaaliCorner, WarliIllustration)
- [ ] Set up i18n structure for 11 languages
- [ ] Logo component + favicon generation

### Phase 2: Layout & Home (Week 1-2)
- [ ] Header, Footer, Sidebar, CitationDrawer (restyled)
- [ ] MobileSheet for persona/language
- [ ] Home page: HeroGreeting, LanguageToggle, QuestionBox, DukaanTiles, SuchnaPatta strip
- [ ] DisclaimerBanner (persistent)

### Phase 3: Core Pages (Week 2-3)
- [ ] Standards page: Shelf + Jar + Filters + Detail panel
- [ ] QCO page: NoticeBoard + QCOCard + Filters
- [ ] Labs page: Table + Filters + Mobile cards
- [ ] Compliance page: Form + Results card + Download

### Phase 4: Specialized Pages (Week 3)
- [ ] Partner API page: Docs + Key gen + Rate limits + Embed widget
- [ ] Label Scan page: Upload + OCR + Field confirmation + Result
- [ ] Benchmarks page: Report card table

### Phase 5: Chat & Polish (Week 3-4)
- [ ] Chat interface restyle (paper bubbles, inline citations, disclaimer)
- [ ] Loading/Empty/Error states for all pages
- [ ] Semantic cache integration
- [ ] Accessibility audit + fixes
- [ ] SEO metadata on all pages
- [ ] Print stylesheets
- [ ] Cross-browser testing

---

## 8. Migration Strategy

1. **Parallel development**: Build new components in `/components/new/` or with `-new` suffix
2. **Feature flag**: `NEXT_PUBLIC_NEW_UI=true` to switch
3. **Page-by-page swap**: Replace routes one at a time
4. **Preserve API contracts**: Backend unchanged
5. **Rollback**: Revert feature flag if issues

---

## 9. Open Questions

1. **Illustrations**: Do we have Warli SVGs, or need to commission/create?
2. **Fonts**: Self-host Google Fonts or use CDN? (CDN simpler, self-host more reliable)
3. **OCR for Label Scan**: Use Tesseract.js (client-side) or backend API?
4. **Partner API**: Mock UI only, or connect to real backend?
5. **Analytics**: Add privacy-friendly analytics (Plausible/Umami)?
6. **PWA**: Add manifest + service worker for offline?

---

## 10. Approval Checklist

- [ ] Design tokens approved
- [ ] File structure approved
- [ ] Page layouts approved
- [ ] Component specs approved
- [ ] Implementation phases approved
- [ ] Open questions resolved

---

**Next Steps**: Upon approval, I'll begin with Phase 1 (Foundation) — updating Tailwind config, creating the new globals.css, and building the primitive UI component library.