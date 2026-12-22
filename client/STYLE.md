# Taft Eats style guide

A warm cream page with Taft Eats green, built for deciding where to eat in seconds. Design for phones first.

## Principles

1. **Answer first.** The feed starts right under the title. No hero, tagline or decoration above it.
2. **One accent.** Green marks key numbers, hover, focus and active states. Everything else is cream, sand or warm brown.
3. **Lines, not boxes.** Separate things with hairlines. No shadows or thick borders.
4. **Readable outdoors.** Text contrast is at least 4.5:1, so no text is lighter than `ink-soft`.
5. **Numbers come from data.** Counts and prices are computed, never typed by hand.

## Color

Defined in `app/app.css`. Use these names, not raw values or Tailwind's own greys.

| Token | Value | Use |
|---|---|---|
| `page` | `#FBF7EE` | Page |
| `surface` | `#FFFDF8` | Search box, unused filters, and text on the navbar |
| `ink` | `#231D15` | Titles, names, typed text |
| `ink-soft` | `#5C5346` | Details: cuisine, price, distance, status |
| `primary` | `#326F33` | Navbar, and the accent on the page |
| `primary-soft` | `#E6EDDB` | Active filters, and tiles with no photo |
| `line` | `#E5DCC9` | Dividers and photo borders. Too light for control borders |
| `control` | `#8A7F6E` | Borders of the search box and filters |

## Type

- **Poppins** (`font-heading`) for the navbar name and links, page titles, restaurant names and the letter on photo tiles. Use only `font-semibold` or `font-bold`; no other weights are loaded.
- **Inter** for everything else. It is the default, so it needs no class. Most of our text is short facts at small sizes, such as prices and walking times, and Inter stays clear there.
- Keep prices in Inter. Any font used for prices must include the ₱ sign.

| Element | Classes |
|---|---|
| Page title | `font-heading text-xl md:text-2xl font-semibold leading-snug` |
| Restaurant name | `font-heading text-[0.9375rem] font-semibold leading-snug` |
| Details | `text-[0.8125rem] text-ink-soft` |
| Status, such as "Closed" | `text-xs font-medium text-ink-soft` |

Numbers use `tabular-nums`. Titles have no full stop; only the wordmark does.

## Layout

- Wrap every section in `page-container` so it lines up with the navbar.
- Pages are full width, with no maximum. Wider screens get more columns, not longer rows.
- Page padding is `pt-6 pb-12`.
- Anything tappable is at least 44px tall (`h-11`) on phones. From `md`, form controls are 36px (`md:h-9`).

## Navbar

- A slim green bar that stays at the top: light logo and name, search, then Map, Saved and Log in.
- On phones, search sits on its own line below. The current page's link is underlined.
- The name and links are bold (`font-bold`), and the name is letter-spaced (`tracking-widest`) except on the smallest phones. Text and focus rings on the bar use `surface`.

## Restaurant row

A 64px square photo on the left. On the right: name, then cuisine and price, then rating and walking time. Facts are separated by a middle dot.

- Long names wrap; they are never cut off.
- Say "Closed" in words. Open places get no label.
- A place with no photo shows the first letter of its name.
- The photo hides when very large text leaves too little room for the words.
- One column on phones, two from `md`, three from `xl`, four from `2xl`.

## Form controls

- `h-11 rounded-md border border-control`, with `text-base` so iPhones don't zoom in when tapped. From `md`: `h-9 text-sm`.
- A filter in use turns green: `border-primary bg-primary-soft text-primary font-medium`. Its text also changes to the choice, so color is never the only sign.
- Use the browser's own dropdowns, and give every control a label.

## Motion

Color transitions of 200ms at most, and none when the visitor prefers reduced motion.
