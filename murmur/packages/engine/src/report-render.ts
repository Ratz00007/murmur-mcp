/**
 * Stage 5 — Report Markdown rendering (extracted from report.ts, P1-7).
 * Weaves the LLM narrative around engine-computed evidence blocks into the
 * Markdown report. report.ts remains the orchestrator (task building, draft
 * validation, stats collection, storage) and re-exports renderReportMarkdown
 * so the public engine API is unchanged.
 */
import type { ReportRecord, World } from "./types.js";
import type { Storage } from "./store/storage.js";
import type { ReportData } from "./report.js";
import {
  engagementPeaks,
  postSentiment,
  sentimentCurve,
  topPostsByEngagement,
} from "./aggregate.js";
import type {
  AmplificationInfo,
  ControversyAnalysis,
  CrossPlatformAnalysis,
  EntityTrend,
  FactionAnalysis,
  MomentumAnalysis,
} from "./analytics.js";
import { engagementScore } from "./util/engagement.js";
import {
  clamp,
  escapeMermaid,
  fmtSigned,
  stanceBar,
  truncate,
} from "./util/text.js";
import { collectReportData, REPORT_DISCLAIMER } from "./report.js";
import { verifyNumericClaims } from "./report-claims.js";

// ---------------------------------------------------------------------------
// Markdown rendering — engine evidence blocks woven around the LLM narrative
// ---------------------------------------------------------------------------

function shareBar(share: number, width = 24): string {
  const filled = Math.round(clamp(share, 0, 1) * width);
  return "█".repeat(filled) + "░".repeat(width - filled);
}

function dirArrow(d: EntityTrend["direction"]): string {
  return d === "up"
    ? "↑ improving"
    : d === "down"
      ? "↓ worsening"
      : d === "flat"
        ? "→ flat"
        : "· untracked";
}

function quoteLine(
  q: {
    id: string;
    by: string;
    round: number;
    plat: string;
    body: string;
    sentiment: number;
    attrSentiment?: number;
    engagement?: number;
  },
  focusName?: string,
): string {
  const sent =
    focusName && q.attrSentiment !== undefined
      ? `sentiment toward ${focusName} ${fmtSigned(q.attrSentiment)}`
      : `sentiment ${fmtSigned(q.sentiment)}`;
  return `> **${q.id}** · ${q.by} · ${q.plat === "tw" ? "twitter" : "reddit"} · round ${q.round} · ${sent}${q.engagement !== undefined ? ` · engagement ${q.engagement}` : ""}\n>\n> ${truncate(q.body, 220).replace(/\n+/g, " ")}`;
}

