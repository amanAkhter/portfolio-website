"use client";

import { RotateCcw } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Section } from "@/components/Section";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { ProfessionalData } from "@/lib/content/types";
import { cn } from "@/lib/utils/cn";

// ── Graph Data Model ──────────────────────────────────────────────────────────

type NodeGroup = "core" | "domain" | "skill" | "emerging";

type NodeDef = {
  id: string;
  label: string;
  group: NodeGroup;
  domain?: string;
  shortLabel?: string;
};

type LinkDef = {
  source: string;
  target: string;
  strength?: number;
};

// 6 Architectural Domains
const DOMAINS: Array<{
  id: string;
  label: string;
  shortLabel: string;
  code: string;
}> = [
  {
    id: "dom-backend",
    label: "Backend Architecture",
    shortLabel: "BACKEND",
    code: "SRV",
  },
  {
    id: "dom-frontend",
    label: "Frontend Systems",
    shortLabel: "FRONTEND",
    code: "UI",
  },
  {
    id: "dom-databases",
    label: "Data Persistence",
    shortLabel: "DATABASES",
    code: "DB",
  },
  {
    id: "dom-cloud",
    label: "Cloud & DevOps",
    shortLabel: "CLOUD & OPS",
    code: "OPS",
  },
  {
    id: "dom-realtime",
    label: "Distributed & Stream",
    shortLabel: "REAL-TIME",
    code: "RT",
  },
  {
    id: "dom-ai",
    label: "AI & Neural Systems",
    shortLabel: "AI / ML",
    code: "AI",
  },
];

const DOMAIN_NODES: NodeDef[] = [
  {
    id: "core",
    label: "Aman Akhter",
    group: "core",
    shortLabel: "Aman Akhter",
  },
  ...DOMAINS.map((d) => ({
    id: d.id,
    label: d.label,
    shortLabel: d.shortLabel,
    group: "domain" as const,
  })),
];

const DEFAULT_SKILL_NODES: NodeDef[] = [
  // Backend
  { id: "nodejs", label: "Node.js", group: "skill", domain: "dom-backend" },
  {
    id: "typescript",
    label: "TypeScript",
    group: "skill",
    domain: "dom-backend",
  },
  {
    id: "expressjs",
    label: "Express.js",
    group: "skill",
    domain: "dom-backend",
  },
  { id: "nestjs", label: "NestJS", group: "skill", domain: "dom-backend" },
  { id: "java", label: "Java", group: "skill", domain: "dom-backend" },
  { id: "go", label: "Go", group: "skill", domain: "dom-backend" },
  { id: "restapi", label: "REST APIs", group: "skill", domain: "dom-backend" },

  // Frontend
  { id: "react", label: "React", group: "skill", domain: "dom-frontend" },
  { id: "nextjs", label: "Next.js", group: "skill", domain: "dom-frontend" },
  {
    id: "tailwind",
    label: "Tailwind CSS",
    group: "skill",
    domain: "dom-frontend",
  },
  {
    id: "javascript",
    label: "JavaScript",
    group: "skill",
    domain: "dom-frontend",
  },

  // Databases
  { id: "mongodb", label: "MongoDB", group: "skill", domain: "dom-databases" },
  {
    id: "postgresql",
    label: "PostgreSQL",
    group: "skill",
    domain: "dom-databases",
  },
  {
    id: "firestore",
    label: "Firestore",
    group: "skill",
    domain: "dom-databases",
  },
  { id: "redis", label: "Redis", group: "skill", domain: "dom-databases" },
  {
    id: "elasticsearch",
    label: "Elasticsearch",
    group: "skill",
    domain: "dom-databases",
  },

  // Cloud & DevOps
  { id: "aws", label: "AWS", group: "skill", domain: "dom-cloud" },
  { id: "gcp", label: "Google Cloud", group: "skill", domain: "dom-cloud" },
  {
    id: "cloudflare",
    label: "Cloudflare",
    group: "skill",
    domain: "dom-cloud",
  },
  { id: "docker", label: "Docker", group: "skill", domain: "dom-cloud" },
  { id: "nginx", label: "Nginx", group: "skill", domain: "dom-cloud" },
  {
    id: "ghactions",
    label: "GitHub Actions",
    group: "skill",
    domain: "dom-cloud",
  },

  // Real-Time & Distributed
  { id: "kafka", label: "Kafka", group: "skill", domain: "dom-realtime" },
  {
    id: "socketio",
    label: "Socket.IO",
    group: "skill",
    domain: "dom-realtime",
  },
  {
    id: "microservices",
    label: "Microservices",
    group: "skill",
    domain: "dom-realtime",
  },
  { id: "pubsub", label: "Pub/Sub", group: "skill", domain: "dom-realtime" },

  // AI / ML (Emerging)
  { id: "rag", label: "RAG Systems", group: "emerging", domain: "dom-ai" },
  { id: "llm", label: "LLM Agents", group: "emerging", domain: "dom-ai" },
  { id: "ai-infra", label: "AI Infra", group: "emerging", domain: "dom-ai" },
];

function normalizeNodeId(label: string): string {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .trim();
}

