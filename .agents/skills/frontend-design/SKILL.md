---
name: frontend-design
description: Define and implement cohesive, responsive UAIcheguei interfaces with accessible components, clear hierarchy, mobile-first layouts and proportionate motion.
---

# Frontend Design Skill

Use this skill for any substantial visual change to UAIcheguei.

## Design direction
- Preserve the UAIcheguei identity: orange `#FF6B00`, dark green `#112221`, and off-white `#F5F5F5`.
- Keep typography, spacing, borders, radii and interaction states consistent across customer, restaurant, delivery and admin areas.
- Make the task and primary action obvious before adding decoration.
- Use CSS 3D transforms only as subtle enhancement on pointer/hover devices; never make content depend on animation.

## Responsive implementation
- Start at 320px and progressively enhance for larger viewports.
- Use CSS Grid/Flexbox with `minmax(0,1fr)`, fluid sizing, intrinsic image sizing and wrapping.
- Avoid fixed widths, fixed heights for text containers, clipped controls and hidden essential actions.
- Make navigation touch-scrollable or collapsible; keep tap targets around 44px.
- Respect safe-area insets and mobile browser viewport behavior.

## Theme and accessibility
- Support a persisted light/dark preference and fall back to the operating-system preference on first visit.
- Swap both logo asset and wordmark contrast with the theme.
- Use semantic controls, accessible names, visible focus, readable contrast and keyboard operation.
- Honor `prefers-reduced-motion`; color must not be the only way to convey status.

## Performance
- Prefer native CSS and browser APIs over heavy runtime libraries.
- Lazy-load non-critical images, avoid layout shifts, and animate opacity/transform rather than layout properties.
- Add dependencies only when a concrete feature needs them and verify a fallback where possible.

## Verification
- Inspect real pages at 320, 360, 390, 430, 768, 1024 and 1440px.
- Test touch, keyboard, dark/light themes, reduced motion, empty/error/success states and horizontal overflow.
- Do not claim full responsiveness until routes have been exercised at representative widths.

## Source inspiration
- Anthropic Frontend Design skill: https://github.com/anthropics/skills/tree/main/skills/frontend-design
- Vercel Web Design Guidelines skill: https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines
