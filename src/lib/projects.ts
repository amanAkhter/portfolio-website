export const PROJECT_TONES: Record<string, string> = {
  iammaturity:
    "linear-gradient(140deg, oklch(0.34 0.05 240), oklch(0.15 0.02 250))",
  faithbook:
    "linear-gradient(140deg, oklch(0.32 0.03 180), oklch(0.14 0.01 200))",
  "call-driver-now":
    "linear-gradient(140deg, oklch(0.33 0.04 90), oklch(0.14 0.01 80))",
  "smart-bharat-solutions":
    "linear-gradient(140deg, oklch(0.32 0.04 320), oklch(0.14 0.01 300))",
  "printype-studio":
    "linear-gradient(140deg, oklch(0.34 0.03 30), oklch(0.14 0.01 20))",
  "employee-management-system":
    "linear-gradient(140deg, oklch(0.31 0.03 150), oklch(0.14 0.01 160))",
  "environment-manager":
    "linear-gradient(140deg, oklch(0.33 0.05 265), oklch(0.14 0.02 265))",
};

export function getProjectSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getProjectTone(slug: string, index = 0): string {
  if (PROJECT_TONES[slug]) return PROJECT_TONES[slug];
  for (const [key, val] of Object.entries(PROJECT_TONES)) {
    if (slug.includes(key) || key.includes(slug)) return val;
  }
  const hues = [240, 165, 258, 320, 30, 150, 265, 90, 200, 280];
  const h = hues[index % hues.length] ?? 240;
  const h2 = (h + 15) % 360;
  return `linear-gradient(145deg, oklch(0.24 0.03 ${h}), oklch(0.14 0.015 ${h2}))`;
}

export type ProjectDecision = {
  decision: string;
  rationale: string;
  tradeoff: string;
};

export type ProjectItem = {
  name: string;
  categories: string[];
  description: string;
  engineeringScope: string[];
  stack: string[];
  links?: {
    repo?: string;
    live?: string;
  };
  media?: string[];
  decisions?: ProjectDecision[];
  metrics?: Array<{ label: string; value: string }>;
  featured?: boolean;
};

export const DEFAULT_ARCHITECTURE_LAYERS = [
  "Client Applications (Web & Mobile interfaces)",
  "CDN & Edge Infrastructure (Cloudflare routing, SSL/TLS, Caching)",
  "API Gateway & Microservices (Node.js, Express, REST & WebSockets)",
  "Real-Time Event Stream (Apache Kafka, Redis Pub/Sub, Socket.IO)",
  "Storage & Persistence (MongoDB, Firestore, PostgreSQL, S3)",
  "Observability & CI/CD (GitHub Actions, Docker, Containerized Pipelines)",
];

export const PROJECT_ARCHITECTURE_LAYERS: Record<string, string[]> = {
  iammaturity: [
    "Client Applications (React, Responsive Web, Dynamic Profile & Feed UI)",
    "Edge Routing & Search (Cloudflare CDN, Typesense / Elasticsearch clusters)",
    "API Gateway & Microservices (Node.js, Express.js REST & Real-Time APIs)",
    "Event Stream & Async Brokers (Apache Kafka event topics, Redis Pub/Sub)",
    "In-Memory Cache & Session Store (Redis cluster for feeds & socket sessions)",
    "Persistence Layer (MongoDB replica sets for social graphs, Firestore auxiliary)",
    "Containerized Infrastructure (Docker, Nginx reverse proxy, CI/CD automated deployments)",
  ],
  faithbook: [
    "Cross-Platform Clients (Flutter for iOS/Android, React / Next.js web portal)",
    "Edge Security & Routing (Cloudflare WAF, Firebase Auth JWT validation)",
    "Serverless Functions & APIs (Firebase Cloud Functions, TypeScript micro-handlers)",
    "Hierarchical RBAC (Region, diocese, zone, and parish multi-tier access policies)",
    "Distributed Document Store (Firestore collections with fine-grained security rules)",
    "Push & Event Broker (Firebase Cloud Messaging for real-time notifications)",
    "Environment Separation (Isolated staging and production operational pipelines)",
  ],
  "call-driver-now": [
    "Dual Client Ecosystem (Dedicated Driver GPS app & Rider on-demand interface)",
    "High-Frequency Ingestion (Geospatial driver coordinates tracking pipeline)",
    "Real-Time Dispatch Engine (Socket.IO bi-directional WebSocket clusters)",
    "State Machine & Trip Lifecycles (Driver request, bid, dispatch, arrival, completion)",
    "Persistence & Ledger Store (PostgreSQL / MongoDB transactional trip logs)",
    "Cloud Infrastructure (High-availability load balancing & SMS/Push gateways)",
  ],
  "smart-bharat-solutions": [
    "Public Client Portal (React, TypeScript responsive customer service portals)",
    "Workflow & Booking Engine (Transactional service appointments and schedule management)",
    "External Communication Hub (Integrated SMS, WhatsApp, and automated transactional emails)",
    "Multi-Tier Administrative Console (Backoffice fulfillment, role-based operator views)",
    "Cloud Persistence (Firestore document collections with real-time audit listeners)",
  ],
  "printype-studio": [
    "Design Studio Interface (Interactive React design canvas, layer composition)",
    "Identity & Tenant Management (Clerk authentication with synced user session state)",
    "Asset Processing Pipeline (Secure media upload, vector parsing, and rendering engines)",
    "State Management Engine (TypeScript transactional canvas state with undo/redo tree)",
    "Cloud Storage & CDN (S3 / Firebase storage for high-resolution asset export)",
  ],
  "employee-management-system": [
    "Enterprise Dashboard (React modular interface for HR, managers, and team members)",
    "Multi-Level Approval Trees (Time & attendance, leave requests, payroll workflows)",
    "Compliance & Audit Engine (Immutable audit logging for employee profile and status changes)",
    "Bulk Data Pipelines (Asynchronous employee records export, payroll report generation)",
    "Secure Storage & Cloud Services (Firestore security rules, Firebase Cloud Storage)",
  ],
  "environment-manager": [
    "Developer Console (React administrative dashboard with interactive project hierarchy)",
    "Client-Side Secret Shield (AES-GCM encryption of environment key-value pairs before storage)",
    "Multi-Environment Segregation (Strict isolation policies between dev, test, and production)",
    "Configuration Sync Engine (Real-time change notification streams and export formats)",
    "Access Control (Role-based environment permissions and audit inspection logs)",
  ],
};

export const PROJECT_METRICS: Record<
  string,
  Array<{ label: string; value: string }>
> = {
  iammaturity: [
    { label: "Type", value: "Social Platform" },
    { label: "Architecture", value: "Event-Driven & Microservices" },
    { label: "Real-Time", value: "Kafka & Socket.IO" },
    { label: "Status", value: "Production Shipped" },
  ],
  faithbook: [
    { label: "Type", value: "Community Network" },
    { label: "Architecture", value: "Serverless & Multi-Tenant" },
    { label: "Platforms", value: "Web & Flutter Mobile" },
    { label: "Status", value: "Production Shipped" },
  ],
  "call-driver-now": [
    { label: "Type", value: "On-Demand Logistics" },
    { label: "Architecture", value: "Real-Time WebSocket Grid" },
    { label: "Ecosystem", value: "Driver & Rider Workflows" },
    { label: "Status", value: "Production Shipped" },
  ],
  "smart-bharat-solutions": [
    { label: "Type", value: "Service Platform" },
    { label: "Architecture", value: "Cloud Functions & Gateway" },
    { label: "Integrations", value: "SMS, WhatsApp, Email" },
    { label: "Status", value: "Production Shipped" },
  ],
  "printype-studio": [
    { label: "Type", value: "Design Studio" },
    { label: "Architecture", value: "Modern Frontend & Canvas" },
    { label: "Auth & Tenancy", value: "Clerk & Firebase" },
    { label: "Status", value: "Production Shipped" },
  ],
  "employee-management-system": [
    { label: "Type", value: "Enterprise HRMS" },
    { label: "Architecture", value: "Modular Enterprise Workflows" },
    { label: "Workflows", value: "Attendance, Leave, Payroll" },
    { label: "Status", value: "Production Shipped" },
  ],
  "environment-manager": [
    { label: "Type", value: "DevOps Tooling" },
    { label: "Architecture", value: "Encrypted Configuration Mesh" },
    { label: "Security", value: "Client-Side Encryption" },
    { label: "Status", value: "Production Shipped" },
  ],
};

