---
name: web-design-guidelines
description: Review UAIcheguei pages for responsive defects, accessibility, interaction quality, visual consistency and performance before shipping.
---

# Web Design Guidelines Skill

Run this review after implementing a UI change.

## Review checklist
1. **Layout:** no horizontal page overflow at 320–1440px; grids collapse cleanly; cards and forms keep their content.
2. **Navigation:** all routes remain reachable on touch screens; menus do not force the viewport wider than the device.
3. **Controls:** buttons and inputs are comfortably tappable, labeled, keyboard reachable and show focus.
4. **Theme:** verify light and dark surfaces, text, form fields, icons, borders and the correct logo asset.
5. **States:** check loading, empty, error, success, disabled and demo-only states where relevant.
6. **Motion:** respect reduced motion; avoid scroll-jacking, flashing and expensive effects on mobile.
7. **Performance:** avoid unnecessary dependencies, huge images, forced synchronous layout and animation of width/height/top/left.
8. **Content:** preserve Portuguese labels, explain demo-only behavior and do not imply a real payment or order backend exists.
9. **Regression:** test customer search, catalog filters, cart, checkout demo, profiles, dashboards and all 48 internal pages.
10. **Evidence:** report which tests ran, the viewport sizes covered and any remaining failures.

## Release gate
A page is not considered mobile-ready merely because it has a media query. Check its rendered width, scroll width, primary actions and visual hierarchy in a browser.

## Source inspiration
- Vercel Web Design Guidelines: https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines
- Anthropic Frontend Design: https://github.com/anthropics/skills/tree/main/skills/frontend-design