export function renderReportMarkdown(
  storage: Storage,
  world: World,
  report: ReportRecord,
): string {
  const data = collectReportData(storage, world, report);
  const {
    entities,
    personas,
    handles,
    rows,
    mentionCount,
    focusEntity,
    mom,
    moments,
    quotes,
    factions,
    arcs,
    controversy,
    cross,
    trends,
    projection,
    sensitivity,
    amp,
    chains,
    topBoard,
    charted,
    totalPosts,
    totalEng,
    dominant,
    injections,
    date,
  } = data;
  const d = report.narrative;

  const L: string[] = [];

  // ---- header ---------------------------------------------------------------
  L.push(`# Murmur Reaction Simulation Report — ${world.name}`);
  L.push("");
  L.push(`> **${REPORT_DISCLAIMER}**`);
  L.push("");
  if (world.description) {
    L.push(`> ${truncate(world.description, 240)}`);
    L.push("");
  }
  L.push(
    `**Version** ${report.version} · **Scenario** \`${world.slug}\` · **Generated** ${date} · **Seed** \`${world.seed}\``,
  );
  L.push("");
  L.push(
    `**Rounds** ${world.round} · **Population** ${personas.length} personas · **Ontology** ${entities.length} entities · **Platforms** Twitter + Reddit`,
  );
  L.push("");
  L.push(`**Focus** — ${report.focus || "general community reaction"}`);
  L.push("");
  L.push(
    `> Deterministic statistics computed by the Murmur engine; narrative drafted by the host coding agent around those numbers. ` +
      `Reproduce this report by re-running world \`${world.slug}\` with seed \`${world.seed}\` and the same host model — every number below is a pure function of the recorded run.`,
  );
  L.push("");
  L.push("---");
  L.push("");

  // ---- 1. executive summary ----------------------------------------------------
  // PLAN-10-10 item 7: lead with the one-page executive summary. It is the
  // first section after the title block, ahead of the dashboard tables.
  L.push("## 1. Executive Summary");
  L.push("");
  L.push(d.executiveSummary);
  L.push("");

  // ---- at a glance ------------------------------------------------------------
  L.push("## At a Glance");
  L.push("");
  L.push(
    `| Simulated posts | Total engagement | Escalation chains | Viral posts | Controversy | Momentum | Most-discussed entity |`,
  );
  L.push(`|---|---|---|---|---|---|---|`);
  L.push(
    `| ${totalPosts} | ${totalEng} | ${chains.length} | ${amp.viralPosts.length} | **${controversy.label}** ${controversy.score}/100 | ${mom.trend}${mom.pct !== 0 ? ` (${mom.pct > 0 ? "+" : ""}${Math.round(mom.pct * 100)}%)` : ""} | ${dominant ? dominant.entity : "—"} |`,
  );
  L.push("");
  L.push(
    `**Verdict —** ${factions.verdict} Controversy reads **${controversy.label}** (${controversy.score}/100).`,
  );
  L.push("");

  // ---- 2. scenario & population ------------------------------------------------
  L.push("## 2. Scenario & Population");
  L.push("");
  if (d.scenarioRecap) {
    L.push(d.scenarioRecap);
  } else {
    L.push(
      `A population of ${personas.length} simulated users across ${entities.length} ontology entities evolved over ${world.round} rounds of dual-platform social mechanics. ` +
        `${injections.length > 0 ? `${injections.length} external event${injections.length === 1 ? "" : "s"} were injected mid-run to stress the reaction. ` : "No external events were injected — the run tracks organic evolution. "}` +
        `The analysis focuses on ${report.focus || "general community reaction"}.`,
    );
  }
  L.push("");
  L.push("### Entities under watch");
  L.push("");
  L.push("| Entity | Type | Salience | Mentions | Motive |");
  L.push("|---|---|---|---|---|");
  for (const e of entities.slice(0, 8)) {
    L.push(
      `| ${e.name} | ${e.type} | ${e.salience.toFixed(2)} | ${mentionCount(e.id)} | ${truncate(e.motives[0] ?? "—", 90)} |`,
    );
  }
  L.push("");
  const mix = new Map<string, { count: number; plats: Set<string> }>();
  for (const p of personas) {
    const m = mix.get(p.archetype) ?? { count: 0, plats: new Set<string>() };
    m.count++;
    m.plats.add(p.platform);
    mix.set(p.archetype, m);
  }
  L.push("### Population mix");
  L.push("");
  L.push("| Archetype | Personas | Platforms |");
  L.push("|---|---|---|");
  for (const [arch, m] of [...mix.entries()].sort(
    (a, b) => b[1].count - a[1].count || a[0].localeCompare(b[0]),
  )) {
    L.push(`| ${arch} | ${m.count} | ${[...m.plats].sort().join(" + ")} |`);
  }
  L.push("");
  if (injections.length > 0) {
    L.push("### Injected events");
    L.push("");
    L.push("| Round | Event |");
    L.push("|---|---|");
    for (const ev of injections) {
      L.push(`| ${ev.round} | ${truncate(ev.text, 160)} |`);
    }
    L.push("");
  }

  // ---- 3. key findings -----------------------------------------------------------
  const findings =
    d.keyFindings && d.keyFindings.length > 0
      ? d.keyFindings
      : engineFindings(factions, controversy, mom, cross, amp);
  if (findings.length > 0) {
    L.push("## 3. Key Findings");
    L.push("");
    for (const [i, f] of findings.entries()) {
      const tag = findingTag(f, data, world);
      L.push(
        tag
          ? `${i + 1}. **${f}** [confidence: ${tag.level} · ${tag.postId}]`
          : `${i + 1}. **${f}**`,
      );
    }
    L.push("");
  }

  // ---- 4. market reaction ----------------------------------------------------------
  L.push("## 4. Market Reaction");
  L.push("");
  if (charted.length > 0) {
    const curves = charted.map((e) => ({
      e,
      c: sentimentCurve(storage, world, e),
    }));
    const xaxis = Array.from({ length: world.round }, (_, i) => i + 1);
    L.push("### Sentiment toward the top entities");
    L.push("");
    L.push("```mermaid");
    L.push("xychart-beta");
    L.push(
      `    title "Sentiment by round - ${escapeMermaid(charted.map((e) => e.name).join(" / "))}"`,
    );
    L.push(`    x-axis [${xaxis.join(", ")}]`);
    L.push('    y-axis "sentiment" -1 --> 1');
    for (const { c } of curves) {
      const series = xaxis.map((r) => {
        const hit = c.find((p) => p.round === r);
        return hit ? hit.value.toFixed(2) : "0";
      });
      L.push(`    line [${series.join(", ")}]`);
    }
    L.push("```");
    L.push("");
    L.push(
      `Lines, in chart order: ${charted.map((e) => `**${e.name}**`).join(", ")}.`,
    );
    L.push("");
  }
  L.push("### Entity trend");
  L.push("");
  L.push(
    "| Entity | Type | First reading | Last reading | Δ | Direction | Mentions | Peak round |",
  );
  L.push("|---|---|---|---|---|---|---|---|");
  for (const t of trends) {
    L.push(
      `| ${t.entity} | ${t.type} | ${fmtSigned(t.first)} | ${fmtSigned(t.last)} | ${fmtSigned(t.delta)} | ${dirArrow(t.direction)} | ${t.volume} | ${t.peakRound ?? "—"} |`,
    );
  }
  L.push("");
  L.push(
    `Engagement is **${mom.trend}** — ${mom.firstHalf} in the first half of the run vs ${mom.secondHalf} in the second (${mom.pct > 0 ? "+" : ""}${Math.round(mom.pct * 100)}%).` +
      (mom.trend === "quiet" ? " The run stayed low-volume throughout." : ""),
  );
  L.push("");
  if (
    quotes.positive.length > 0 ||
    quotes.negative.length > 0 ||
    quotes.mixed.length > 0
  ) {
    L.push(
      `### What the crowd actually said${focusEntity ? ` about ${focusEntity.name}` : ""}`,
    );
    L.push("");
    if (quotes.positive.length > 0) {
      L.push("**Champions said**");
      L.push("");
      for (const q of quotes.positive) {
        L.push(quoteLine(q, focusEntity?.name));
        L.push("");
      }
    }
    if (quotes.negative.length > 0) {
      L.push("**Critics said**");
      L.push("");
      for (const q of quotes.negative) {
        L.push(quoteLine(q, focusEntity?.name));
        L.push("");
      }
    }
    if (quotes.mixed.length > 0) {
      L.push("**On the fence**");
      L.push("");
      for (const q of quotes.mixed) {
        L.push(quoteLine(q, focusEntity?.name));
        L.push("");
      }
    }
  }

  // ---- 5. faction map --------------------------------------------------------------
  L.push("## 5. Faction Map");
  L.push("");
  L.push("```mermaid");
  L.push("pie showData");
  L.push(
    `    title "Population split - ${escapeMermaid(factions.focusEntity)}"`,
  );
  const pieRows = factions.factions.filter((f) => f.size > 0);
  for (const f of pieRows) {
    L.push(`    "${f.label} (${f.size})" : ${f.size}`);
  }
  L.push("```");
  L.push("");
  L.push(
    `Polarization: **${(factions.polarization * 100).toFixed(0)}/100** — ${factions.polarization >= 0.6 ? "the population has hardened into opposing camps" : factions.polarization >= 0.35 ? "camps are forming but the middle is still contested" : "the population has not yet hardened"}. This is *derived* from the faction sizes above, not an independent measurement: it is (committed ÷ population) × (0.5 + 0.5 × camp balance).`,
  );
  L.push("");
  for (const f of factions.factions) {
    if (f.size === 0) continue;
    L.push(
      `### ${f.label} — ${f.size} ${f.size === 1 ? "persona" : "personas"} (${Math.round(f.share * 100)}%)`,
    );
    L.push("");
    L.push(`\`${shareBar(f.share)}\``);
    L.push("");
    L.push(
      `Average stance ${fmtSigned(f.avgStance)} · ${f.posts} posts · ${f.engagement} engagement received.`,
    );
    L.push("");
    if (f.leaders.length > 0) {
      L.push(
        `**Leading voices:** ${f.leaders.map((l) => `${l.handle} (${l.archetype}, stance ${fmtSigned(l.stance)}, ${l.posts} posts)`).join(" · ")}`,
      );
      L.push("");
    }
    for (const q of f.quotes) {
      L.push(quoteLine(q, focusEntity ? factions.focusEntity : undefined));
      L.push("");
    }
    if (f.sentimentByRound.length >= 2) {
      L.push(
        `Faction sentiment toward ${factions.focusEntity} moved from ${fmtSigned(f.sentimentByRound[0].value)} (round ${f.sentimentByRound[0].round}) to ${fmtSigned(f.sentimentByRound[f.sentimentByRound.length - 1].value)} (round ${f.sentimentByRound[f.sentimentByRound.length - 1].round}).`,
      );
      L.push("");
    }
  }

  // ---- 6. platform divergence --------------------------------------------------------
  L.push("## 6. Platform Divergence");
  L.push("");
  L.push("| Metric | Twitter | Reddit |");
  L.push("|---|---|---|");
  L.push(
    `| Posts | ${cross.totals.twitterPosts} | ${cross.totals.redditPosts} |`,
  );
  L.push(
    `| Engagement | ${cross.totals.twitterEngagement} | ${cross.totals.redditEngagement} |`,
  );
  L.push(
    `| Escalation chains | ${cross.totals.twitterEscalations} | ${cross.totals.redditEscalations} |`,
  );
  L.push("");
  const withBoth = cross.rows.filter(
    (r) => r.twitter !== null && r.reddit !== null,
  );
  if (withBoth.length > 0) {
    L.push("| Entity | Twitter sentiment | Reddit sentiment | Divergence |");
    L.push("|---|---|---|---|");
    for (const r of cross.rows) {
      L.push(
        `| ${r.entity} | ${fmtSigned(r.twitter)} (${r.twPosts} posts) | ${fmtSigned(r.reddit)} (${r.rdPosts} posts) | ${r.divergence.toFixed(2)} |`,
      );
    }
    L.push("");
    if (cross.maxDivergence && cross.maxDivergence.value >= 0.2) {
      L.push(
        `The largest split is **${cross.maxDivergence.entity}** (Δ ${cross.maxDivergence.value.toFixed(2)} between platforms) — the same story is landing differently on Twitter than on Reddit, which usually means different framings are winning in each venue.`,
      );
      L.push("");
    }
  }

  // ---- 7. persona spotlight ------------------------------------------------------------
  if (arcs.length > 0) {
    L.push("## 7. Persona Spotlight");
    L.push("");
    for (const a of arcs) {
      L.push(`### ${a.name} (${a.handle}) — ${a.archetype}`);
      L.push("");
      L.push(`*${a.bio}*`);
      L.push("");
      L.push(
        `${a.posts} posts · ${a.engagement} engagement received · platform ${a.platform} · arc: **${a.arcLabel}** (stance ${fmtSigned(a.focusStart)} → ${fmtSigned(a.focusEnd)}${a.delta !== 0 ? `, shift ${fmtSigned(a.delta)}` : ""})`,
      );
      L.push("");
      L.push("```");
      L.push(`before ${stanceBar(a.focusStart)}`);
      L.push(`after  ${stanceBar(a.focusEnd)}`);
      L.push("```");
      if (a.signatureQuote) {
        L.push(quoteLine(a.signatureQuote, focusEntity?.name));
      }
      L.push("");
    }
  }

  // ---- 8. simulated projection ----------------------------------------------------------------
  L.push("## 8. Trajectory Simulated Projection");
  L.push("");
  if (projection && focusEntity && sensitivity && sensitivity.length > 0) {
    // Slope-jitter sensitivity: seeded P10–P50–P90 bands replace the old
    // 2-point line. Deliberately NOT called an ensemble — it refits the same
    // observed curve, it does not resample the simulation.
    const runs = world.config.sensitivity?.refitCount ?? 5;
    L.push(
      `**Simulated projection — slope-jitter sensitivity around the recorded run.** No re-simulation: each refit least-squares-fits the observed curve and jitters the fitted slope across ${runs} refits (seeds \`${world.seed}:0\`…\`${world.seed}:${runs - 1}\`). ` +
        `Recorded rounds are identical in every run, so the band only opens on projected rounds — it quantifies model spread against a ±0.06 slope perturbation, not real-world uncertainty.`,
    );
    L.push("");
    L.push("| Round | P10 | P50 | P90 |");
    L.push("|---|---|---|---|");
    for (const b of sensitivity) {
      L.push(
        `| ${b.round} | ${fmtSigned(b.p10)} | ${fmtSigned(b.p50)} | ${fmtSigned(b.p90)} |`,
      );
    }
    L.push("");
  } else if (projection && focusEntity) {
    L.push("```mermaid");
    L.push("xychart-beta");
    L.push(
      `    title "Outlook - ${escapeMermaid(focusEntity.name)} (last ${projection.points.filter((p) => p.projected).length} rounds extrapolated)"`,
    );
    L.push(`    x-axis [${projection.points.map((p) => p.round).join(", ")}]`);
    L.push('    y-axis "sentiment" -1 --> 1');
    L.push(
      `    line [${projection.points.map((p) => p.value.toFixed(2)).join(", ")}]`,
    );
    L.push("```");
    L.push("");
    L.push(
      `Simulated projection — single-run trend for **${focusEntity.name}** (least-squares over this run only, assuming no new external events; no uncertainty band): slope ${projection.slope >= 0 ? "+" : ""}${projection.slope.toFixed(2)} per round → ` +
        projection.points
          .filter((p) => p.projected)
          .map((p) => `round ${p.round} ≈ ${fmtSigned(p.value)}`)
          .join(", ") +
        `. Direction: **${projection.direction}**.`,
    );
    L.push("");
  }
  L.push(d.trajectory);
  L.push("");

  // ---- 9. risk register ---------------------------------------------------------------------
  L.push("## 9. Risk Register");
  L.push("");
  if (d.risks.length > 0) {
    L.push("| # | Risk | Severity | Likelihood | Evidence |");
    L.push("|---|---|---|---|---|");
    d.risks.forEach((r, i) => {
      L.push(
        `| R${i + 1} | ${r.title} | ${(r.severity ?? "medium").toUpperCase()} | ${(r.likelihood ?? "medium").toUpperCase()} | ${r.postIds.map((id) => `\`${id}\``).join(", ")} |`,
      );
    });
    L.push("");
    d.risks.forEach((r, i) => {
      L.push(`### R${i + 1}. ${r.title}`);
      L.push("");
      L.push(
        `**Severity** ${(r.severity ?? "medium").toUpperCase()} · **Likelihood** ${(r.likelihood ?? "medium").toUpperCase()}`,
      );
      L.push("");
      L.push(r.rationale);
      L.push("");
      if (r.mitigation) {
        L.push(`**Mitigation —** ${r.mitigation}`);
        L.push("");
      }
      if (r.trigger) {
        L.push(`**Early-warning trigger —** ${r.trigger}`);
        L.push("");
      }
      L.push("**Evidence from the run:**");
      L.push("");
      for (const pid of r.postIds) {
        const p = storage.getPost(world.id, pid);
        if (p) {
          L.push(
            quoteLine({
              id: p.id,
              by: handles.get(p.personaId) ?? p.personaId,
              round: p.round,
              plat: p.platform === "twitter" ? "tw" : "rd",
              body: p.body,
              sentiment: postSentiment(p),
              engagement: engagementScore(p.metrics),
            }),
          );
          L.push("");
        }
      }
    });
  }

  // ---- 10. recommendations ----------------------------------------------------------------------
  if (d.recommendations && d.recommendations.length > 0) {
    L.push("## 10. Recommendations");
    L.push("");
    d.recommendations.forEach((r, i) => {
      L.push(`**${i + 1}. ${r.title}.** ${r.action}`);
      L.push("");
      L.push(`*Expected impact:* ${r.expectedImpact}`);
      L.push("");
    });
  }

  // ---- 11. confidence & limitations -----------------------------------------------------------------
  L.push("## 11. Confidence & Limitations");
  L.push("");
  L.push("**Strong signals** (multiple posts, consistent sentiment):");
  L.push("");
  for (const s of d.confidence.strongSignals) L.push(`- ${s}`);
  L.push("");
  if (d.confidence.contested.length > 0) {
    L.push("**Contested** (population split):");
    L.push("");
    for (const s of d.confidence.contested) L.push(`- ${s}`);
    L.push("");
  }
  const limitations =
    d.limitations && d.limitations.length > 0
      ? d.limitations
      : defaultLimitations(personas.length);
  L.push("**Limitations:**");
  L.push("");
  for (const s of limitations) L.push(`- ${s}`);
  L.push("");

  // ---- narrative timeline --------------------------------------------------------------------------
  if (moments.length > 0) {
    L.push("## Timeline of the Run — the moments a launch team would replay");
    L.push("");
    for (const m of moments) {
      L.push(
        `- **Round ${m.round}** · ${m.kind}: ${m.text}${m.postIds.length > 0 ? ` (${m.postIds.map((id) => `\`${id}\``).join(", ")})` : ""}`,
      );
    }
    L.push("");
  }

  // ---- appendix A -------------------------------------------------------------------------------------
  L.push("## Appendix A — Round-by-Round Statistics");
  L.push("");
  L.push(
    "| Round | Twitter | Reddit | Engagement | Escalations | Injections | Lurkers |",
  );
  L.push("|---|---|---|---|---|---|---|");
  for (const r of rows) {
    L.push(
      `| ${r.round} | ${r.twitter} | ${r.reddit} | ${r.engagement} | ${r.escalations} | ${r.injections} | ${r.lurkers} |`,
    );
  }
  L.push("");
  if (rows.length >= 2) {
    L.push("```mermaid");
    L.push("xychart-beta");
    L.push('    title "Engagement by round"');
    L.push(`    x-axis [${rows.map((r) => r.round).join(", ")}]`);
    const maxEng = Math.max(...rows.map((r) => r.engagement), 1);
    L.push(`    y-axis "engagement" 0 --> ${Math.ceil(maxEng * 1.25)}`);
    L.push(`    bar [${rows.map((r) => r.engagement).join(", ")}]`);
    L.push("```");
    L.push("");
  }
  const peaks = engagementPeaks(rows);
  if (peaks.length > 0)
    L.push(`Engagement peaks (mean + 2σ): rounds ${peaks.join(", ")}.`);
  L.push("");

  // ---- appendix B ---------------------------------------------------------------------------------------
  L.push("## Appendix B — Escalation Chains");
  L.push("");
  if (chains.length > 0) {
    L.push(
      "Reply/comment threads where sentiment intensified as the thread deepened — each step is a real post.",
    );
    L.push("");
    for (const c of chains.slice(0, 4)) {
      L.push(
        `**Chain \`${c.rootId}\`** · depth ${c.depth} · final sentiment ${fmtSigned(c.finalSentiment)} · severity ${c.severity.toFixed(2)}`,
      );
      L.push("");
      let idx = 0;
      for (const pid of c.path) {
        const p = storage.getPost(world.id, pid);
        if (!p) continue;
        L.push(
          `${"  ".repeat(idx)}${idx === 0 ? "→" : "↳"} **${pid}** ${handles.get(p.personaId) ?? p.personaId}: "${truncate(p.body, 140)}"`,
        );
        idx++;
      }
      L.push("");
    }
  } else {
    L.push(
      "No escalation chains formed this run — disagreement stayed at post level instead of threading into reply spirals. That caps how fast either camp can recruit: intensity has nowhere to compound.",
    );
    L.push("");
  }

  // ---- appendix C ------------------------------------------------------------------------------------------
  L.push("## Appendix C — Amplification");
  L.push("");
  if (amp.viralPosts.length > 0) {
    L.push("| Post | By | Round | Engagement | Amplified by | Excerpt |");
    L.push("|---|---|---|---|---|---|");
    for (const v of amp.viralPosts) {
      L.push(
        `| \`${v.id}\` | ${v.by} | ${v.round} | ${v.engagement} | ${v.amplifiers.length > 0 ? v.amplifiers.join(", ") : "organic reach"} | ${truncate(v.body, 90).replace(/\|/g, "\\|")} |`,
      );
    }
    L.push("");
  } else {
    L.push(
      "No post crossed the virality threshold this run — reach stayed inside the follow graph.",
    );
    L.push("");
  }
  L.push(
    amp.organicEngagementShare === null
      ? `Organic (engine-simulated bystander) engagement share: **not reported** — only ${amp.organicPostCount} organic repost${amp.organicPostCount === 1 ? "" : "s"} occurred, too few for the ratio to be meaningful.`
      : `Organic (engine-simulated bystander) engagement share: **${Math.round(amp.organicEngagementShare * 100)}%** across ${amp.organicPostCount} organic reposts — the rest came from activated personas engaging each other's content.`,
  );
  L.push("");

  // ---- appendix D ----------------------------------------------------------------------------------------------
  L.push("## Appendix D — Post Index (evidence)");
  L.push("");
  L.push("| Id | By | Plat | R | Sentiment | Engagement | Excerpt |");
  L.push("|---|---|---|---|---|---|---|");
  for (const { post, sentiment } of topPostsByEngagement(storage, world, 25)) {
    const eng = engagementScore(post.metrics);
    L.push(
      `| ${post.id} | ${handles.get(post.personaId) ?? post.personaId} | ${post.platform === "twitter" ? "tw" : "rd"} | ${post.round} | ${fmtSigned(sentiment)} | ${eng} | ${truncate(post.body, 90).replace(/\|/g, "\\|")} |`,
    );
  }
  L.push("");

  // ---- appendix E ---------------------------------------------------------------------------------------------
  L.push("## Appendix E — Methodology & Reproducibility");
  L.push("");
  L.push(
    `Each round the engine activated a weighted subset of the ${personas.length}-persona population, composed personalized feeds from the follow graph and platform mechanics, ` +
      `and the host LLM wrote posts, replies and votes in character. Organic engagement, virality, stance migration (10%/round toward expressed sentiment), pairwise influence over the follow graph (Deffuant bounded confidence: ε=${world.config.dynamics?.epsilon ?? 0.4}, μ=${world.config.dynamics?.mu ?? 0.2}, ${(world.config.dynamics?.abstentionChance ?? 0.1) * 100}% chance of slight disengagement beyond ε) and escalation chains are deterministic functions of the recorded run. ` +
      `Sentiment is a lexical score over real post text, attributed to entities by mention. The report narrative was drafted by the host coding agent against the statistics pack; every quoted post id resolves to a stored post.`,
  );
  L.push("");
  L.push(
    `**Reproduce:** initialize a world with seed \`${world.seed}\`, attach the same seeds, and drive the same host model through the plan/submit protocol. The engine's state — and therefore every number in this report — replays identically.`,
  );
  L.push("");
  L.push(
    `**Leaderboard (top voices):** ${topBoard.map((l) => `${l.handle} (${l.archetype}, ${l.posts} posts, ${l.engagementReceived} engagement)`).join(" · ")}`,
  );
  L.push("");
  return L.join("\n");
}

