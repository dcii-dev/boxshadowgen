# Reddit Post Draft (r/webdev)

Target URL: https://boxshadowgen.com
Subreddit: r/webdev (or r/Frontend)

Angle: State the problem clearly, explain how the tool solves it, invite feedback. Transparent that it is your project.

---

## Title Option 1

Multi-layer box shadows are tedious to write by hand. I made a free visual builder for it.

## Title Option 2

Free box-shadow generator with per-layer controls, inset support, and presets

## Title Option 3

I made a box-shadow tool that handles multi-layer stacking and exports clean CSS

---

## Post Body (Copy/Paste)

Multi-layer box shadows are one of those CSS patterns that look simple on the surface but eat time in practice. Getting realistic depth means stacking 2-3 layers with different offsets, blurs, and opacities, and tuning those values blind in a stylesheet is slow. Neumorphic effects and colored glows make it worse because you need precise color and opacity coordination between layers.

I built a free tool to solve this:
https://boxshadowgen.com

How it works:

- Add as many shadow layers as you need, each with independent controls for offset, blur, spread, color, and opacity
- Toggle any layer to inset
- See the combined result update live on a preview surface (card, circle, or button)
- Use presets for common patterns like material elevation, soft ambient, neumorphic, and neon glow
- Copy the final CSS when it looks right

The output is standard box-shadow syntax with no dependencies. You paste it into your project and keep going.

I made this because I wanted a faster way to get from "I need a shadow that looks like X" to production-ready CSS without round-tripping between my editor and the browser dozens of times.

It is free, no account needed, and I am actively developing it. If you try it and something feels off or missing, I would genuinely like to hear about it.

---

## Short Comment Reply (if someone asks about sharing)

You can share a link to any shadow config. The state is encoded in the URL hash, so the recipient sees the exact shadow you built without needing a backend or account.

## Short Comment Reply (if someone suggests a feature)

That is a good idea. I will look into adding that. Appreciate the feedback.

## Short Comment Reply (if someone asks about browser support)

The exported CSS is standard box-shadow syntax. No vendor prefixes needed. Multi-layer and inset have full support in all modern browsers.
