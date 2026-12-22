# Taft Eats style guide

A clean white page in Taft Eats green, built for deciding where to eat in seconds. Based on the mbchavezz portfolio style, adapted for an app. Design for phones first.

## Principles

1. **Answer first.** The feed starts right under the title. No hero, tagline or decoration above it.
2. **One accent.** Green marks key numbers, hover, focus and active states. Everything else is black, white or zinc grey.
3. **Lines, not boxes.** Separate things with hairlines. No shadows or thick borders.
4. **Readable outdoors.** Text contrast is at least 4.5:1, so nothing useful is lighter than `zinc-600`.
5. **Numbers come from data.** Counts and prices are computed, never typed by hand.

## Color

| Token | Value | Use |
|---|---|---|
| `primary` | `#326F33` | The accent, on white |
| `primary-on-dark` | `#7CC47D` | The accent, on the black navbar |
| `primary/10` | | Dividers and photo borders |
| `primary/8` | | Background when a photo is missing |
| `zinc-950` | | Navbar |
| `zinc-900` | | Titles and names |
| `zinc-600` | | Details: cuisine, price, distance, status |

## Type

Bricolage Grotesque (`font-display`) for titles and names. Geist (`font-sans`, the default) for everything else.

| Element | Classes |
|---|---|
| Page title | `font-display text-2xl md:text-3xl font-semibold leading-snug` |
| Restaurant name | `font-display text-base font-semibold leading-snug` |
| Details | `text-sm text-zinc-600` |
| Status, such as "Closed" | `text-xs font-medium text-zinc-600` |

Numbers use `tabular-nums`. Titles have no full stop; only the wordmark does.

## Layout

- Wrap every section in `page-container` so it lines up with the navbar.
- Page padding is `pt-8 pb-16`.
- Anything tappable is at least 44px tall (`h-11`).

## Restaurant row

An 80px square photo on the left. On the right: name, then cuisine and price, then rating and walking time. Facts are separated by a middle dot.

- Long names wrap; they are never cut off.
- Say "Closed" in words. Open places get no label.
- A place with no photo shows the first letter of its name.
- One column on phones, two from `md`.

## Form controls

- `h-11 rounded-md border border-zinc-500`, with `text-base` so iPhones don't zoom in when tapped.
- A filter in use turns green: `border-primary bg-primary/8 text-primary font-medium`. Its text also changes to the choice, so color is never the only sign.
- Use the browser's own dropdowns, and give every control a label.

## Motion

Color transitions of 200ms at most, and none when the visitor prefers reduced motion.
