# Motion

The shared tokens are in `lib/motion/tokens.css`. Use 150 ms for immediate feedback, 250 ms for short transitions, and 400 ms for one-time reveals. The two spring curves use small overshoot without a runtime animation library. The first render includes the final content and geometry. An intersection observer adds effects once as content enters view.

| Effect | Placement |
| --- | --- |
| Count-up | University, country, and verified-fact totals. Tabular numerals and an invisible full-width value reserve space. |
| Clip reveal | Campus cards, detail hero, campus tab, galleries, and lightbox. |
| Shared photo | Native card photo navigation and the university hero in browsers with cross-document View Transitions. The hero uses a short fade where shared transitions are unavailable. |
| Line draw | Admission steps, deadline calendar entries, and calculator chart baseline. |
| Pop | Toasts, fit-state changes, and optimistic save and compare controls. |
| Sweep | Verified badges and skeletons. A translated gradient runs once. |
| Text stream | The guided admissions assistant reveals words at a steady pace. The layout reserves the full answer and assistive technology receives it in one announcement. |
| Flip | Featured university cards. A pressed-state button supports tap and keyboard, and the inactive face is removed from keyboard navigation. |
| Cylinder | The desktop featured carousel imports its controller when visible. Arrow buttons, arrow keys, and drag advance it. Mobile and reduced motion use the same scroll-snap cards. |
| Parallax and words | The hero background uses a 10 px scroll-driven transform where supported. The visible headline words enter once. |

The operating system preference and the browser setting at `/settings` both suppress animation and give instant state feedback. `/design` includes samples and links to the featured and shared-photo flows. `e2e/motion.spec.ts` checks desktop interaction for layout shifts below 0.05 and long tasks above 50 ms, and checks the reduced-motion path. The Lighthouse CI gate separately checks the mobile page budgets.
