# UAIcheguei — Front-end rules

Before changing the interface, read `.agents/skills/frontend-design/SKILL.md` and `.agents/skills/web-design-guidelines/SKILL.md`.

- Keep the current static HTML/CSS/JavaScript architecture unless a migration is explicitly requested.
- Mobile-first is mandatory: check 320, 360, 390, 430, 768, 1024 and 1440 CSS-pixel widths.
- Keep the light/dark theme, logo variants, contrast, keyboard focus and reduced-motion behavior consistent across every route.
- Prefer CSS, native browser APIs and progressive enhancement over large runtime dependencies. Do not add WebGL/Three.js just for decoration.
- Test key flows and check horizontal overflow; do not call a page responsive based only on its stylesheet.
- Keep demo-only cart, checkout and dashboard data clearly labeled as local demonstration data.