function classifySkillDomain(
  label: string,
  tier: "primary" | "secondary" | "emerging",
): string {
  const lower = label.toLowerCase();
  if (
    /mongo|postgres|firestore|redis|elastic|typesense|sql|dynamo|prisma/.test(
      lower,
    )
  ) {
    return "dom-databases";
  }
  if (
    /react|next\.js|nextjs|tailwind|javascript|front|flutter|css|html|full stack/.test(
      lower,
    )
  ) {
    return "dom-frontend";
  }
  if (
    /aws|gcp|google cloud|firebase|cloudflare|docker|kubernetes|nginx|ci\/cd|github|cloud|linux/.test(
      lower,
    )
  ) {
    return "dom-cloud";
  }
  if (
    /kafka|socket|microservice|distributed|pub\/sub|system design|event|real-time|realtime/.test(
      lower,
    )
  ) {
    return "dom-realtime";
  }
  if (
    /\bai\b|machine learning|\bml\b|\brag\b|\bllm\b|neural|agent/.test(lower)
  ) {
    return "dom-ai";
  }
  if (
    /node|typescript|express|nest|java|\bgo\b|rust|rest|graphql|api|backend|python/.test(
      lower,
    )
  ) {
    return "dom-backend";
  }
  return tier === "emerging" ? "dom-ai" : "dom-backend";
}

function buildGraphData(skills?: ProfessionalData["skills"]): {
  skillNodes: NodeDef[];
  allNodes: NodeDef[];
  links: LinkDef[];
} {
  const hasSkills =
    skills &&
    skills.primary.length + skills.secondary.length + skills.emerging.length >
      0;

  let skillNodes: NodeDef[];
  if (hasSkills) {
    const seenIds = new Set<string>();
    const entries: Array<{
      name: string;
      tier: "primary" | "secondary" | "emerging";
    }> = [
      ...skills.primary.map((name) => ({ name, tier: "primary" as const })),
      ...skills.secondary.map((name) => ({ name, tier: "secondary" as const })),
      ...skills.emerging.map((name) => ({ name, tier: "emerging" as const })),
    ];

    skillNodes = [];
    for (const entry of entries) {
      const id = normalizeNodeId(entry.name);
      if (!id || seenIds.has(id)) continue;
      seenIds.add(id);
      skillNodes.push({
        id,
        label: entry.name,
        group: entry.tier === "emerging" ? "emerging" : "skill",
        domain: classifySkillDomain(entry.name, entry.tier),
      });
    }
  } else {
    skillNodes = DEFAULT_SKILL_NODES;
  }

  const nodeIds = new Set([...DOMAIN_NODES, ...skillNodes].map((n) => n.id));
  const candidateCrossLinks: LinkDef[] = [
    { source: "dom-backend", target: "typescript", strength: 0.6 },
    { source: "dom-frontend", target: "typescript", strength: 0.6 },
    { source: "dom-realtime", target: "redis", strength: 0.6 },
    { source: "dom-databases", target: "redis", strength: 0.6 },
    { source: "dom-cloud", target: "docker", strength: 0.6 },
    { source: "dom-backend", target: "microservices", strength: 0.6 },
    { source: "dom-backend", target: "restapis", strength: 0.6 },
    { source: "dom-backend", target: "restapi", strength: 0.6 },
    { source: "dom-databases", target: "firebase", strength: 0.5 },
    { source: "dom-ai", target: "rag", strength: 0.7 },
    { source: "dom-ai", target: "llmapplications", strength: 0.7 },
    { source: "dom-ai", target: "llm", strength: 0.7 },
  ];

  const links: LinkDef[] = [
    ...DOMAINS.map((d) => ({ source: "core", target: d.id, strength: 1 })),
    ...skillNodes.flatMap((s) =>
      s.domain ? [{ source: s.domain, target: s.id, strength: 0.9 }] : [],
    ),
    ...candidateCrossLinks.filter(
      (l) => nodeIds.has(l.source) && nodeIds.has(l.target),
    ),
  ];

  return {
    skillNodes,
    allNodes: [...DOMAIN_NODES, ...skillNodes],
    links,
  };
}

type PhysNode = NodeDef & {
  r: number;
  mass: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hovered: boolean;
  pinned: boolean;
  seed: number;
};

// Compute set of node IDs that should be illuminated
function computeHighlightedIds(
  filter: string | null,
  hovered: PhysNode | null,
  nodes: PhysNode[],
  skillNodes: NodeDef[],
  links: LinkDef[],
): Set<string> {
  const target = hovered ? hovered.id : filter;
  const set = new Set<string>();
  if (!target || target === "all") return set;

  if (target === "group:core") {
    set.add("core");
    for (const d of DOMAINS) set.add(d.id);
    return set;
  }

  if (target === "group:domain") {
    set.add("core");
    for (const d of DOMAINS) set.add(d.id);
    return set;
  }

  if (target === "group:skill") {
    for (const s of skillNodes) {
      if (s.group === "skill") set.add(s.id);
    }
    for (const d of DOMAINS) set.add(d.id);
    return set;
  }

  if (target === "group:emerging") {
    for (const n of nodes) {
      if (n.group === "emerging") {
        set.add(n.id);
        if (n.domain) set.add(n.domain);
      }
    }
    return set;
  }

  const isDomain = DOMAINS.some((d) => d.id === target);
  if (isDomain) {
    set.add("core");
    set.add(target);
    for (const n of nodes) {
      if (n.domain === target) set.add(n.id);
    }
    for (const l of links) {
      if (l.source === target) set.add(l.target);
      if (l.target === target) set.add(l.source);
    }
    return set;
  }

  // Specific single node
  set.add(target);
  const n = nodes.find((node) => node.id === target);
  if (n?.domain) set.add(n.domain);
  for (const l of links) {
    if (l.source === target) set.add(l.target);
    if (l.target === target) set.add(l.source);
  }

  return set;
}

