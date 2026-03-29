"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SplitText } from "@/components/SplitText";
import { useReducedMotion } from "@/hooks/useReducedMotion";

type NodeGroup = "core" | "domain" | "skill" | "emerging";

type NodeDef = {
  id: string;
  label: string;
  group: NodeGroup;
  domain?: string;
};

type LinkDef = { source: string; target: string };

const DOMAIN_NODES: NodeDef[] = [
  { id: "core", label: "Aman Akhter", group: "core" },
  { id: "dom-backend", label: "Backend", group: "domain" },
  { id: "dom-frontend", label: "Frontend", group: "domain" },
  { id: "dom-databases", label: "Databases", group: "domain" },
  { id: "dom-cloud", label: "Cloud & DevOps", group: "domain" },
  { id: "dom-realtime", label: "Real-Time", group: "domain" },
  { id: "dom-ai", label: "AI / ML", group: "domain" },
];

const SKILL_NODES: NodeDef[] = [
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
    label: "Firebase Firestore",
    group: "skill",
    domain: "dom-databases",
  },
  { id: "redis", label: "Redis", group: "skill", domain: "dom-databases" },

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
  {
    id: "kafka",
    label: "Apache Kafka",
    group: "skill",
    domain: "dom-realtime",
  },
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

  // AI / ML (emerging)
  { id: "rag", label: "RAG", group: "emerging", domain: "dom-ai" },
  { id: "llm", label: "LLM Apps", group: "emerging", domain: "dom-ai" },
  {
    id: "ai-infra",
    label: "AI Infrastructure",
    group: "emerging",
    domain: "dom-ai",
  },

  // Cross-cutting skills
  {
    id: "typesense",
    label: "Typesense",
    group: "skill",
    domain: "dom-databases",
  },
  {
    id: "elasticsearch",
    label: "Elasticsearch",
    group: "skill",
    domain: "dom-databases",
  },
];

const ALL_NODES: NodeDef[] = [...DOMAIN_NODES, ...SKILL_NODES];

const LINKS: LinkDef[] = [
  ...DOMAIN_NODES.filter((d) => d.id !== "core").map((d) => ({
    source: "core",
    target: d.id,
  })),
  ...SKILL_NODES.flatMap((s) =>
    s.domain ? [{ source: s.domain, target: s.id }] : [],
  ),
  { source: "dom-backend", target: "typescript" },
  { source: "dom-frontend", target: "typescript" },
  { source: "dom-realtime", target: "redis" },
  { source: "dom-cloud", target: "redis" },
];

const GROUP_COLORS: Record<
  NodeGroup,
  { fill: string; stroke: string; text: string; glow: string }
> = {
  core: {
    fill: "#ffffff",
    stroke: "#ffffff",
    text: "#000000",
    glow: "rgba(255,255,255,0.6)",
  },
  domain: {
    fill: "rgba(255,255,255,0.08)",
    stroke: "rgba(255,255,255,0.45)",
    text: "#e8e8e8",
    glow: "rgba(120,180,255,0.35)",
  },
  skill: {
    fill: "rgba(18,18,22,0.92)",
    stroke: "rgba(255,255,255,0.18)",
    text: "#999999",
    glow: "rgba(100,160,255,0.2)",
  },
  emerging: {
    fill: "rgba(30,20,48,0.90)",
    stroke: "rgba(180,140,255,0.4)",
    text: "#c4a8ff",
    glow: "rgba(180,140,255,0.4)",
  },
};

const DOMAIN_STROKES: Record<string, string> = {
  "dom-backend": "rgba(100,180,255,0.55)",
  "dom-frontend": "rgba(130,230,160,0.50)",
  "dom-databases": "rgba(255,180,90,0.50)",
  "dom-cloud": "rgba(160,200,255,0.50)",
  "dom-realtime": "rgba(200,140,255,0.50)",
  "dom-ai": "rgba(180,140,255,0.55)",
};

const R: Record<NodeGroup, number> = {
  core: 44,
  domain: 28,
  skill: 14,
  emerging: 14,
};

type PhysNode = {
  id: string;
  label: string;
  group: NodeGroup;
  domain?: string;
  r: number;
  mass: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hovered: boolean;
  pinned: boolean;
};

