# Taft Eats style guide

A warm cream page with Taft Eats green, built for deciding where to eat in seconds. Design for phones first.

## Principles

1. **Answer first.** The feed starts right under the title. No hero, tagline or decoration above it.
2. **One accent.** Green marks key numbers, hover, focus and active states. Everything else is cream, sand or warm brown.
3. **Content first.** One strong title per page, then few text sizes. Separate things with space and hairlines. No outlines, shadows or thick borders.
4. **Readable outdoors.** Text contrast is at least 4.5:1, so no text is lighter than `ink-soft`.
5. **Numbers come from data.** Counts and prices are computed, never typed by hand.

## Color

Defined in `app/app.css`. Use these names, not raw values or Tailwind's own greys.

| Token | Value | Use |
|---|---|---|
| `page` | `#FBF7EE` | Page |
| `surface` | `#FFFDF8` | Text on the navbar |
| `ink` | `#231D15` | Titles, names, typed text |
| `ink-soft` | `#5C5346` | Details: cuisine, price, distance, status |
| `primary` | `#326F33` | Navbar, and the accent on the page |
| `primary-soft` | `#E6EDDB` | Active filters, and tiles with no photo |
| `line` | `#E5DCC9` | Dividers. At 60% (`bg-line/60`), the fill of unused filters |

## Type

- **Inter** for everything. It is the default, so it needs no class. Weight and size set titles and names apart, not a second font.
- Any font used for prices must include the ₱ sign.

| Element | Classes |
|---|---|
| Page title | `text-[1.75rem] md:text-[2rem] font-bold leading-tight tracking-tight` |
| Restaurant name | `text-[0.9375rem] font-semibold leading-snug` |
| Details | `text-[0.8125rem] text-ink-soft` |
| Status, such as "Closed" | `text-[0.8125rem] font-medium text-ink-soft` |

Numbers use `tabular-nums`. Titles have no full stop; only the wordmark does.

## Layout

- Wrap every section in `page-container` so it lines up with the navbar.
- Pages are full width, with no maximum. Wider screens get more columns, not longer rows.
- Page padding is `pt-8 pb-12`.
- Space in steps of 4 and 8px: 4px from title to summary, 24px to the filters, 8px between filters, 16px to the list.
- Anything tappable is at least 44px tall (`h-11`) on phones. From `md`, filters are 40px (`md:h-10`) and search is 36px (`md:h-9`).

## Navbar

- A slim, solid green bar that stays at the top. Everything on it is quiet: no icons on links, no filled buttons.
- Logo and bold name on the left. Search sits right beside it, then Map and Log in on the far right, split by a thin line. On phones, search sits on its own line below.
- Search is a darker green box (`bg-ink/20`) with a thin light outline (`border-surface/25`), light text and a magnifier.
- Links are 15px `font-medium`. Map is `text-surface/85`; Log in is full `surface`, so it stands out a little. Don't go lighter than 85%, or the text gets hard to read.
- The current page's link is underlined. Focus rings on the bar use `surface`. Corners are `rounded-md`; no pill shapes.

## Restaurant row

A 64px square photo on the left. On the right: name, then cuisine and price, then rating and walking time. Facts are separated by a middle dot.

- The divider starts under the name, not under the photo.
- Long names wrap; they are never cut off.
- Say "Closed" in words. Open places get no label.
- A place with no photo shows the first letter of its name.
- The photo hides when very large text leaves too little room for the words.
- One column on phones, two from `md`, three from `xl`, four from `2xl`.

## Form controls

- `h-11 rounded-md bg-line/60` with no outline, and `text-base` so iPhones don't zoom in when tapped. From `md`: `h-10 text-[0.9375rem]`.
- A filter in use turns green: `bg-primary-soft text-primary font-medium`. Its text also changes to the choice, so color is never the only sign.
- Use the browser's own dropdowns, and give every control a label.
- Buttons, filters and navbar links dim while pressed (`active:opacity-70`).

## Motion

Color transitions of 200ms at most, and none when the visitor prefers reduced motion.