type ConfidenceLevel = "high" | "med" | "low";

interface FindingTag {
  level: ConfidenceLevel;
  postId: string;
}

/**
 * Attach a trust label to one rendered key finding (PLAN-10-10 item 7: every
 * claim labelled High/Med/Low confidence with an evidence link).
 *
 * Both inputs are things the engine can stand behind, and neither invents or
 * moves a statistic:
 *  - numeric verification — every number in the finding must recompute from the
 *    recorded run, using the same allowlist `validateReportDraft` enforces; and
 *  - cohort size — how many independent simulated posts mention the entity the
 *    finding is about (or the whole non-repost population when it names none).
 *
 * The evidence link is the highest-engagement post in that cohort, so a reader
 * can check the claim against the raw material. `null` only when the run has no
 * posts at all, in which case there is nothing honest to link.
 */
function findingTag(
  finding: string,
  data: ReportData,
  world: World,
): FindingTag | null {
  const subject = [...data.entities]
    .sort((a, b) => b.name.length - a.name.length)
    .find((e) => finding.toLowerCase().includes(e.name.toLowerCase()));
  let cohort = subject
    ? data.posts.filter(
        (p) =>
          p.kind !== "repost" &&
          (p.mentions ?? []).some((m) => m.entityId === subject.id),
      )
    : [];
  if (cohort.length === 0)
    cohort = data.posts.filter((p) => p.kind !== "repost");
  if (cohort.length === 0) return null;

  const anchor = [...cohort].sort(
    (a, b) =>
      engagementScore(b.metrics) - engagementScore(a.metrics) ||
      a.round - b.round ||
      a.id.localeCompare(b.id),
  )[0];

  const verdict = verifyNumericClaims(
    data,
    { keyFindings: [finding] },
    { rounds: world.round, population: data.personas.length },
  );
  const level: ConfidenceLevel =
    verdict.ok && cohort.length >= 6
      ? "high"
      : verdict.ok && cohort.length >= 3
        ? "med"
        : "low";

  return { level, postId: anchor.id };
}