export const DEFAULT_PROJECT_DECISIONS: ProjectDecision[] = [
  {
    decision: "Typed repository & service boundary separation",
    rationale:
      "Keeps business logic independent of framework handlers so validation, storage, and external providers can evolve independently.",
    tradeoff:
      "Adds upfront schema boilerplate in exchange for lower coupling and predictable testing across modules.",
  },
  {
    decision: "Cache-aside and asynchronous offloading on slow paths",
    rationale:
      "Moves expensive search indexing, external notifications, and fan-out work off the synchronous request path.",
    tradeoff:
      "Introduces eventual consistency windows that require idempotency keys and retry handling.",
  },
];

export const PROJECT_DECISIONS: Record<string, ProjectDecision[]> = {
  iammaturity: [
    {
      decision: "Apache Kafka + Redis Pub/Sub over synchronous fanout",
      rationale:
        "Decouples social feed distribution, notifications, and Socket.IO broadcasts from primary write endpoints.",
      tradeoff:
        "Higher operational complexity across consumer groups in exchange for resilient, horizontally scalable real-time fan-out.",
    },
    {
      decision:
        "Dedicated search cluster (Typesense / Elasticsearch) alongside MongoDB",
      rationale:
        "Prevents full-collection regex/scan pressure on primary profile and organization collections during faceted search.",
      tradeoff:
        "Requires asynchronous index synchronization pipelines on profile updates instead of single-write ACID queries.",
    },
  ],
  faithbook: [
    {
      decision:
        "Hierarchical RBAC enforced in Firestore Rules + Cloud Functions",
      rationale:
        "Separates Super Admin, Region, Diocese, Zone, and Parish scopes cleanly across both Flutter mobile and Web portals.",
      tradeoff:
        "Requires structured denormalized hierarchy claims on tokens to keep security rule lookups bounded.",
    },
    {
      decision: "Strict development and production Firebase project isolation",
      rationale:
        "Eliminates accidental schema, rule, or push-notification mutations against live community data.",
      tradeoff:
        "Requires automated deployment workflows across paired environments instead of manual single-project edits.",
    },
  ],
  "call-driver-now": [
    {
      decision:
        "Separate driver and customer client applications backed by unified APIs",
      rationale:
        "Isolates background geolocation tracking and dispatch state transitions from rider booking ergonomics.",
      tradeoff:
        "Maintains two release lifecycles synced against shared API contracts and WebSocket event schemas.",
    },
  ],
  "smart-bharat-solutions": [
    {
      decision:
        "Event-triggered Cloud Functions for SMS, WhatsApp, and email dispatch",
      rationale:
        "Keeps booking confirmations reliable and decoupled from external messaging vendor latency.",
      tradeoff:
        "Demands idempotent trigger guards so Firestore document updates never double-notify customers.",
    },
  ],
  "printype-studio": [
    {
      decision: "Clerk session identity paired with Firebase data persistence",
      rationale:
        "Delivers fast multi-tenant user session UX while retaining reactive document synchronization in the studio workspace.",
      tradeoff:
        "Requires server-verified token bridging between Clerk auth state and Firebase storage rules.",
    },
  ],
  "employee-management-system": [
    {
      decision:
        "Modular HR workflow isolation (attendance, leave, payroll, offboarding)",
      rationale:
        "Allows organization-level rule changes and multi-step approvals without cross-module regressions.",
      tradeoff:
        "Audit trails and employee status transitions must be coordinated consistently across modules.",
    },
  ],
  "environment-manager": [
    {
      decision:
        "Strict environment isolation between dev and production `.env` workspaces",
      rationale:
        "Prevents accidental leakage or overwrite of production secrets during routine developer workflow uploads and exports.",
      tradeoff:
        "Enforces stricter per-environment permission checks and explicit promotion workflows.",
    },
  ],
};
