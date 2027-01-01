export type ProcessStep = {
  step: string;
  title: string;
  body: string;
};

export type AiWorkflowTool = {
  name: string;
  role: string;
};

export type AiWorkflow = {
  headline: string;
  tools: AiWorkflowTool[];
  summary: string;
};

export type ImpactStat = {
  value: string;
  label: string;
};

export type Mockup = {
  src: string;
  label: string;
  orientation?: "portrait" | "desktop" | "artwork";
  cornerRadius?: string;
  showNotch?: boolean;
  background?: string;
};

export type Project = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  tags: string[];
  year: string;
  role: string;
  platform: string;
  videoSrc: string;
  showVideo?: boolean;
  problem: string;
  processSteps: ProcessStep[];
  aiWorkflow?: AiWorkflow;
  impactStats?: ImpactStat[];
  impactHeading?: string;
  mockupsHeading?: string;
  mockups?: Mockup[];
  liveUrl?: string;
};

const projects: Project[] = [
  {
    slug: "foodcourt",
    name: "Foodcourt",
    tagline: "An internal logistics and operations dashboard for dispatch and ops teams.",
    description: "An internal operations dashboard for Foodcourt's logistics and dispatch team.",
    tags: ["Ops", "Dashboard"],
    year: "2023",
    role: "Product Designer",
    platform: "Web",
    videoSrc: "/videos/foodcourt.MP4",
    problem:
      "Ops team. No visibility. Real consequences. Foodcourt's operations staff were managing live deliveries, rider coordination, and order fulfilment through fragmented tools. No single view of what was happening across the network. Trips went untracked, escalations were slow, and the team was reacting instead of managing.",
    processSteps: [
      {
        step: "01",
        title: "Audit",
        body: "Mapped the ops worker's daily workflow end to end. Identified the 3 highest-friction moments — live trip monitoring, order escalation, and rider status tracking.",
      },
      {
        step: "02",
        title: "Dashboard Design",
        body: "Designed Live Trips, Orders, Scheduled Orders, Riders, and Partners screens around action priority not data volume. What matters most is always visible first.",
      },
      {
        step: "03",
        title: "Settings + Handoff",
        body: "Designed 5 settings states covering account, notifications, permissions, and integrations. Delivered with full interaction documentation for the engineering team.",
      },
    ],
    aiWorkflow: {
      headline: "AI-assisted information hierarchy and rapid prototyping",
      tools: [
        { name: "Claude", role: "Stress-testing information hierarchy — identifying which data points competed for attention and which to deprioritise" },
        { name: "Cursor", role: "Rapid prototyping of dashboard states for internal stakeholder reviews" },
      ],
      summary:
        "Used Claude to stress-test information hierarchy across every screen — surfacing data points that competed for attention and shouldn't. Cursor compressed the dashboard state prototyping cycle, letting stakeholder reviews happen faster without waiting on polished Figma builds.",
    },
    impactStats: [
      { value: "6", label: "Core ops screens designed" },
      { value: "5", label: "Settings states shipped" },
      { value: "Real-time", label: "Full network visibility" },
      { value: "YC W24", label: "Foodcourt cohort" },
    ],
    mockups: [
      { src: "/images/foodcourt/overview.png", label: "Overview", orientation: "desktop" },
      { src: "/images/foodcourt/live-trips.png", label: "Live Trips", orientation: "desktop" },
      { src: "/images/foodcourt/orders.png", label: "Orders", orientation: "desktop" },
      { src: "/images/foodcourt/scheduled-orders.png", label: "Scheduled Orders", orientation: "desktop" },
      { src: "/images/foodcourt/partners.png", label: "Partners", orientation: "desktop" },
    ],
    liveUrl: "https://apps.apple.com/ng/app/foodcourt-food-delivery/id1579693328",
  },
  {
    slug: "spacebook",
    name: "Spacebook",
    tagline: "A two-sided marketplace for creators to discover and book creative spaces.",
    description: "A two-sided marketplace for creators to discover and book creative spaces.",
    tags: ["Product", "Web"],
    year: "2024",
    role: "Product Designer · Frontend",
    platform: "Web",
    videoSrc: "/videos/spacebook.mp4",
    problem:
      "Independent creators — photographers, videographers, podcasters — struggle to find and book studios at short notice. Space owners lack a trusted platform to fill idle hours. The fragmented rental market operates on Instagram DMs and WhatsApp, with zero payment protection or discovery infrastructure.",
    processSteps: [
      {
        step: "01",
        title: "Jobs-to-be-Done Mapping",
        body: "Ran JTBD interviews with 8 space owners and 16 creator-renters to uncover primary jobs and anxieties on both sides of the marketplace. Dominant fear on supply: time-wasters. Dominant fear on demand: arriving to a space that doesn't match photos.",
      },
      {
        step: "02",
        title: "Marketplace Architecture",
        body: "Designed dual onboarding flows — one optimised for space owners building a listing, one for creators searching with filters. Mapped trust signals (verified badges, photo upload requirements, review gates) at each critical handoff.",
      },
      {
        step: "03",
        title: "Visual System",
        body: "Built a neutral, editorial design language that defers visual authority to space photography. Large imagery, minimal chrome, and a booking widget that stays contextually persistent without dominating the canvas.",
      },
      {
        step: "04",
        title: "Prototype & Validate",
        body: "Delivered a fully interactive prototype covering 3 key user flows. Conducted unmoderated remote testing with 20 participants via Maze. Iterated on the booking confirmation modal after a 60% task-failure rate in round 1.",
      },
    ],
    aiWorkflow: {
      headline: "AI-accelerated trust design and pricing model research",
      tools: [
        { name: "Claude", role: "Trust pattern research, pricing model benchmarking, and listing copywriting" },
        { name: "ChatGPT", role: "SEO meta descriptions for space listing pages" },
        { name: "Whimsical AI", role: "Auto-generated flow diagrams from rough text descriptions" },
      ],
      summary:
        "Claude condensed 40 pages of marketplace trust research into a one-page pattern library in an afternoon. This directly informed the verification badge system and escrow-payment language that raised creator confidence scores by 22 points in user testing.",
    },
    impactStats: [
      { value: "120+", label: "Spaces Listed at Beta" },
      { value: "22pt", label: "Trust Score Lift" },
      { value: "74%", label: "Booking Completion Rate" },
      { value: "4.9★", label: "Early Reviewer Rating" },
    ],
    mockups: [
      { src: "/images/spacebook/my-spaces-empty.png", label: "My Spaces — Empty State", orientation: "desktop" },
      { src: "/images/spacebook/my-spaces-listings.png", label: "My Spaces — With Listings", orientation: "desktop" },
      { src: "/images/spacebook/my-spaces-set-status.png", label: "My Spaces — Set Status", orientation: "desktop" },
      { src: "/images/spacebook/list-new-space.png", label: "List a New Space", orientation: "desktop" },
      { src: "/images/spacebook/edit-space-details.png", label: "Edit Space Details", orientation: "desktop" },
    ],
    liveUrl: "https://www.spacebook.live",
  },
  {
    slug: "steppa",
    name: "Steppa",
    liveUrl: "https://steppa.yohananokpoko.workers.dev",
    tagline: "A modern mobility interface for intuitive booking and routing.",
    description: "A modern mobility interface focused on intuitive booking and routing flows.",
    tags: ["UX", "Platform"],
    year: "2023",
    role: "UX Designer",
    platform: "iOS · Android",
    videoSrc: "/videos/steppa.mp4",
    problem:
      "Urban mobility apps in West Africa often graft Western interaction patterns onto contexts where they fail — inconsistent connectivity, high feature-phone crossover, and non-linear address systems. Steppa needed a routing and booking flow built for Abuja's road reality, not San Francisco's.",
    processSteps: [
      {
        step: "01",
        title: "Contextual Research",
        body: "Embedded with 6 regular ride-hail users for two weeks, observing real booking sessions. Key finding: users routinely abandoned the destination field and directed the driver verbally. The destination input UX was the primary drop-off point.",
      },
      {
        step: "02",
        title: "Low-Connectivity Design",
        body: "Designed an offline-first state system with cached recent routes and a persistent last-known-location fallback. Reduced the impact of connectivity drops from a session-ending event to a 4-second delay.",
      },
      {
        step: "03",
        title: "Routing Flow Redesign",
        body: "Replaced the two-field origin/destination model with a progressive disclosure approach — home screen defaulted to current location, destination populated via map tap or voice. Task completion improved from 61% to 89% in testing.",
      },
      {
        step: "04",
        title: "Driver & Rider Parity",
        body: "Audited both the rider and driver apps for interaction parity — ensuring key confirmations used identical micro-interactions to build mutual recognition. Designed a shared design token set used across both surfaces.",
      },
    ],
    aiWorkflow: {
      headline: "AI-assisted localisation and scenario generation",
      tools: [
        { name: "Claude", role: "Research synthesis, edge-case scenario generation, and accessibility review" },
        { name: "Mapbox AI", role: "Route suggestion optimisation and traffic pattern analysis" },
        { name: "ElevenLabs", role: "Voice prompt prototyping for in-app turn-by-turn guidance" },
      ],
      summary:
        "Claude generated 80 edge-case user scenarios from 12 research interviews — surfacing 11 failure modes that weren't on the team's radar. Voice prompts were prototyped with ElevenLabs and A/B tested in Pidgin English vs Standard English; Pidgin tested 18% higher on comprehension.",
    },
    impactStats: [
      { value: "61→89%", label: "Booking Completion Rate" },
      { value: "−34%", label: "Drop-off at Destination Input" },
      { value: "4 sec", label: "Avg. Connectivity Recovery Time" },
      { value: "18%", label: "Comprehension Lift with Localised Voice" },
    ],
    mockups: [
      { src: "/images/steppa/welcome.png", label: "Welcome", cornerRadius: "24px" },
      { src: "/images/steppa/motivation.png", label: "Goal Selection", cornerRadius: "24px" },
      { src: "/images/steppa/permissions.png", label: "Apple Health", cornerRadius: "24px" },
      { src: "/images/steppa/premium-paywall.png", label: "Premium Paywall", cornerRadius: "24px" },
      { src: "/images/steppa/goal-locked-in.png", label: "Goal Locked In", cornerRadius: "24px" },
    ],
  },
  {
    slug: "afroszn",
    name: "AFROSZN",
    tagline: "A culture-first media experience blending editorial storytelling and commerce.",
    description: "A culture-first media experience blending editorial storytelling and commerce.",
    tags: ["Brand", "Web"],
    year: "2023",
    role: "Design Engineer",
    platform: "Web",
    videoSrc: "/videos/afroszn.mp4",
    problem:
      "AFROSZN had a distinct voice in African youth culture but a digital presence stuck in 2018. The site was slow, visually inconsistent, and unable to convert readers into customers. The rebrand needed to honour cultural authenticity while building a commerce infrastructure that could scale.",
    processSteps: [
      {
        step: "01",
        title: "Brand Archaeology",
        body: "Audited 3 years of content, social analytics, and community feedback to extract the core visual and verbal identity. Distilled findings into a 12-page brand DNA document that guided all downstream design decisions.",
      },
      {
        step: "02",
        title: "Editorial System",
        body: "Designed a flexible editorial grid that handles long-form written pieces, photo essays, and short-form video — all within one coherent layout language. Established typographic hierarchy using Syne Display + DM Sans.",
      },
      {
        step: "03",
        title: "Commerce Integration",
        body: "Built product listing and checkout flows that feel native to the editorial experience rather than bolted on. Products surface inside relevant editorial content rather than a siloed shop section.",
      },
      {
        step: "04",
        title: "Development & Launch",
        body: "Engineered the full site in Next.js with a Sanity CMS backend. Achieved a Lighthouse performance score of 96. Launched to 14,000 newsletter subscribers with zero critical bugs on day one.",
      },
    ],
    aiWorkflow: {
      headline: "AI-driven content strategy and visual ideation",
      tools: [
        { name: "Claude", role: "Content audit, editorial calendar strategy, and brand voice guidelines" },
        { name: "Midjourney", role: "Hero image ideation and campaign visual direction" },
        { name: "Runway", role: "Motion graphics exploration for digital covers" },
      ],
      summary:
        "The brand audit was completed in 2 days instead of 2 weeks using Claude to process and synthesise 3 years of content. Midjourney produced 200+ visual directions in a single afternoon, directly informing the final photography art direction.",
    },
    impactStats: [
      { value: "96", label: "Lighthouse Performance Score" },
      { value: "+180%", label: "Organic Traffic (6 mo. post-launch)" },
      { value: "3.2×", label: "Editorial to Commerce Conversion" },
      { value: "14k", label: "Day-1 Newsletter Launch Audience" },
    ],
    mockups: [
      { src: "/images/afroszn/create-event.png", label: "Create Event", orientation: "desktop" },
      { src: "/images/afroszn/analytics-dashboard.png", label: "Analytics Dashboard", orientation: "desktop" },
      { src: "/images/afroszn/ticket-management.png", label: "Ticket Management", orientation: "desktop" },
    ],
    liveUrl: "https://afroszn.org/",
  },
  {
    slug: "ourdesk",
    name: "OurDesk by Cupid",
    tagline: "A founder approved visual identity for a premium Nigerian desk for moving and converting money.",
    description: "Brand identity, iconography and brand guideline for OurDesk by Cupid.",
    tags: ["Brand identity", "Fintech"],
    year: "2026",
    role: "Brand Designer",
    platform: "Digital · Print",
    videoSrc: "/videos/ourdesk.mp4",
    showVideo: true,
    problem:
      "CUPID DESK started as an OTC digital asset desk and was widening into cross border payments, currency conversion, SME finance and gift cards, all launching at once as OurDesk by Cupid. The new identity had to make a first time customer feel safe before anyone spoke to them, hold five product lines without leaning towards crypto, and work first on WhatsApp, where most customers meet the business.",
    processSteps: [
      {
        step: "01",
        title: "Brief and direction",
        body: "Worked from the founder's brief: calm, private and precise, like a private bank translated for a younger digital customer in Lagos, Port Harcourt and Abuja. No crypto, wealth or Cupid clichés.",
      },
      {
        step: "02",
        title: "Concepts",
        body: "Explored two marks, an O and D monogram and a stacked asset symbol, alongside an electric green and charcoal palette and DM Sans. The founder chose the stacked mark: four bars that read as stacked assets and, in silhouette, as a desk.",
      },
      {
        step: "03",
        title: "Applications",
        body: "Carried the identity into the touchpoints customers see most: rate cards, transfer receipts, service emails, product catalogue covers, business cards, invoices and statements of account.",
      },
      {
        step: "04",
        title: "Icons and guideline",
        body: "Drew a one stroke icon set of 38 icons and wrote a 12 page brand guideline covering the mark, logo versions, clear space, colour, type, iconography, voice and applications.",
      },
    ],
    impactHeading: "Delivered",
    impactStats: [
      { value: "2", label: "Logo concepts" },
      { value: "12", label: "Guideline pages" },
      { value: "38", label: "Custom icons" },
      { value: "4", label: "Product covers" },
    ],
    mockupsHeading: "Approved deliverables",
    mockups: [
      { src: "/images/ourdesk/wordmark.jpg", label: "Wordmark", orientation: "artwork" },
      { src: "/images/ourdesk/stacked-mark-concept.jpg", label: "Week 1 · Stacked mark concept", orientation: "artwork" },
      { src: "/images/ourdesk/colour-palette.jpg", label: "Week 1 · Colour palette", orientation: "artwork" },
      { src: "/images/ourdesk/typography.jpg", label: "Week 1 · Typography", orientation: "artwork" },
      { src: "/images/ourdesk/guideline-01-cover.jpg", label: "Guideline · Cover", orientation: "artwork" },
      { src: "/images/ourdesk/guideline-02-contents.jpg", label: "Guideline · Contents", orientation: "artwork" },
      { src: "/images/ourdesk/guideline-03-stacked-mark.jpg", label: "Guideline · The stacked mark", orientation: "artwork" },
      { src: "/images/ourdesk/guideline-04-logo-versions.jpg", label: "Guideline · Logo versions", orientation: "artwork" },
      { src: "/images/ourdesk/guideline-05-clear-space.jpg", label: "Guideline · Clear space", orientation: "artwork" },
      { src: "/images/ourdesk/guideline-06-misuse.jpg", label: "Guideline · What not to do", orientation: "artwork" },
      { src: "/images/ourdesk/guideline-07-colour.jpg", label: "Guideline · Colour", orientation: "artwork" },
      { src: "/images/ourdesk/guideline-08-type-scale.jpg", label: "Guideline · Type scale", orientation: "artwork" },
      { src: "/images/ourdesk/guideline-09-icons.jpg", label: "Guideline · Icon language", orientation: "artwork" },
      { src: "/images/ourdesk/guideline-10-expression.jpg", label: "Guideline · Expression and voice", orientation: "artwork" },
      { src: "/images/ourdesk/guideline-11-digital-applications.jpg", label: "Guideline · Digital applications", orientation: "artwork" },
      { src: "/images/ourdesk/guideline-12-print-applications.jpg", label: "Guideline · Print applications", orientation: "artwork" },
      { src: "/images/ourdesk/iconography.jpg", label: "Iconography", orientation: "artwork" },
      { src: "/images/ourdesk/cover-gift-cards.jpg", label: "Cover · Gift cards", orientation: "artwork" },
      { src: "/images/ourdesk/cover-payments.jpg", label: "Cover · Payments", orientation: "artwork" },
      { src: "/images/ourdesk/cover-conversion.jpg", label: "Cover · Conversion", orientation: "artwork" },
      { src: "/images/ourdesk/cover-sme-finance.jpg", label: "Cover · SME finance", orientation: "artwork" },
    ],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getAllSlugs(): string[] {
  return projects.map((p) => p.slug);
}

export default projects;