function buildNodes(width: number, height: number): PhysNode[] {
  const cx = width / 2;
  const cy = height / 2;
  const domainCount = DOMAIN_NODES.filter((d) => d.id !== "core").length;

  return ALL_NODES.map((def) => {
    let x: number;
    let y: number;
    if (def.id === "core") {
      x = cx;
      y = cy;
    } else if (def.group === "domain") {
      const di = DOMAIN_NODES.findIndex((d) => d.id === def.id) - 1;
      const angle = (di / domainCount) * Math.PI * 2 - Math.PI / 2;
      const r = Math.min(width, height) * 0.28;
      x = cx + Math.cos(angle) * r + (Math.random() - 0.5) * 20;
      y = cy + Math.sin(angle) * r + (Math.random() - 0.5) * 20;
    } else {
      x = cx + (Math.random() - 0.5) * width * 0.8;
      y = cy + (Math.random() - 0.5) * height * 0.8;
    }

    const mass = def.group === "core" ? 12 : def.group === "domain" ? 6 : 1.5;
    return {
      ...def,
      r: R[def.group],
      mass,
      x,
      y,
      vx: 0,
      vy: 0,
      hovered: false,
      pinned: def.id === "core",
    };
  });
}

export function InteractiveGraph() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const nodesRef = useRef<PhysNode[]>([]);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const mouseRef = useRef({
    x: -9999,
    y: -9999,
    dragged: null as PhysNode | null,
  });
  const frameRef = useRef<number>(0);

  const initNodes = useCallback((w: number, h: number) => {
    nodesRef.current = buildNodes(w, h);
  }, []);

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

    const DAMPING = 0.88;
    const CENTER_K = 0.0003;
    const REPULSION = 2200;
    const LINK_K = 0.004;
    const LINK_DIST_CORE = 200;
    const LINK_DIST_DOMAIN = 140;
    const LINK_DIST_SKILL = 90;

    const simulate = () => {
      const ns = nodesRef.current;
      const W = canvas.width / (window.devicePixelRatio || 1);
      const H = canvas.height / (window.devicePixelRatio || 1);
      const cx = W / 2;
      const cy = H / 2;

      ns.forEach((n) => {
        if (n.pinned) return;
        n.vx += (cx - n.x) * CENTER_K;
        n.vy += (cy - n.y) * CENTER_K;
      });

      for (let i = 0; i < ns.length; i++) {
        for (let j = i + 1; j < ns.length; j++) {
          const a = ns[i];
          const b = ns[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d2 = dx * dx + dy * dy;
          if (d2 === 0 || d2 > 90000) continue;
          const d = Math.sqrt(d2);
          const f = REPULSION / d2;
          const fx = (dx / d) * f;
          const fy = (dy / d) * f;
          if (!a.pinned) {
            a.vx -= fx / a.mass;
            a.vy -= fy / a.mass;
          }
          if (!b.pinned) {
            b.vx += fx / b.mass;
            b.vy += fy / b.mass;
          }
        }
      }

      LINKS.forEach((link) => {
        const s = ns.find((n) => n.id === link.source);
        const t = ns.find((n) => n.id === link.target);
        if (!s || !t) return;
        const dx = t.x - s.x;
        const dy = t.y - s.y;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        const targetD =
          s.group === "core" || t.group === "core"
            ? LINK_DIST_CORE
            : s.group === "domain" || t.group === "domain"
              ? LINK_DIST_DOMAIN
              : LINK_DIST_SKILL;
        const f = (d - targetD) * LINK_K;
        const fx = (dx / d) * f;
        const fy = (dy / d) * f;
        if (!s.pinned) {
          s.vx += fx / s.mass;
          s.vy += fy / s.mass;
        }
        if (!t.pinned) {
          t.vx += fx / t.mass;
          t.vy += fy / t.mass;
        }
      });

      const { x: mx, y: my, dragged } = mouseRef.current;
      if (dragged) {
        dragged.x = mx;
        dragged.y = my;
        dragged.vx = 0;
        dragged.vy = 0;
      } else if (mx > -999) {
        ns.forEach((n) => {
          const dx = n.x - mx;
          const dy = n.y - my;
          const d2 = dx * dx + dy * dy;
          if (d2 < 18000 && d2 > 0) {
            const d = Math.sqrt(d2);
            const f = 600 / d2;
            n.vx += ((dx / d) * f) / n.mass;
            n.vy += ((dy / d) * f) / n.mass;
          }
        });
      }

      ns.forEach((n) => {
        if (n.pinned) return;
        n.vx *= DAMPING;
        n.vy *= DAMPING;
        n.x += n.vx;
        n.y += n.vy;
        const pad = n.r + 14;
        if (n.x < pad) {
          n.x = pad;
          n.vx = Math.abs(n.vx) * 0.4;
        }
        if (n.x > W - pad) {
          n.x = W - pad;
          n.vx = -Math.abs(n.vx) * 0.4;
        }
        if (n.y < pad) {
          n.y = pad;
          n.vy = Math.abs(n.vy) * 0.4;
        }
        if (n.y > H - pad) {
          n.y = H - pad;
          n.vy = -Math.abs(n.vy) * 0.4;
        }
      });
    };

    const draw = () => {
      const ns = nodesRef.current;
      const W = canvas.width / (window.devicePixelRatio || 1);
      const H = canvas.height / (window.devicePixelRatio || 1);
      ctx.clearRect(0, 0, W, H);

      LINKS.forEach((link) => {
        const s = ns.find((n) => n.id === link.source);
        const t = ns.find((n) => n.id === link.target);
        if (!s || !t) return;
        const dominated = s.hovered || t.hovered;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(t.x, t.y);
        const grad = ctx.createLinearGradient(s.x, s.y, t.x, t.y);
        const alpha = dominated ? 0.55 : 0.15;
        grad.addColorStop(0, `rgba(200,200,255,${alpha})`);
        grad.addColorStop(1, `rgba(200,200,255,${alpha * 0.4})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = dominated ? 1.5 : 0.8;
        ctx.stroke();
      });

      const drawOrder: NodeGroup[] = ["skill", "emerging", "domain", "core"];
      const sorted = [...ns].sort(
        (a, b) => drawOrder.indexOf(a.group) - drawOrder.indexOf(b.group),
      );

      sorted.forEach((n) => {
        const col = GROUP_COLORS[n.group];
        const isHov = n.hovered;
        const domainStroke = DOMAIN_STROKES[n.id];

        if (isHov || n.group === "core" || n.group === "emerging") {
          const glowR = n.r * (isHov ? 2.2 : 1.8);
          const grd = ctx.createRadialGradient(
            n.x,
            n.y,
            n.r * 0.5,
            n.x,
            n.y,
            glowR,
          );
          const glowCol =
            n.group === "emerging"
              ? col.glow
              : isHov
                ? "rgba(180,220,255,0.35)"
                : col.glow;
          grd.addColorStop(0, glowCol);
          grd.addColorStop(1, "rgba(0,0,0,0)");
          ctx.beginPath();
          ctx.arc(n.x, n.y, glowR, 0, Math.PI * 2);
          ctx.fillStyle = grd;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        if (n.group === "core") {
          const crd = ctx.createRadialGradient(
            n.x - n.r * 0.3,
            n.y - n.r * 0.3,
            0,
            n.x,
            n.y,
            n.r,
          );
          crd.addColorStop(0, "#ffffff");
          crd.addColorStop(1, "#d0d0d0");
          ctx.fillStyle = crd;
        } else {
          ctx.fillStyle = isHov
            ? n.group === "emerging"
              ? "rgba(50,30,80,0.98)"
              : n.group === "domain"
                ? "rgba(255,255,255,0.14)"
                : "rgba(25,25,35,0.98)"
            : col.fill;
        }
        ctx.fill();

        ctx.lineWidth = isHov ? 1.8 : n.group === "core" ? 0 : 1.2;
        ctx.strokeStyle = isHov
          ? n.group === "emerging"
            ? "rgba(200,160,255,0.85)"
            : "rgba(160,200,255,0.85)"
          : (domainStroke ?? col.stroke);
        if (n.group !== "core") ctx.stroke();

        const textScale = isHov ? 1.05 : 1;
        ctx.save();
        ctx.translate(n.x, n.y);
        ctx.scale(textScale, textScale);
        ctx.fillStyle = isHov
          ? n.group === "emerging"
            ? "#e0c8ff"
            : "#f0f0f0"
          : col.text;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const fontSize =
          n.group === "core" ? 14 : n.group === "domain" ? 11 : 9.5;
        const weight =
          n.group === "core" ? "700" : n.group === "domain" ? "600" : "400";
        ctx.font = `${weight} ${fontSize}px ui-sans-serif, system-ui, -apple-system, sans-serif`;

        const words = n.label.split(" ");
        if (words.length > 1 && n.group !== "core") {
          const mid = Math.ceil(words.length / 2);
          ctx.fillText(words.slice(0, mid).join(" "), 0, -fontSize * 0.65);
          ctx.fillText(words.slice(mid).join(" "), 0, fontSize * 0.65);
        } else {
          ctx.fillText(n.label, 0, 0);
        }
        ctx.restore();
      });
    };

    const loop = () => {
      simulate();
      draw();
      frameRef.current = requestAnimationFrame(loop);
    };
    loop();

    const toCanvasPos = (e: MouseEvent) => {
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
      setHoveredLabel(hov ? (hov as PhysNode).label : null);
    };

    const onDown = (e: MouseEvent) => {
      const { x, y } = toCanvasPos(e);
      const hit = hitNode(x, y);
      if (hit) {
        mouseRef.current.dragged = hit;
        canvas.style.cursor = "grabbing";
      }
    };

    const onUp = () => {
      if (mouseRef.current.dragged) {
        mouseRef.current.dragged.pinned =
          mouseRef.current.dragged.id === "core";
        mouseRef.current.dragged = null;
      }
      canvas.style.cursor = "crosshair";
    };

    const onLeave = () => {
      mouseRef.current.x = -9999;
      mouseRef.current.y = -9999;
      mouseRef.current.dragged = null;
      nodesRef.current.forEach((n) => {
        n.hovered = false;
      });
      setHoveredLabel(null);
      canvas.style.cursor = "crosshair";
    };

    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    canvas.addEventListener("mouseleave", onLeave);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      canvas.removeEventListener("mouseleave", onLeave);
    };
  }, [reduced, initNodes]);

  return (
    <section id="graph" className="scroll-mt-24 py-24 w-full">
      <div className="mx-auto w-full max-w-6xl px-5 md:px-10 flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <div className="flex items-baseline gap-4">
            <span className="font-mono text-[0.68rem] accent-text">05.5</span>
            <span className="eyebrow">Knowledge Graph</span>
          </div>
          <SplitText
            as="h2"
            text="The network of systems."
            className="display-lg mt-6"
          />
        </div>
        <div className="flex flex-col gap-3 max-w-xs">
          <p className="body-lg">
            An interactive map of my technical ecosystem — every domain, skill,
            and connection.
          </p>
          <p className="font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground">
            Drag nodes · hover to highlight · live simulation
          </p>
        </div>
      </div>

      {/* Legend */}
      <div className="mx-auto w-full max-w-6xl px-5 md:px-10 mb-6 flex flex-wrap gap-x-6 gap-y-2">
        {(
          [
            { label: "Core", dot: "bg-white", text: "text-foreground" },
            {
              label: "Domain",
              dot: "border border-white/40 bg-white/10",
              text: "text-foreground/80",
            },
            {
              label: "Skill",
              dot: "border border-white/20 bg-background",
              text: "text-muted-foreground",
            },
            {
              label: "Emerging",
              dot: "border border-[oklch(0.74_0.16_285)/0.4] bg-[oklch(0.30_0.02_285)/0.4]",
              text: "text-[oklch(0.74_0.16_285)]",
            },
          ] as const
        ).map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <span className={`size-2.5 rounded-full shrink-0 ${item.dot}`} />
            <span
              className={`font-mono text-[0.62rem] uppercase tracking-widest ${item.text}`}
            >
              {item.label}
            </span>
          </div>
        ))}
      </div>

      <div
        ref={containerRef}
        className="w-full h-[620px] md:h-[680px] border-y border-border/40 relative overflow-hidden"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 50%, oklch(0.18 0.02 260 / 0.6) 0%, oklch(0.12 0.01 260) 100%)",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-transparent to-background/80 pointer-events-none z-10" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/60 via-transparent to-background/60 pointer-events-none z-10" />

        {hoveredLabel && (
          <div className="absolute top-5 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-surface/90 border border-border/60 backdrop-blur-md">
            <p className="font-mono text-[0.68rem] uppercase tracking-widest text-foreground">
              {hoveredLabel}
            </p>
          </div>
        )}

        {reduced ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-4 text-center p-8">
            <p className="font-mono text-[0.68rem] uppercase tracking-widest text-muted-foreground">
              Graph disabled — reduced motion preference active
            </p>
            <div className="flex flex-wrap gap-2 justify-center max-w-lg">
              {SKILL_NODES.slice(0, 20).map((s) => (
                <span
                  key={s.id}
                  className="font-mono text-[0.62rem] uppercase tracking-wide border border-border/40 px-3 py-1 rounded-full text-muted-foreground"
                >
                  {s.label}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            className="block w-full h-full touch-none"
            style={{ cursor: "crosshair" }}
          />
        )}
      </div>
    </section>
  );
}
