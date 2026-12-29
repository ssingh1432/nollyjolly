# NollyJolly: Interface Style Guide

**Status:** Proposed for owner approval. Screens built in steps 1 and 2 do not yet follow all of it.
**Date:** 27 December 2026
**Adds to:** [Brand Identity Guidelines](BRAND_IDENTITY_GUIDELINES.md). Brand colours there remain provisional until sampled from the logo file. This guide covers website and owner screens, not packaging or the logo.

## 1. Principles

Calm and readable first; phone first; one obvious main action per screen; colour never carries meaning alone.

## 2. Colours

Three themes, chosen by the visitor in the header (decision D-050). Warm is the default. The values live in `src/app/globals.css`.

| Role | Variable | Warm | Premium | Bold |
|---|---|---|---|---|
| Background | `--nj-bg` | `#FFF8F0` | `#FAFAF7` | `#FFFFFF` |
| Cards | `--nj-surface` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` |
| Brand | `--nj-brand` | `#FF6B4A` | `#0F172A` | `#E11D48` |
| Secondary or supporting | `--nj-secondary` | `#2A9D8F` | `#F8E1E7` | `#E0E7FF` |
| Action only | `--nj-cta` | `#FFB800` | `#D4A017` | `#84CC16` |
| Text | `--nj-text` | `#1A1A1A` | `#1A1A1A` | `#1A1A1A` |
| Muted text | `--nj-muted` | `#6B7280` | `#6B7280` | `#6B7280` |
| Decorative border | `--nj-border` | `#E5E0D8` | `#E5E5E0` | `#E5E7EB` |
| Brand text and filled buttons | `--nj-brand-ink` | `#B23A1F` | `#0F172A` | `#BE123C` |
| Links | `--nj-secondary-ink` | `#1B6F65` | `#7A3B4E` | `#3730A3` |
| Chips and hover | `--nj-tint` | `#E6F4F2` | `#F8E1E7` | `#E0E7FF` |

White text on the warm brand or secondary colour is too faint to read (below 4.5), so text and filled buttons use the darker "ink" shades. `tests/theme.test.ts` checks the contrast of every theme.

### The 60-30-10 rule by page

The shares are a guide to visual weight, not a pixel count.

| Page | 60%: background and cards | 30%: brand and secondary | 10%: action colour |
|---|---|---|---|
| Header | Page background | Name, search button, menu chips | None |
| Footer | None | Brand-ink band | None |
| Home | Page, product cards | Category chips, headings | A "Shop now" button, if a banner is added |
| Category and search | Page, product cards | Filters, Apply button | None |
| Product | Page, photo | Wishlist and compare buttons | Add to cart |
| Cart | Line panels | Headings, links | Checkout |
| Checkout | White panels, nothing promotional | Verify button | Place order |
| Support, account, blog | Page, panels | Buttons, links, headings | None (a blog may use "Shop now") |
| Owner screens | Page, panels | All buttons | None |

- The action colour is used only by `.btn-cta`. Never for text, icons, borders, badges or backgrounds.
- Its label is always dark text.
- Product cards always use the surface colour.
- Status colours (below) stay the same in every theme.

### Status (text on its tint, always with words or an icon)

| Status | Text | Tint | Contrast |
|---|---|---|---|
| Success | `#0F6B5C` | `#E3F5F1` | 5.67 |
| Error | `#B3261E` | `#FCE9E7` | 5.59 |
| Warning | `#7A4F00` | `#FFF2D6` | 6.42 |
| Information | `#45204F` | `#F3ECFA` | 11.57 |

### Brand pastels

Pink `#F28DBB`, lavender `#C69BE7`, periwinkle `#91A4E8`, mint `#79D9C2` and turquoise `#22C8B4` are decoration only: never text or the only edge of a control (contrast on white is about 1.7 to 2.3).

## 3. Fonts

- **Family:** Noto Sans with Noto Sans Devanagari, self-hosted, then the system sans-serif. It covers English, Nepali and Hindi. Check file size on slow networks before adopting.
- **Weights:** 400 body, 600 headings and buttons, 700 prices.

| Role | Size / line height |
|---|---|
| Page title | 24 / 32 px |
| Section title | 20 / 28 px |
| Body and form fields | 16 / 24 px (16 px stops phones zooming on focus) |
| Secondary | 14 / 20 px |
| Smallest, labels only | 12 / 18 px |

- Sizes in `rem` so user text settings work. Devanagari needs line height of at least 1.5 for body text.
- No all-capitals; no italic for Nepali or Hindi; reading lines of about 75 characters at most.

## 4. Shadows, corners and spacing

| Level | Shadow | Use |
|---|---|---|
| 0 | none, 1 px divider | Cards, sections |
| 1 | `0 1px 3px rgba(0,0,0,0.12)` | Card on hover |
| 2 | `0 4px 12px rgba(0,0,0,0.16)` | Menus, suggestions, sticky bars |
| 3 | `0 12px 32px rgba(0,0,0,0.24)` | Dialogs, over a 40% black backdrop |

- Corners: 8 px controls, 12 px cards and dialogs, fully round chips.
- Spacing steps: 4, 8, 12, 16, 24, 32, 48 px. Phone side margin 16 px.
- Keep pages compact: menu and category chips sit in one line that scrolls sideways; products are separated by 1 px lines, with no gaps or rounded cards.
- No shadow on text or on the logo.

## 5. Clickable areas

- Minimum touch target **44 × 44 px**, with at least 8 px between neighbours. Text links inside sentences are excepted.
- The whole product card is one link. Do not put a second control inside a link.
- A clickable thing looks clickable: filled, outlined or underlined. Plain coloured text alone is not enough.

| Control | Look |
|---|---|
| Action button | Action colour, dark text. One per screen |
| Main button | Brand-ink fill, white text |
| Second button | White, 1 px brand-ink edge and text |
| Destructive button | White, 1 px error edge and text; asks for confirmation |
| Link | Link colour, underlined in text |
| Chip | Theme tint, dark text |
| Field | White, 1 px input edge, label always visible above |

| State | Rule |
|---|---|
| Hover | Darker fill or theme tint; never the only signal, phones have no hover |
| Focus | 3 px focus ring, 2 px gap, on every control; never removed |
| Pressed | Darker fill, slightly smaller |
| Disabled | Disabled colours, with the reason shown |
| Loading | Keep the size, show progress, block a second tap |
| Selected | Theme tint plus a tick or bold text |
| Error | Error edge plus a message under the field saying how to fix it |

## 6. Images, motion and layout

- Product images: square, alt text, reserved space so pages do not jump.
- Motion: 150 to 250 ms; off when the device asks for reduced motion. Nothing flashes. Video plays only on tap.
- Layout: one column on phones; 2 product columns, then 3 at 640 px and 4 at 1024 px. Content width at most 1024 px. No sideways scrolling at 320 px.
- Checkout: white surface, no decoration, no promotions that pull the customer away, total always visible.
- No countdown timers, fake scarcity, pre-ticked extras or hidden charges.
- Dark mode is not part of launch; do not half-support it.

## 7. Words

Short, plain and specific. Buttons say what happens ("Place order", not "Submit"). Errors never blame the customer. Allow Nepali and Hindi text to be longer than English.