function engineFindings(
  factions: FactionAnalysis,
  controversy: ControversyAnalysis,
  mom: MomentumAnalysis,
  cross: CrossPlatformAnalysis,
  amp: AmplificationInfo,
): string[] {
  const out: string[] = [];
  const sup = factions.factions.find((f) => f.key === "supporters");
  const opp = factions.factions.find((f) => f.key === "opponents");
  if (sup && opp)
    out.push(
      `The population split ${sup.size} supporters vs ${opp.size} opponents around ${factions.focusEntity} (polarization ${(factions.polarization * 100).toFixed(0)}/100).`,
    );
  out.push(
    `Controversy index ${controversy.score}/100 (${controversy.label}) — ${controversy.drivers.map((d) => d.label).join("; ")}.`,
  );
  out.push(
    `Engagement is ${mom.trend} (${mom.pct > 0 ? "+" : ""}${Math.round(mom.pct * 100)}% second half vs first half).`,
  );
  if (cross.maxDivergence && cross.maxDivergence.value >= 0.15)
    out.push(
      `Platforms disagree most on ${cross.maxDivergence.entity} (Δ ${cross.maxDivergence.value.toFixed(2)} between Twitter and Reddit sentiment).`,
    );
  if (amp.viralPosts.length > 0) {
    out.push(
      amp.organicEngagementShare === null
        ? `${amp.viralPosts.length} post${amp.viralPosts.length === 1 ? "" : "s"} crossed the virality threshold; too few organic reposts (${amp.organicPostCount}) to report an organic share.`
        : `${amp.viralPosts.length} post${amp.viralPosts.length === 1 ? "" : "s"} crossed the virality threshold; organic bystanders contributed ${Math.round(amp.organicEngagementShare * 100)}% of engagement.`,
    );
  }
  return out.slice(0, 5);
}

function defaultLimitations(population: number): string[] {
  return [
    `The simulated population is ${population} personas — directional, not a census; treat percentages as tendencies.`,
    "Sentiment is lexical over simulated text; irony and coded language can under- or over-score.",
    "Extrapolations assume no new external events; real launches rarely get that courtesy.",
  ];
}
