# Ada — mascot & identity

Ada is the face of **Before You Sign**: a Seattle permit advisor who reads the
rules so an owner doesn't have to. Warm, competent, unhurried — the opposite of
a government form.

## Files

| File | Use |
|---|---|
| `ada-badge.svg` | Primary mascot. Anywhere 40px and up. |
| `ada-mark.svg` | Simplified. Favicons and anything under 40px. |
| `ada-lockup.svg` | Horizontal logo: mascot + name + descriptor. |
| `ada-listening.svg` | Mic is open. |
| `ada-thinking.svg` | Agents are running. |
| `ada-speaking.svg` | Reading the briefing aloud. |
| `ada-alert.svg` | High-risk verdict. Amber ring. |
| `png/` | Raster exports for slides, social and app stores. |

Open `/brand/` in the running app for the full sheet.

## In code

```tsx
import AdaFace from "@/components/AdaFace";

<AdaFace mode="thinking" size={96} />
// idle · welcoming · listening · thinking · speaking · alert
```

`AdaFace` adds the live ring and breathing animation; the SVG carries the
character. State goes on the ring, never on the face — that way Ada never looks
like she's pulling a face at the user.

## Rules

- Keep the circular badge intact. Don't crop her out of it.
- Don't recolour the badge. The teal is the product's accent, `#1d5b56`.
- Don't stretch. Scale both axes together.
- Under 40px use `ada-mark.svg` — the full badge turns to mush.
- Minimum clear space: 25% of the badge diameter on every side.
- She's an illustration, not a photo. Never present her as a real advisor,
  and never let her sign off on legal advice.

## Palette

| Token | Hex | Where |
|---|---|---|
| Accent | `#1d5b56` | Badge, blazer |
| Deep | `#0c2f2c` | Badge vignette |
| Warm | `#f0c49c` | Skin |
| Ink | `#15171c` | Hair, glasses |
| Gain | `#1f5e36` | Approval seal |
| Paper | `#f7f5f1` | Collar, document |
