# Reddit Post Draft (r/CSS)

Target URL: https://boxshadowgen.com
Subreddit: r/CSS

Use this as a value-first post. Keep tone practical, avoid promotional language, and disclose it is your project.

---

## Title Option 1

I built a visual CSS box-shadow generator with multi-layer support. Looking for feedback from r/CSS

## Title Option 2

Built a layered box-shadow builder with inset support, presets, and CSS export. What would you improve?

## Title Option 3

Would love r/CSS feedback on this box-shadow generator (multi-layer, inset, live preview)

---

## Post Body (Copy/Paste)

Hey folks, I built a small tool to speed up box-shadow work:
https://boxshadowgen.com

It lets you build shadows visually and copy production-ready CSS.

Current features:

- Multi-layer shadow stacking with per-layer controls
- Inset shadow support
- Offset, blur, spread, color, and opacity controls
- Preset library for common effects (card lift, glow, neumorphic, etc.)
- Live preview on a neutral background
- Copy-ready CSS output

I made it because multi-layer shadows take too much trial and error to tune by hand, especially when matching a design comp or building neumorphic effects.

If you are open to sharing feedback, I would love input on:

1. Which shadow controls feel missing for real production workflows?
2. What presets would save the most time for common use cases?
3. Any edge cases around inset or colored shadows I should handle better?

Happy to implement suggestions from this thread.

---

## Short Comment Reply (if someone asks for motivation)

Main goal is reducing shadow iteration time. Multi-layer shadows in particular are slow to tune manually, and I wanted something that produces usable CSS quickly so I can keep refining in my actual codebase.

## Short Comment Reply (if someone says "this looks promotional")

Fair point. I shared it mainly to get technical feedback from people who use box-shadow heavily in real projects. Happy to remove if it does not fit the sub rules.

## Short Comment Reply (if someone asks about browser support)

Exported CSS uses standard box-shadow syntax with no vendor prefixes needed. The inset keyword and multi-layer comma syntax have full modern browser support.
