import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  getProjectSlug,
  getProjectTone,
  PROJECT_ARCHITECTURE_LAYERS,
  PROJECT_DECISIONS,
} from "@/lib/projects";
import { parseDeviceLabel } from "@/lib/utils/deviceLabel";
import { isNextOptimizableImageUrl } from "@/lib/utils/images";
import { stripHtml } from "@/lib/utils/stripHtml";

describe("projects helpers", () => {
  it("normalizes slugs consistently", () => {
    assert.equal(getProjectSlug("Call Driver Now"), "call-driver-now");
    assert.equal(getProjectSlug("iammaturity"), "iammaturity");
    assert.equal(getProjectSlug("  Smart Bharat! "), "smart-bharat");
  });

  it("resolves known project tones, layers, and decisions", () => {
    assert.ok(getProjectTone("iammaturity").includes("linear-gradient"));
    assert.ok(getProjectTone("custom-unknown-system", 2).includes("oklch"));
    assert.ok((PROJECT_ARCHITECTURE_LAYERS.iammaturity?.length ?? 0) > 0);
    assert.ok((PROJECT_DECISIONS.iammaturity?.length ?? 0) > 0);
  });
});

describe("utility helpers", () => {
  it("validates optimizable image hosts safely", () => {
    assert.equal(isNextOptimizableImageUrl("/hero.jpg"), true);
    assert.equal(
      isNextOptimizableImageUrl(
        "https://cdn-portfolio.amanakhter.dev/hero/personal.jpg",
      ),
      true,
    );
    assert.equal(
      isNextOptimizableImageUrl("https://pub-123.r2.dev/books/cover.webp"),
      true,
    );
    assert.equal(
      isNextOptimizableImageUrl("https://untrusted.example.com/pic.jpg"),
      false,
    );
    assert.equal(
      isNextOptimizableImageUrl("http://cdn.amanakhter.dev/a"),
      false,
    );
    assert.equal(isNextOptimizableImageUrl(""), false);
  });

  it("parses user agents cleanly", () => {
    assert.equal(parseDeviceLabel(null), "Unknown device");
    assert.equal(
      parseDeviceLabel(
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
      ),
      "Chrome on macOS",
    );
    assert.equal(
      parseDeviceLabel(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1",
      ),
      "Safari on iOS",
    );
  });

  it("strips HTML markup into normalized plain text", () => {
    assert.equal(
      stripHtml("<p>Hello <strong>world</strong></p><p>Next line</p>"),
      "Hello world Next line",
    );
  });
});
