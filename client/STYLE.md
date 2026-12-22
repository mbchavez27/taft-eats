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
| `surface` | `#FFFDF8` | Search box, Log in button, and text on the navbar |
| `ink` | `#231D15` | Titles, names, typed text |
| `ink-soft` | `#5C5346` | Details: cuisine, price, distance, status |
| `primary` | `#326F33` | Navbar, and the accent on the page |
| `primary-soft` | `#E6EDDB` | Active filters, and tiles with no photo |
| `line` | `#E5DCC9` | Dividers. At 60% (`bg-line/60`), the fill of unused filters |

## Type

- **Poppins** (`font-heading`) for the navbar name and links, page titles, restaurant names and the letter on photo tiles. Use only `font-semibold` or `font-bold`; no other weights are loaded.
- **Inter** for everything else. It is the default, so it needs no class. Most of our text is short facts at small sizes, such as prices and walking times, and Inter stays clear there.
- Keep prices in Inter. Any font used for prices must include the ₱ sign.

| Element | Classes |
|---|---|
| Page title | `font-heading text-[1.75rem] md:text-[2rem] font-bold leading-tight` |
| Restaurant name | `font-heading text-[0.9375rem] font-semibold leading-snug` |
| Details | `text-[0.8125rem] text-ink-soft` |
| Status, such as "Closed" | `text-[0.8125rem] font-medium text-ink-soft` |

Numbers use `tabular-nums`. Titles have no full stop; only the wordmark does.

## Layout

- Wrap every section in `page-container` so it lines up with the navbar.
- Pages are full width, with no maximum. Wider screens get more columns, not longer rows.
- Page padding is `pt-8 pb-12`.
- Space in steps of 4 and 8px: 4px from title to summary, 24px to the filters, 8px between filters, 16px to the list.
- Anything tappable is at least 44px tall (`h-11`) on phones. From `md`, form controls are 40px (`md:h-10`).

## Navbar

- A solid green bar that stays at the top: light logo and name on the left, search in the middle, Map and Log in on the right. On phones, search sits on its own line below.
- Log in is the one filled button, so it stands out. Map is a plain link, and search is a light box with a magnifier inside.
- Text and focus rings on the bar use `surface`.
- Everything uses `rounded-md`, like the filters; no pill shapes. Search and Log in are both 40px tall from `md`, and gaps are even: `gap-2` from icon to label, `gap-3` between links.
- The name is 17px `font-bold` and letter-spaced (`tracking-widest`) except on the smallest phones. Links are `font-semibold`, 14px on phones and 15px from `md`. Search text is 15px from `md`.
- The current page's link is underlined. On narrow phones the Log in icon hides first, then the Map icon.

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