// ── Component ─────────────────────────────────────────────────────────────────

export function InteractiveGraph({
  skills,
}: {
  skills?: ProfessionalData["skills"];
}) {
  const { skillNodes, allNodes, links } = useMemo(
    () => buildGraphData(skills),
    [skills],
  );
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const nodesRef = useRef<PhysNode[]>([]);
  const [hoveredNode, setHoveredNode] = useState<PhysNode | null>(null);
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const activeFilterRef = useRef<string | null>(null);
  activeFilterRef.current = activeFilter;
  const mouseRef = useRef({
    x: -9999,
    y: -9999,
    dragged: null as PhysNode | null,
    isDown: false,
  });
  const frameRef = useRef<number>(0);

  // Initialize node constellation in an architectural, organically clustered layout
  const initNodes = useCallback(
    (w: number, h: number) => {
      const cx = w / 2;
      const cy = h / 2;
      const isMobile = w < 768;
      const scale = Math.min(w / 1000, h / 650, 1);

      const rDomain = (isMobile ? 90 : 115) * scale;
      const rSkillDist = (isMobile ? 52 : 65) * scale;

      const nodes: PhysNode[] = [];

      // 1. Core Node (System Architect) - sized to fit text without clipping
      nodes.push({
        id: "core",
        label: "Aman Akhter",
        shortLabel: "Aman Akhter",
        group: "core",
        r: isMobile ? 36 : 42,
        mass: 12,
        x: cx,
        y: cy,
        vx: 0,
        vy: 0,
        hovered: false,
        pinned: true,
        seed: 0,
      });

      // 2. Domain Hubs
      DOMAINS.forEach((d, i) => {
        const angle = (i / DOMAINS.length) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(angle) * rDomain;
        const y = cy + Math.sin(angle) * rDomain;

        nodes.push({
          id: d.id,
          label: d.label,
          shortLabel: d.shortLabel,
          group: "domain",
          r: isMobile ? 22 : 26,
          mass: 5,
          x,
          y,
          vx: 0,
          vy: 0,
          hovered: false,
          pinned: false,
          seed: i + 1,
        });

        // 3. Satellite Skills clustered in an arc directly outside this domain
        const skillsInDomain = skillNodes.filter((s) => s.domain === d.id);
        const skillCount = skillsInDomain.length;
        const fanSpread = Math.PI * 0.55;

        skillsInDomain.forEach((s, j) => {
          const offsetAngle =
            skillCount > 1 ? (j / (skillCount - 1) - 0.5) * fanSpread : 0;
          const skillAngle = angle + offsetAngle;
          const stagger = j % 2 === 0 ? 0 : isMobile ? 12 : 16;
          const dist = rSkillDist + stagger;

          const sx = x + Math.cos(skillAngle) * dist;
          const sy = y + Math.sin(skillAngle) * dist;

          nodes.push({
            ...s,
            r:
              s.group === "emerging"
                ? isMobile
                  ? 14
                  : 16
                : isMobile
                  ? 13
                  : 15,
            mass: s.group === "emerging" ? 2.2 : 1.6,
            x: sx,
            y: sy,
            vx: 0,
            vy: 0,
            hovered: false,
            pinned: false,
            seed: (i + 1) * 10 + j,
          });
        });
      });

      nodesRef.current = nodes;
    },
    [skillNodes],
  );

  const recenter = useCallback(() => {
    if (!containerRef.current) return;
    const { width, height } = containerRef.current.getBoundingClientRect();
    initNodes(width, height);
    setActiveFilter(null);
  }, [initNodes]);

  useEffect(() => {
    if (reduced || !canvasRef.current || !containerRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      if (!containerRef.current) return;
      const { width, height } = containerRef.current.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (nodesRef.current.length === 0) {
        initNodes(width, height);
      } else {
        const core = nodesRef.current.find((n) => n.id === "core");
        if (core) {
          core.x = width / 2;
          core.y = height / 2;
        }
      }
    };

    window.addEventListener("resize", resize);
    resize();

    // ── Free-Floating Knowledge Graph Simulation ────────────────────────────
    const simulate = (time: number) => {
      const ns = nodesRef.current;
      const W = canvas.width / (window.devicePixelRatio || 1);
      const H = canvas.height / (window.devicePixelRatio || 1);
      const cx = W / 2;
      const cy = H / 2;
      const scale = Math.min(W / 1000, H / 650, 1);

      // 1. Cosmic Central Gravity & Harmonic Zero-Gravity Breathing
      const CENTER_K = 0.0006;
      ns.forEach((n) => {
        if (n.id === "core") {
          n.vx += (cx - n.x) * 0.05;
          n.vy += (cy - n.y) * 0.05;
          return;
        }

        n.vx += (cx - n.x) * CENTER_K;
        n.vy += (cy - n.y) * CENTER_K;

        const breath = Math.sin(time * 0.0008 + n.seed) * 0.035;
        n.vx += Math.cos(n.seed * 2) * breath;
        n.vy += Math.sin(n.seed * 2) * breath;
      });

      // 2. Pairwise Repulsion with smooth distance falloff
      const maxRepulseDist = 160 * scale;
      const maxRepulseDist2 = maxRepulseDist * maxRepulseDist;
      const REPULSION = 1400 * scale;

      for (let i = 0; i < ns.length; i++) {
        for (let j = i + 1; j < ns.length; j++) {
          const a = ns[i];
          const b = ns[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > maxRepulseDist2 || d2 === 0) continue;

          const d = Math.sqrt(d2);
          const falloff = 1 - d / maxRepulseDist;
          const f = (REPULSION / (d2 + 250)) * falloff;
          const fx = (dx / d) * f;
          const fy = (dy / d) * f;

          if (a.id !== "core") {
            a.vx -= fx / a.mass;
            a.vy -= fy / a.mass;
          }
          if (b.id !== "core") {
            b.vx += fx / b.mass;
            b.vy += fy / b.mass;
          }
        }
      }

      // 3. Elastic Spring Links
      const LINK_DIST_CORE = 115 * scale;
      const LINK_DIST_DOMAIN = 65 * scale;
      const LINK_DIST_CROSS = 95 * scale;
      const LINK_K = 0.035;

      links.forEach((link) => {
        const s = ns.find((n) => n.id === link.source);
        const t = ns.find((n) => n.id === link.target);
        if (!s || !t) return;

        const dx = t.x - s.x;
        const dy = t.y - s.y;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;

        let targetD = LINK_DIST_DOMAIN;
        if (s.id === "core" || t.id === "core") {
          targetD = LINK_DIST_CORE;
        } else if (s.group === "domain" && t.group === "domain") {
          targetD = LINK_DIST_CORE * 1.5;
        } else if (link.strength && link.strength < 0.7) {
          targetD = LINK_DIST_CROSS;
        }

        const f = (d - targetD) * LINK_K * (link.strength ?? 1);
        const fx = (dx / d) * f;
        const fy = (dy / d) * f;

        if (s.id !== "core") {
          s.vx += fx / s.mass;
          s.vy += fy / s.mass;
        }
        if (t.id !== "core") {
          t.vx -= fx / t.mass;
          t.vy -= fy / t.mass;
        }
      });

      // 4. Cursor Interaction
      const { x: mx, y: my, dragged } = mouseRef.current;
      if (dragged) {
        dragged.x = mx;
        dragged.y = my;
        dragged.vx = 0;
        dragged.vy = 0;
      } else if (mx > -999) {
        ns.forEach((n) => {
          if (n.id === "core") return;
          const dx = n.x - mx;
          const dy = n.y - my;
          const d2 = dx * dx + dy * dy;
          if (d2 < 10000 && d2 > 0) {
            const d = Math.sqrt(d2);
            const f = 250 / d2;
            n.vx += ((dx / d) * f) / n.mass;
            n.vy += ((dy / d) * f) / n.mass;
          }
        });
      }

      // 5. Integration, Damping & Radial Safety Cushion
      const DAMPING = 0.85;
      const maxRadius = Math.min(W, H) * 0.43;

      ns.forEach((n) => {
        n.vx *= DAMPING;
        n.vy *= DAMPING;

        const distFromCenter = Math.hypot(n.x - cx, n.y - cy);
        if (distFromCenter > maxRadius) {
          const overflow = distFromCenter - maxRadius;
          const push = overflow * 0.05;
          n.vx -= ((n.x - cx) / distFromCenter) * push;
          n.vy -= ((n.y - cy) / distFromCenter) * push;
        }

        const speed = Math.hypot(n.vx, n.vy);
        if (speed > 8) {
          n.vx = (n.vx / speed) * 8;
          n.vy = (n.vy / speed) * 8;
        }

        if (n !== dragged) {
          n.x += n.vx;
          n.y += n.vy;
        }
      });
    };

    // ── Architectural Canvas Rendering ──────────────────────────────────────
    const draw = (time: number) => {
      const ns = nodesRef.current;
      const W = canvas.width / (window.devicePixelRatio || 1);
      const H = canvas.height / (window.devicePixelRatio || 1);
      const cx = W / 2;
      const cy = H / 2;
      const isMobile = W < 768;
      const scale = Math.min(W / 1000, H / 650, 1);

      ctx.clearRect(0, 0, W, H);

      // 1. Technical Blueprint Coordinate Grid
      ctx.save();
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.035)";

      // Concentric topology orbits aligned with free-floating cluster
      const orbits = isMobile ? [90, 160] : [115 * scale, 195 * scale];
      ctx.setLineDash([2, 6]);
      orbits.forEach((r) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Technical micro crosshairs at intersections
      ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
      const crossSpacing = isMobile ? 120 : 160;
      const crossSize = 3;
      for (let x = crossSpacing; x < W; x += crossSpacing) {
        for (let y = crossSpacing; y < H; y += crossSpacing) {
          ctx.beginPath();
          ctx.moveTo(x - crossSize, y);
          ctx.lineTo(x + crossSize, y);
          ctx.moveTo(x, y - crossSize);
          ctx.lineTo(x, y + crossSize);
          ctx.stroke();
        }
      }
      ctx.restore();

      // Determine active highlight neighborhood
      const hovered = ns.find((n) => n.hovered) || null;
      const highlightedIds = computeHighlightedIds(
        activeFilterRef.current,
        hovered,
        ns,
        skillNodes,
        links,
      );
      const hasHighlight = highlightedIds.size > 0;

      // 2. Render Architectural Links
      links.forEach((link, idx) => {
        const s = ns.find((n) => n.id === link.source);
        const t = ns.find((n) => n.id === link.target);
        if (!s || !t) return;

        const isLinkActive =
          hasHighlight && highlightedIds.has(s.id) && highlightedIds.has(t.id);
        const isLinkDimmed = hasHighlight && !isLinkActive;

        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(t.x, t.y);

        if (isLinkActive) {
          ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
          ctx.lineWidth = 1.6;
          ctx.shadowColor = "rgba(255, 255, 255, 0.45)";
          ctx.shadowBlur = 8;
        } else if (isLinkDimmed) {
          ctx.strokeStyle = "rgba(255, 255, 255, 0.02)";
          ctx.lineWidth = 0.7;
          ctx.shadowBlur = 0;
        } else {
          ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
          ctx.lineWidth = 0.9;
          ctx.shadowBlur = 0;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Micro Data Pulse along active or primary links
        if (!isLinkDimmed) {
          const pulseSpeed = 0.00035;
          const progress = (time * pulseSpeed + idx * 0.17) % 1;
          const px = s.x + (t.x - s.x) * progress;
          const py = s.y + (t.y - s.y) * progress;

          ctx.beginPath();
          ctx.arc(px, py, isLinkActive ? 1.8 : 1.2, 0, Math.PI * 2);
          ctx.fillStyle = isLinkActive
            ? "#ffffff"
            : "rgba(255, 255, 255, 0.35)";
          ctx.fill();
        }
      });

      // 3. Render Nodes
      const drawOrder: NodeGroup[] = ["skill", "emerging", "domain", "core"];
      const sorted = [...ns].sort(
        (a, b) => drawOrder.indexOf(a.group) - drawOrder.indexOf(b.group),
      );

      sorted.forEach((n) => {
        const isHighlighted = highlightedIds.has(n.id);
        const isDimmed = hasHighlight && !isHighlighted;
        const isDirectHover = n.hovered;
        const alpha = isDimmed ? 0.16 : 1;

        ctx.save();
        ctx.globalAlpha = alpha;

        // Subtle glow halo
        if (isDirectHover || (isHighlighted && n.group !== "skill")) {
          const glowR = n.r * (isDirectHover ? 2.1 : 1.7);
          const grd = ctx.createRadialGradient(
            n.x,
            n.y,
            n.r * 0.5,
            n.x,
            n.y,
            glowR,
          );
          grd.addColorStop(
            0,
            n.group === "emerging"
              ? "rgba(180, 140, 255, 0.3)"
              : "rgba(255, 255, 255, 0.25)",
          );
          grd.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.beginPath();
          ctx.arc(n.x, n.y, glowR, 0, Math.PI * 2);
          ctx.fillStyle = grd;
          ctx.fill();
        }

        // Draw Node Geometry
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);

        if (n.group === "core") {
          // Luminous Architectural Core
          const crd = ctx.createRadialGradient(
            n.x - n.r * 0.3,
            n.y - n.r * 0.3,
            0,
            n.x,
            n.y,
            n.r,
          );
          crd.addColorStop(0, "#ffffff");
          crd.addColorStop(0.85, "#f1f5f9");
          crd.addColorStop(1, "#e2e8f0");
          ctx.fillStyle = crd;
          ctx.fill();

          ctx.lineWidth = 1.2;
          ctx.strokeStyle = "rgba(0, 0, 0, 0.15)";
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r + 5, 0, Math.PI * 2);
          ctx.setLineDash([3, 4]);
          ctx.lineWidth = 1;
          ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
          ctx.stroke();
          ctx.setLineDash([]);
        } else if (n.group === "domain") {
          // Dark Slate Glass Hub
          ctx.fillStyle =
            isDirectHover || isHighlighted
              ? "rgba(30, 41, 59, 0.98)"
              : "rgba(15, 23, 42, 0.95)";
          ctx.fill();

          ctx.lineWidth = isDirectHover || isHighlighted ? 1.8 : 1.2;
          ctx.strokeStyle =
            isDirectHover || isHighlighted
              ? "rgba(255, 255, 255, 0.9)"
              : "rgba(255, 255, 255, 0.38)";
          ctx.stroke();
        } else if (n.group === "emerging") {
          // Subtle Violet / Neural Emerging Paradigm
          ctx.fillStyle =
            isDirectHover || isHighlighted
              ? "rgba(45, 28, 68, 0.98)"
              : "rgba(22, 14, 34, 0.94)";
          ctx.fill();

          ctx.lineWidth = isDirectHover || isHighlighted ? 1.6 : 1.1;
          ctx.strokeStyle =
            isDirectHover || isHighlighted
              ? "rgba(216, 180, 254, 0.95)"
              : "rgba(168, 85, 247, 0.45)";
          ctx.stroke();
        } else {
          // High-contrast Obsidian Technical Skill Disc
          ctx.fillStyle =
            isDirectHover || isHighlighted
              ? "rgba(30, 41, 59, 0.98)"
              : "rgba(12, 16, 26, 0.92)";
          ctx.fill();

          ctx.lineWidth = isDirectHover || isHighlighted ? 1.5 : 1;
          ctx.strokeStyle =
            isDirectHover || isHighlighted
              ? "rgba(255, 255, 255, 0.85)"
              : "rgba(255, 255, 255, 0.18)";
          ctx.stroke();
        }

        // 4. Typography & Labels
        ctx.save();
        ctx.translate(n.x, n.y);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        if (n.group === "core") {
          ctx.fillStyle = "#090d16";
          ctx.font =
            "700 11.5px ui-sans-serif, system-ui, -apple-system, sans-serif";
          ctx.fillText("Aman Akhter", 0, -4);

          ctx.fillStyle = "rgba(9, 13, 22, 0.7)";
          ctx.font = "600 7.5px ui-monospace, SFMono-Regular, monospace";
          ctx.fillText("ARCHITECT", 0, 8);
        } else if (n.group === "domain") {
          ctx.fillStyle = "#ffffff";
          ctx.font = "600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace";

          const label = n.shortLabel || n.label;
          const words = label.split(" ");
          if (words.length > 1) {
            ctx.fillText(words[0], 0, -5);
            ctx.fillText(words.slice(1).join(" "), 0, 6);
          } else {
            ctx.fillText(label, 0, 0);
          }
        } else {
          ctx.fillStyle =
            n.group === "emerging"
              ? isHighlighted
                ? "#f3e8ff"
                : "#d8b4fe"
              : isDirectHover || isHighlighted
                ? "#ffffff"
                : "#cbd5e1";

          const fontSize = isMobile ? 8.5 : 9.5;
          ctx.font = `500 ${fontSize}px ui-sans-serif, system-ui, -apple-system, sans-serif`;

          const words = n.label.split(" ");
          if (words.length > 1 && n.label.length > 8) {
            const mid = Math.ceil(words.length / 2);
            ctx.fillText(words.slice(0, mid).join(" "), 0, -fontSize * 0.55);
            ctx.fillText(words.slice(mid).join(" "), 0, fontSize * 0.55);
          } else {
            ctx.fillText(n.label, 0, 0);
          }
        }

        ctx.restore();
        ctx.restore();
      });
    };

    let inView = true;
    const loop = (time: number) => {
      frameRef.current = 0;
      if (!inView || document.hidden) return;
      simulate(time);
      draw(time);
      frameRef.current = requestAnimationFrame(loop);
    };
    const startLoop = () => {
      if (!frameRef.current && inView && !document.hidden) {
        frameRef.current = requestAnimationFrame(loop);
      }
    };
    const stopLoop = () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = 0;
      }
    };
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 },
    );
    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    if (containerRef.current) io.observe(containerRef.current);
    document.addEventListener("visibilitychange", onVisibilityChange);
    startLoop();

    // ── Pointer Handlers ────────────────────────────────────────────────────
    const toCanvasPos = (e: MouseEvent | Touch) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const hitNode = (x: number, y: number): PhysNode | null => {
      const ns = nodesRef.current;
      for (let i = ns.length - 1; i >= 0; i--) {
        const n = ns[i];
        const dx = n.x - x;
        const dy = n.y - y;
        if (dx * dx + dy * dy <= (n.r + 8) * (n.r + 8)) return n;
      }
      return null;
    };

    const onMove = (e: MouseEvent) => {
      const { x, y } = toCanvasPos(e);
      mouseRef.current.x = x;
      mouseRef.current.y = y;

      if (mouseRef.current.dragged) {
        mouseRef.current.dragged.x = x;
        mouseRef.current.dragged.y = y;
        return;
      }

      const ns = nodesRef.current;
      let hov: PhysNode | null = null;
      for (let i = 0; i < ns.length; i++) {
        const n = ns[i];
        const dx = n.x - x;
        const dy = n.y - y;
        const hit = dx * dx + dy * dy <= (n.r + 8) * (n.r + 8);
        n.hovered = hit;
        if (hit) hov = n;
      }

      canvas.style.cursor = hov ? "grab" : "crosshair";
      setHoveredNode(hov);
    };

    const onDown = (e: MouseEvent) => {
      const { x, y } = toCanvasPos(e);
      mouseRef.current.isDown = true;
      const hit = hitNode(x, y);
      if (hit) {
        mouseRef.current.dragged = hit;
        canvas.style.cursor = "grabbing";

        // Clicking a node toggles its highlight
        setActiveFilter((prev) => (prev === hit.id ? null : hit.id));
      } else {
        // Clicking canvas background clears selection
        setActiveFilter(null);
      }
    };

    const onUp = () => {
      if (mouseRef.current.dragged) {
        mouseRef.current.dragged = null;
      }
      mouseRef.current.isDown = false;
      canvas.style.cursor = "crosshair";
    };

    const onLeave = () => {
      mouseRef.current.x = -9999;
      mouseRef.current.y = -9999;
      mouseRef.current.dragged = null;
      mouseRef.current.isDown = false;
      nodesRef.current.forEach((n) => {
        n.hovered = false;
      });
      setHoveredNode(null);
      canvas.style.cursor = "crosshair";
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        const touch = e.touches[0];
        const { x, y } = toCanvasPos(touch);
        mouseRef.current.x = x;
        mouseRef.current.y = y;
        if (mouseRef.current.dragged) {
          mouseRef.current.dragged.x = x;
          mouseRef.current.dragged.y = y;
          e.preventDefault();
        }
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        const touch = e.touches[0];
        const { x, y } = toCanvasPos(touch);
        const hit = hitNode(x, y);
        if (hit) {
          mouseRef.current.dragged = hit;
          setHoveredNode(hit);
          setActiveFilter((prev) => (prev === hit.id ? null : hit.id));
          e.preventDefault();
        }
      }
    };

    const onTouchEnd = () => {
      if (mouseRef.current.dragged) {
        mouseRef.current.dragged = null;
      }
      setHoveredNode(null);
    };

    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    canvas.addEventListener("mouseleave", onLeave);

    canvas.addEventListener("touchmove", onTouchMove, { passive: false });
    canvas.addEventListener("touchstart", onTouchStart, { passive: false });
    window.addEventListener("touchend", onTouchEnd);

    return () => {
      stopLoop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      canvas.removeEventListener("mouseleave", onLeave);

      canvas.removeEventListener("touchmove", onTouchMove);
      canvas.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [reduced, initNodes, links, skillNodes]);

  // Derived highlighted set for reduced-motion view
  const currentHighlightedIds = computeHighlightedIds(
    activeFilter,
    hoveredNode,
    nodesRef.current,
    skillNodes,
    links,
  );

  return (
    <Section
      id="graph"
      index="08"
      title="The network of systems."
      kicker="08 — Technical Topology"
    >
      <p className="mb-6 max-w-xl text-sm text-muted-foreground">
        An interactive topological map of architectural domains, production
        runtimes, and engineering competencies — live simulated in real-time.
      </p>

      {/* Selectable Type Highlights & Filter Bar */}
      <div className="mb-4 flex flex-col gap-3">
        {/* Row 1: Subsystem Domain Types + Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[0.6rem] uppercase tracking-widest text-muted-foreground/60 mr-1 hidden sm:inline">
              DOMAIN:
            </span>
            <button
              type="button"
              onClick={() => setActiveFilter(null)}
              className={cn(
                "px-2.5 py-1 rounded font-mono text-[0.62rem] uppercase tracking-wider transition-colors border",
                activeFilter === null
                  ? "border-foreground bg-foreground text-background font-semibold"
                  : "border-border/40 bg-surface/50 text-muted-foreground hover:text-foreground hover:border-border",
              )}
            >
              All
            </button>
            {DOMAINS.map((d) => {
              const isActive = activeFilter === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setActiveFilter(isActive ? null : d.id)}
                  className={cn(
                    "px-2.5 py-1 rounded font-mono text-[0.62rem] uppercase tracking-wider transition-colors border",
                    isActive
                      ? "border-foreground bg-foreground/15 text-foreground font-semibold shadow-[0_0_12px_rgba(255,255,255,0.15)]"
                      : "border-border/40 bg-surface/50 text-muted-foreground hover:text-foreground hover:border-border",
                  )}
                >
                  {d.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Action Controls & Telemetry Stats */}
          <div className="flex items-center gap-3 ml-auto">
            <span className="hidden lg:inline font-mono text-[0.62rem] uppercase tracking-widest text-muted-foreground/60">
              {allNodes.length} Nodes · {links.length} Links
            </span>
            <button
              type="button"
              onClick={recenter}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-border/40 bg-surface/50 font-mono text-[0.62rem] uppercase tracking-wider text-muted-foreground hover:text-foreground hover:border-border transition-colors"
              title="Reset constellation to default positions"
            >
              <RotateCcw className="size-3" />
              <span>Recenter</span>
            </button>
          </div>
        </div>

        {/* Row 2: Node Classification Types */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted-foreground">
          <span className="text-muted-foreground/60 text-[0.6rem] mr-0.5">
            TYPE:
          </span>

          <button
            type="button"
            onClick={() =>
              setActiveFilter(
                activeFilter === "group:core" ? null : "group:core",
              )
            }
            className={cn(
              "inline-flex items-center gap-1.5 px-2 py-0.5 rounded transition-colors",
              activeFilter === "group:core"
                ? "text-foreground font-semibold bg-foreground/10"
                : "hover:text-foreground",
            )}
          >
            <span className="size-2 rounded-full bg-foreground" />
            <span>Core System</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveFilter(
                activeFilter === "group:domain" ? null : "group:domain",
              )
            }
            className={cn(
              "inline-flex items-center gap-1.5 px-2 py-0.5 rounded transition-colors",
              activeFilter === "group:domain"
                ? "text-foreground font-semibold bg-foreground/10"
                : "hover:text-foreground",
            )}
          >
            <span className="size-2 rounded-full border border-foreground/60 bg-foreground/15" />
            <span>Domain Hubs</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveFilter(
                activeFilter === "group:skill" ? null : "group:skill",
              )
            }
            className={cn(
              "inline-flex items-center gap-1.5 px-2 py-0.5 rounded transition-colors",
              activeFilter === "group:skill"
                ? "text-foreground font-semibold bg-foreground/10"
                : "hover:text-foreground",
            )}
          >
            <span className="size-2 rounded-full border border-foreground/30 bg-surface" />
            <span>Production Skills</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveFilter(
                activeFilter === "group:emerging" ? null : "group:emerging",
              )
            }
            className={cn(
              "inline-flex items-center gap-1.5 px-2 py-0.5 rounded transition-colors",
              activeFilter === "group:emerging"
                ? "text-purple-300 font-semibold bg-purple-950/40"
                : "text-purple-300/80 hover:text-purple-300",
            )}
          >
            <span className="size-2 rounded-full border border-purple-400/80 bg-purple-950/60" />
            <span>Emerging / AI</span>
          </button>
        </div>
      </div>

      {/* Main Graph Panel */}
      <div
        ref={containerRef}
        className="panel relative w-full h-[580px] md:h-[660px] overflow-hidden"
      >
        {/* Ambient Dark Core Lighting */}
        <div
          className="absolute inset-0 pointer-events-none opacity-40"
          style={{
            background:
              "radial-gradient(ellipse 70% 60% at 50% 50%, color-mix(in oklab, var(--surface-2) 60%, transparent) 0%, transparent 100%)",
          }}
        />

        {/* Technical Coordinate Scale Legend at Top-Left */}
        <div className="absolute top-4 left-5 pointer-events-none z-10 flex flex-col gap-0.5 font-mono text-[0.6rem] uppercase tracking-widest text-muted-foreground/50">
          <span>{"ARCH // SYSTEM_TOPOLOGY_V2"}</span>
          <span>MODE: FREE_FLOATING_CONSTELLATION</span>
        </div>

        {/* Dynamic Telemetry HUD at Top-Right */}
        <div className="absolute top-4 right-5 pointer-events-none z-10 font-mono text-[0.62rem] uppercase tracking-widest">
          {hoveredNode ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded border border-border/60 bg-surface/90 backdrop-blur-md text-foreground">
              <span className="size-1.5 rounded-full bg-foreground animate-pulse" />
              <span className="font-semibold">{hoveredNode.label}</span>
              <span className="text-muted-foreground/50">/</span>
              <span className="text-muted-foreground">
                {hoveredNode.group === "core"
                  ? "SYSTEM CORE"
                  : hoveredNode.group === "domain"
                    ? "DOMAIN HUB"
                    : hoveredNode.group === "emerging"
                      ? "EMERGING TECH"
                      : "PRODUCTION RUNTIME"}
              </span>
            </div>
          ) : activeFilter ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded border border-border/60 bg-surface/90 backdrop-blur-md text-foreground">
              <span className="size-1.5 rounded-full bg-foreground animate-pulse" />
              <span className="text-muted-foreground">HIGHLIGHT:</span>
              <span className="font-semibold text-foreground">
                {activeFilter.startsWith("group:")
                  ? activeFilter.replace("group:", "").toUpperCase()
                  : (DOMAINS.find((d) => d.id === activeFilter)?.shortLabel ??
                    activeFilter)}
              </span>
              <span className="text-muted-foreground/50">/</span>
              <span className="text-muted-foreground">ACTIVE</span>
            </div>
          ) : (
            <span className="text-muted-foreground/40 hidden sm:inline">
              SELECT TYPE TO HIGHLIGHT · DRAG NODES
            </span>
          )}
        </div>

        {/* Reduced Motion Accessible Fallback */}
        {reduced ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-6 text-center p-8">
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              Technical Knowledge Graph (Reduced Motion Mode)
            </p>
            <div className="flex flex-wrap gap-2 justify-center max-w-2xl">
              {allNodes.map((node) => {
                const isHighlighted =
                  currentHighlightedIds.size === 0 ||
                  currentHighlightedIds.has(node.id);
                return (
                  <span
                    key={node.id}
                    className={cn(
                      "pill font-mono text-xs transition-opacity",
                      node.group === "core" &&
                        "border-foreground text-foreground font-semibold",
                      node.group === "emerging" &&
                        "text-purple-300 border-purple-500/40",
                      !isHighlighted && "opacity-25",
                    )}
                  >
                    {node.label}
                  </span>
                );
              })}
            </div>
          </div>
        ) : (
          <>
            <canvas
              ref={canvasRef}
              role="img"
              aria-label={`Interactive knowledge graph displaying ${allNodes.length} architectural domains and skills across Backend, Frontend, Databases, Cloud, Real-Time, and AI/ML.`}
              className="block w-full h-full touch-none cursor-crosshair"
            />
            <p className="sr-only">
              Technical skills mapped across domains:{" "}
              {skillNodes.map((n) => n.label).join(", ")}.
            </p>
          </>
        )}
      </div>
    </Section>
  );
}
