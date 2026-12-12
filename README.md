# Portfolio Website — Agent Handoff Pack

This pack is the implementation contract for recreating the supplied four-page portfolio reference in Svelte. Read `AGENT_PROMPT.md` first, then the other documents. The supplied screenshot is the visual source of truth; `DESIGN_SPEC.md` converts it into measurable rules.

## Files
- `AGENT_PROMPT.md` — instructions to the coding agent; strict scope and acceptance criteria.
- `DESIGN_SPEC.md` — visual system, page layouts, responsive behavior, and interaction details.
- `CP_DATA_INTEGRATION.md` — live competitive-programming data sources, server-side fetching, normalization, caching, and failure behavior.
- `CONTENT_CONFIG.md` — one place for personal details, project entries, social links, resume paths, and platform handles.
- `IMPLEMENTATION_PLAN.md` — suggested component structure, build order, and test checklist.

## Important
- The screenshot contains example identity, handles, rankings, project names, and metrics. They are **reference content only**, not the owner's facts. Do not copy them as real content.
- Keep unknown values as explicit placeholders or omit them. Never fabricate ratings, ranks, solved counts, education, employment, or project claims.
- The owner will provide final assets and content separately. Keep asset paths configurable.
- Initial version: fetch public CP profile data live through server-side endpoints with a short cache. Later version: replace the live fetch implementation with a daily / every-three-hours scheduled refresh without changing the UI data contract.
