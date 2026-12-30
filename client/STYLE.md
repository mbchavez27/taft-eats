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
| `gold` | `#B7791F` | Only stars on `page`, never words: 3.4 to 1 is enough for symbols, not for text |
| `gold-bright` | `#F5C34B` | Half of the avatars |
| `claim` | `#8A2B35` | Only the "Not claimed yet" badge |

## Type

- **Inter** for everything. It is the default, so it needs no class. Weight and size set titles and names apart, not a second font.
- Any font used for prices must include the ₱ sign.

| Element | Classes |
|---|---|
| Page title | `text-[1.75rem] md:text-[2rem] font-bold leading-tight tracking-tight` |
| Home title, "Where to eat" | `text-4xl md:text-5xl font-bold leading-[1.1] tracking-tighter` |
| Restaurant name | `text-[0.9375rem] font-semibold leading-snug` |
| Details | `text-[0.8125rem] text-ink-soft` |
| Status, such as "Closed" | `text-[0.8125rem] font-medium text-ink-soft` |

Numbers use `tabular-nums`. Titles have no full stop; only the wordmark does.

## Layout

- Wrap every section in `page-container` so it lines up with the navbar.
- The navbar and content stretch with the screen and fill about 87% of it: 6.25% of space on each side from `md`, 40px from `sm`, and 20px on phones. Wider screens get more columns, not longer rows.
- On laptops (`lg`), a photo of Taft Avenue under a 60% black layer fills the space at the sides (`PageBackdrop`). A `page` sheet with square corners covers the middle, 4% from each edge, so all text stays on cream. The photo stays still while the page scrolls. Phones and tablets have no room for it and never download it.
- The photo is `public/taft-avenue-*.webp`, by Judgefloro on Wikimedia Commons, public domain: https://commons.wikimedia.org/wiki/File:09702jfTaft_Avenue_United_Nations_Avenue_Ermita_City_Manilafvf_08.jpg
- Page padding is `pt-8 pb-12`.
- Space in steps of 4 and 8px: 16px from the home title to the filters, 24px from `md`, 12px between filters and between landmarks (8px on tablets), 16px on both sides of the divider, 12 to 16px to the cards.
- Anything tappable is at least 44px tall (`h-11`) on phones. From `md`, filters and search are 36px.

## Navbar

- A slim, solid green bar that stays at the top. Everything on it is quiet: no filled buttons.
- Logo and bold name on the left. On laptops (`lg`), the search box, the list and map switch and the sign in link sit on the far right.
- Phones and tablets show only search and a burger icon. The burger opens a `surface` sidebar from the right in 400ms, with List and Map as rows at the top and sign in and sign up at the bottom. It closes with the X, Escape, a tap outside or a choice.
- Search is always an open box on laptops (`lg`), 256px wide, or a quarter of the navbar when very large text needs the room. On phones and tablets it is an icon in a small box. A tap grows it from right to left in 400ms, to 256px or to the full row on phones, and puts the cursor in it. It never opens on hover. The box is darker green (`bg-ink/20`) with a thin light outline (`border-surface/25`).
- It looks through names, cuisines and dishes. Words can be in any order, and capitals, accents and apostrophes don't matter.
- Enter or a click elsewhere closes the box on phones and tablets and keeps the search. The X and Escape clear the text and keep the cursor there. With no text left, they close the box. On laptops the X only shows when there is text. While a search is on, the small box is filled with `surface`.
- The sign in link is an icon with "Sign in" beside it. Once signed in, the name of the person takes the place of those words, cut off with "…" if long. The card and the sidebar then show the name, "View account" and "Sign out".
- Icons without words sit in a 44px tap area. A short label appears on hover and keyboard focus, and is always there for screen readers (`aria-label`). Pick icons people already know.
- On hover, the sign in icon fills with `surface` and the person inside turns `primary`, in 200ms. No underlines or boxes on navbar links. A small `surface` card with a soft shadow opens under it, 288px wide: a bold "Hungry around Taft?", one line on why to sign in, a solid "Sign in", and "New here? Sign up" in the middle. Once signed in it has their food picture (`FoodAvatar`) beside the name, with the school under it in small `ink-soft` words, then under a thin `line` a sand "View account" and a quiet "Sign out" without a fill. Keep it that short. It grows out of the link in 300ms and shrinks back in 200ms. It also opens on keyboard focus and closes with Escape. Touch screens skip it: a tap opens the sign in page. The current page's link is only marked for screen readers (`aria-current`). Focus rings on the bar use `surface`. Corners are `rounded-md`; no pill shapes.

## Home page sections

- The home title stands alone, with no summary under it. The count is only read out to screen readers when it changes.
- One line holds the filters, a thin divider, then landmarks. Below 1280px the landmarks get their own line and the divider is hidden.
- With no filters on, a titled row sits above All places. Its title says what it holds: "Inside UMall" or "Near DLSU" for the chosen landmark, or else "Nearest to you" or "Closest to campus", 10 places at most. Pressing the chosen landmark again lets go of it.
- "Use my location" ("Near me" on phones), a line button, sits at the right of "Closest to campus". The browser asks for permission by itself on every visit until they allow it. The button says "Finding you…" ("Finding…" on phones) meanwhile, and stays for anyone who said no. The location stays on their device: never send, save or put it in the web address. Farther than 3 km from Taft, the row stays on campus and says why.
- At a landmark, buildings show what is inside them, schools what is within 400 m. The row shows every place there, open ones first. A landmark with no places does not show.
- Each group starts with a small label on the same line, 15px semibold `ink`: "Filter by" and "Landmarks". On phones the label goes above, because the options need the full width.
- Landmarks come 5 to a page, with small arrows and "1/2" at the end of the line. Turning the page does not change the food; picking a landmark does. Names are short, and screen readers get the full name. On phones all of them are in one line to swipe, with a fade at the edge.
- The row of food scrolls sideways. On phones and tablets the next card peeks in; laptops get arrow buttons on the outer edges of the cards when there is more.
- All places is a grid with a small sort at the right of its title: "Sort by", then Cheapest, Nearest or Top rated. Open places always come first.
- "Add a restaurant", the same line button with a plus as "Add an item", sits left of "Sort by". Under `sm` the two get their own line below the title, one at each end. It also shows when nothing matches, because that is when someone misses a place. It is not on the map. It needs an account. Then "Added (name). See it" links to the new page.
- Its form is a `surface` window up to 896px wide, with 40px around it on laptops and 24 to 32px between boxes, with a banner on top: the `primary-soft` band and faint food of an account page, a store icon, what the form is for and what to have ready. The window opens at its title, not in the first box. Below are four parts with a line between them, each with a 48px icon square and one sentence: About (name, kind of food, 1 to 3 photos), Menu (1 to 10 pictures of it, at least one dish with its food type and price, the cheapest and priciest meal), Hours (the open days as 44px buttons, `primary` when on, and one pair of times for all of them, or a pair for each day after "Some days have different hours") and Location (the building, where to look and the exact pin). Everything is required, except where to look. Its code only downloads when it opens.
- Photos and menu pictures have a dashed box to tap or drop files on, with small pictures and a cross on each below. The pin stays in the middle of the map (`PinMap`) and the map moves under it, so a finger never covers the spot, and arrow keys work. "Use my location" moves it to the phone. Choosing a building always moves it there. Photos must open as real pictures of at least 300 pixels a side. Each is saved right away, three at a time, with a spinner on it when that takes long. One that fails gets darker, with "Try again" at the bottom, and the reason is under the box. The form waits until all are saved.
- For an answer that isn't in a dropdown, its last option turns the same box into one to type in, with a small list icon to go back (`ChoiceBox`). Never add a second box below it.
- Made-up answers are refused (`findNonsense`): "asdf", "hahaha", "test", links and code. It only stops what is surely wrong, and every sample name must pass. The items people add to a menu follow the same rules, and prices go from ₱5 to ₱10,000. A hidden box and a 4 second minimum stop simple scripts, but only the server can really keep bots out. It checks the account, the photos and every box again, and takes 15 places a day from one account. A rule or its words must be the same in `new-restaurant.domain.ts` and in Go (`internal/domain/restaurant`).
- Forms never say that they are a preview. A new place is saved and shows for everyone right away, without anyone checking it first. A bad one is hidden after, with the commands in `docs/server.md`. The form stays open until it is saved, so a lost connection or an ended session never costs anyone what they filled in.
- What someone filled in is still there when they come back, after closing the window by accident and after a reload of the same tab (`useFormDraft`, `draft.ts`). This counts for a new place, an item and a review, each kept under the id of the person, so nobody else on the same device gets it. Sending it clears it. Photos that are already saved come back too, for two days. After that, the server throws away what isn't part of a place. Never keep a password.
- All places and Matching places show 15 per page, with the same "1/2" arrows centered 24px under the cards. They only show when there is more than one page. Turning the page goes back up to the title. A new search, filter or sort starts from page 1.
- With a search or filter on, the landmarks go away, Clear filters takes their place, and the title says "Matching places". The sort stays.
- The landmark and sort live in the web address (`landmark`, `sort`), and so does the page (`page`). Clearing filters keeps the landmark and sort.
- Section titles, such as "All places", are 20px bold, 24px from `md`, with 40px above (48px from `md`) and 8 to 12px below. Cards have 12px between them.

## Restaurant card

A photo that fills a small card (square on phones, 4:3 from `sm`), with only the name (15px, 16px from `sm`), price and rating on top at the bottom left.

- The same badge, smaller, fades in at the top right with the details, and never shows before that.
- When a search found the place through a dish, that dish and its price always show under the price range, in semibold, such as "Sisig rice, ₱95". Not when the name or cuisine already matches.
- Everything else slides up in 300ms on hover, keyboard focus or a tap: cuisine, walk, reviews, closing time and up to two tags. Screen readers always get it all. "Closed" always shows.
- A black layer covers the photo: 40% everywhere, and about 65% or more behind the words, growing with them. Do not make it lighter there, or the words get hard to read on bright photos.
- Places without a photo show a plain `line` box. For now the sample places share three test photos, `public/sample-restaurant-*.webp`, from Unsplash on Wikimedia Commons, all CC0: https://commons.wikimedia.org/wiki/File:Pho_for_Dinner_(Unsplash).jpg, https://commons.wikimedia.org/wiki/File:Dim_Sum_Dinner_(Unsplash).jpg and https://commons.wikimedia.org/wiki/File:Dumplings_(Unsplash).jpg
- Facts are separated by a middle dot. Long names wrap; they are never cut off.
- Closed places say "Closed" in words, and their photo is darker. Whether a place is open follows the clock in Manila, and changes by itself while the page is open. Where there is room it also says until when, such as "Closed until Mon 8 AM" (`hours.domain.ts`).
- Tags are small dark `rounded-sm` labels, not pills.
- The grid has two columns on phones (one below 360px), three from `md`, four from `xl`, five from `2xl`.
- When the details need more room than the card has, the card grows. Names never get cut off.

## Map view

- A two-part switch in the navbar changes the home page between Restaurants (fork and knife) and Map. It looks like the search box, and the active half is filled with `surface` and opens up to show its name in `primary`. The other half is only an icon. They move together in 300ms. Search and filters apply to both, except Open now, Min rating and Good to know, which only the map has. A landmark is a filter on the map, but not in the list.
- The filters sit left of the map on laptops (`lg`), 304px wide and as tall as the map, and scroll by themselves. They have their own `surface` card with a 1px `line` border, so they stand out from the page while staying flat, without a shadow. 16px of space inside, and a `line` between the groups. From top to bottom: the number of places with Clear filters beside it, Open now, Landmark, Max budget, Max walk, Min rating, Good to know (tags, any number of them), Cuisine. Every choice is in sight as a small button with a 1px `ink-soft` outline at 70%, no fill, and starts with "Any" (`ChoiceGroup`). On hover the outline turns `primary`. A choice in use has a `primary-soft` fill, a `primary` outline and words, and a small check on the left. It keeps its size, so nothing jumps. A chosen "Any" has an `ink` outline, words and check, because green means a filter is on. Cuisine and Good to know start with the 5 most common, and "View more" (a line button) opens the rest. The chosen one always shows. Open now is a switch, the one round control.
- Landmark is one line with the browser's own dropdown (`LandmarkRow`). Choosing one moves the map there in 500ms and keeps only what is inside the building, or within 400 m of the school. All landmarks show on the map as small dots with names (`LandmarkLabels`).
- On laptops, everything under Landmark starts closed behind a "Filters" row with an arrow, so the list below gets the space. The row says how many of them are on ("Filters · 2", in `primary`). Open now and Landmark always show. The panel on phones and tablets shows everything.
- Laptops list the matching places below the filters, and small screens below the map, where the title peeks out under it. They come open and nearest first (`MapPlaceList`): the name, price and walk, and the dish when a search found one. Picking one opens its pin, and small screens scroll up to it. The picked one has a `primary-soft` fill, also when picked on the map. It starts open with 5 places, "View more" shows the rest, and its title row closes it like Filters (`CollapseButton`). The picked one always shows while it is open. The list only shows once the map has loaded.
- Phones and tablets have a "Filters" button above the map instead, with how many are on ("Filters · 2") and the number of places beside it. It opens the same filters from the left in 400ms, with "Show 20 places" at the bottom.
- Pins are `rounded-md` labels with the lowest price: `primary` when open, `ink-soft` when closed, `ink` when selected. Color is never the only sign: the card also says "Closed".
- A selected place opens a card (`RestaurantDetails`) at the bottom left, 352px wide, or the full width on phones. It is flat like the filter card: `surface`, a 1px `line` border, no shadow. It slides up 12px in 200ms. On screens at least 768px wide and 672px tall (`roomy`) a 128px photo is on top. Smaller ones have a 64px photo at the side, so the way stays in sight. Below come the name (18px bold), rating, cuisine, price and hours, then the walk from the visitor, See details, and Google Maps and OpenStreetMap. On phones those two only show their logos, and a long name stops after two lines.
- The way from the visitor draws itself for every place they pick, once their location is known. The map fits it beside the card, or above it on phones. Without a location, "Show the way from me" asks first.
- "Show my location", a 44px `surface` button with a green locate icon at the top left of the map, moves the map to the visitor's `gold` "You" dot. When that fails, or they are more than 3 km from Taft, a short line beside it (below it on phones) says so and the map stays. While a card is open on phones, only its icon shows, to leave room for the way.
- Keep the map credit line visible. OpenStreetMap requires it.

## Buttons

Four looks, from `button-style.ts`, for buttons and for links that act like one. Never green underlined text.

- Solid and sand buttons are flat, like Apple's: one color, semibold words, no edge, outline or shadow. On hover solid gets a little lighter and sand a little darker, in 200ms. While pressed they shrink to 97% and darken. An arrow in one moves 4px ahead on hover (`arrowIconStyle`), any other icon tilts 12 degrees (`tiltIconStyle`). Nothing moves with reduced motion.
- **Solid**: `primary` with cream text, for the main next step, such as See details. 44px tall, at least 20px below the text above it, or 8px in the small map card.
- **Line** (`lineButtonStyle`): semibold `ink` text and a `primary` icon on a 2px line of `primary` at 40%, like the one under the menu headers, with no box, for small helpers beside something else, such as See all, Add an item, Add a restaurant, Update and Clear filters. On hover a full `primary` line draws itself over it from the left in 300ms. The words stay `ink`, because green words mean a filter is on. 44px tall on phones, 36px from `md`.
- **Sweep** (`sweepToLightStyle`, `sweepToGreenStyle`): the pair on the green band of an account, "Edit profile" in `primary` and "Sign out" in `surface` with a 2px `primary` edge. On hover the color of the other sweeps in from the left in 300ms, like the line of a line button.
- **Sand** (`tallSandButtonStyle`): `line` at 60% with `ink` text, 85% on hover. Only for the second choice beside a solid button, such as Cancel, or a lone button that is the main thing to tap.
- Text is semibold, 16px in a box and 15px on a line. A 16px icon helps: an arrow for where it leads, an ✕ to clear. Corners are `rounded-md`.

## Form controls

- Filters, landmarks and the sort share one look (`control-style.ts`): a 16px icon (not on landmarks, where it would only repeat) and 15px `ink-soft` text, `rounded-md`, with no outline and no pill. They get a sand fill on hover (`bg-line/60`) and a green one when in use (`bg-primary-soft text-primary font-medium`), in 200ms.
- They are 44px tall on phones, with the fill painted 4px inside, and 36px from `md`.
- A filter in use also changes its text to the choice, so color is never the only sign.
- Use the browser's own dropdowns, and give every control a label. The real dropdown is invisible on top of the small text and stays at 16px, so iPhones don't zoom in when tapped (`SelectMenu`).
- Boxes to type in are 44px tall with 16px text, a 1px `ink-soft` border at 70% and the label above. A mistake is told in words under its box, with an icon and a thicker `ink` border, and the first wrong box gets the focus.
- Buttons, filters and navbar links dim while pressed (`active:opacity-70`).

## Motion

Color transitions of 200ms at most, and none when the visitor prefers reduced motion.

- The list and the map slide past each other: the old one leaves in 150ms and the new one arrives in 350ms, the map from the right and the list from the left, like their order in the navbar. Sign in and sign up move the same way.
- Turning a page of landmarks or places slides the new ones in 20px in 350ms, from the side of the arrow that was pressed. Phones swipe the landmarks instead. Nothing moves when the page first opens.

## Restaurant page

- A click or tap anywhere on a card opens `/restaurants/<id>`. The page uses the full width: the photo touches both edges and cream covers the Taft photo at the sides (`handle.isFullWidth` on the route). Text keeps the `page-container` spacing.
- The card becomes the page: its photo and name move and grow as one piece, 500ms to open and 350ms to go back. The other words leave in 70ms and arrive late, and the menu rises 24px. The page being left stays underneath, so the screen is never empty. On laptops the cream sheet widens to the edges together with the photo, and narrows with it on the way back. Names longer than one line fade instead. Nothing moves with reduced motion, or after a swipe back that the phone already animated. Every way out plays it: Back, the logo, the list and map switch, search, sign in and the sidebar (`PageLink`). If the next page has no such card, the photo shrinks a little and fades. The timings are in `app.css`.
- The photo is at least half the screen tall (56% from `lg`), with the name (30px on phones to 60px on laptops) and quick facts on it.
- The banner holds up to 3 photos, and the first is the one on the card. People swipe them, or use the arrows with the number between them (`‹ 1/3 ›`) at the top right, across from Back. It never moves by itself. With one photo there are no arrows.
- Give everything room: 48px above and below the line between sections on phones, 64px from `md`, 80px from `lg`. 40 to 48px between menu groups, 24px between dishes, 28px from `md`, 64 to 80px between columns.
- Section titles are 24px bold, 28px from `md`. Group titles are 18px bold `primary`, 20px from `md`. Dishes are 16px, 18px from `md`.
- Pictures of the menu come first: 1 to 10, upright (3:4), in a row that scrolls sideways like the one on the home page (`SidewaysRow`). A click opens one full screen on `ink`, never cropped, with Close at the left and `‹ 2/10 ›` at the right. A tap on it zooms in 2.5 times on that spot, and another zooms out. The typed list always stays below, because nobody can search or listen to a picture. The test pictures, `public/sample-menu-*.webp`, are drawn by us.
- Lines stay subtle: a 1px `line`, never a thick band or a background color. Only names of dish groups get a stronger one. Between Menu, Reviews and Location it runs edge to edge. Inside a section it stops at the text.
- A section with two parts gives each a title: 20px bold `ink`, 22px from `md` (`partTitleStyle`). Menu has "Pictures" and "Dishes and prices", and Reviews has "Ratings" and "Latest reviews". They stack, with a line between them, 40px from each, 48px from `md`. Without a typed list, only the pictures and a short sentence stay.
- The typed menu shows everything, grouped by kind. Names on the left, semibold prices lined up on the right, and faint dots leading from one to the other on the same baseline (hidden from screen readers, and left out where the menu is under 12rem wide, so large text fits; there a price may drop below its dish). Each group name has its number of items across from it ("6 items") and a 2px line of 30% `primary` below, the one line stronger than the rest. No lines between dishes. Dish names are medium weight, and descriptions are `ink-soft`, 4px below, never under the price. Two columns from `md` and never more, so prices stay close. Like a printed menu, a group stays in one column and reads straight down. Only a lone group splits over both. Add a description only when the name doesn't explain the food.
- The label at the top right of the banner says who looks after the page (`ClaimBadge`): "Claimed by owner" with a check, on `primary`, or "Not claimed yet" with a store icon, on `claim` maroon. Both have `surface` words and a thin `surface` edge, so they show on dark photos. It sits before the photo arrows, and under them on phones.
- Until a place is claimed, "Add an item", a line button with a plus, sits across from "Dishes and prices". It opens a small `surface` dialog with one column of boxes. A claimed place has no button, because its owner looks after the menu. It needs an account (see below), and everyone sees the item right away. The server checks every rule again, also that the place is still unclaimed, and allows 50 a day per person.
- Reviews uses two colors, green and gold, besides the text. Never put anything in it on cards or filled blocks: the avatars are the only fills.
- Ratings sits right on the page. The score is the one big thing, 72px bold `primary`, 96px from `md`, with 24px `gold` stars filled to the exact score (`Stars`), the number of reviews, and how many percent gave 4 or 5 stars. Beside it from `lg`, with a standing 1px `line` between them, below it before that, are 6px `primary` bars with 15px `ink-soft` numbers. Each bar is a button that shows only those reviews, 44px tall on phones, 40px from `md`.
- A review (`ReviewQuote`) shows the stars, then the words, then the person. The newest 3 are 18px medium, 20px from `md`, cut off after 6 lines, in three columns from `lg`. A 1px `line` separates them: standing between columns, lying between rows, also in the window with all of them.
- Everyone gets a food picture instead of a letter (`FoodAvatar`): one of 12 icons in a 44px `rounded-md` square, `surface` on `primary` or `ink` on `gold-bright`, always the same for the same name.
- Under 12rem wide, which only happens with very large text, the avatars go away.
- Between Ratings and Latest reviews, "Been here?" has a box that looks like one to type in: only a thin `ink-soft` outline at 35% that turns `primary` on hover, never a fill, and `ink-soft` words. It is the only box in Reviews. On the left is a `primary` square with a pencil, or the food avatar once signed in. The words and the five stars both start a review. From `md` the stars stand on the right behind a `line`, on phones below it.
- Stars to choose from are 32px, 36px from `md`, with a `gold` outline and a soft `gold-bright` tint inside. They fill one after another with a small pop, 40ms apart, and a word below says what they mean. They light up once when they first come into view. Nothing moves with reduced motion.
- After posting, the same box shows their avatar, stars, the first line and "Edit": one review per person, which comes first in the list and fades in.
- The window to write a review is 576px wide, and fills the screen on phones. It has 36px stars in the middle, the chosen one 20% larger, with one bold word below (Bad, Not great, Okay, Good, Loved it), then one box for the words. The counter only shows for the last 100 of 500 characters. A click outside doesn't close it, and closing keeps the words.
- Things that need an account look the same for everyone. Only a tap asks to sign in, in a small window (`SignInDialog`) with a title that says what for, one sentence on why, "Sign in" and "Sign up". Afterwards people are back at the same spot, and what they wanted opens by itself. Never lock or gray out a button for this, and never ask before someone wants something.
- Everyone has one review per place. Posting again replaces it and gives it today's date. The server allows 25 new ones a day per person, and changes don't count. When someone's session ended, the window asks them to sign in, and their words and stars are there again after.
- Whatever takes longer than 400ms shows that it is on its way (`useIsSlow`); faster things show nothing extra, so the site doesn't flicker. A page gets a 4px `gold-bright` line across the top (`LoadingLine`). A button turns its icon into a spinner of the same size (`BusyIcon`), and a second tap does nothing. Screen readers hear both. Nothing moves with reduced motion.
- Without a connection the page always stays. A form says "No connection. Check your internet, then try again." above its button and keeps every word. A tapped link says so in a dark line at the bottom (`Notice`), and opens by itself once the connection is back. So a page with a `loader` needs a `clientLoader` with `keepTrying`, and one with an `action` a `clientAction` with `sendForm`. The code of every page downloads right after the first one, unless the phone saves data.
- A page that couldn't load for another reason has a "Try again" button.
- All windows come and go the same way (`windowStyle` and `useModal`): they fade in and rise 24px in 350ms while the page dims, and leave in 200ms, sinking 12px. That goes for the close button, Escape, a tap outside and posting. The sidebar slides out the way it came. Nothing moves with reduced motion.
- "See all 128" opens every review in a window in the middle, up to 1024px wide, with at least 48px of the dimmed page on both sides. On phones it fills the screen. There is one review per row, never columns, with a 1px `line` between them. From `md` the person stands on the left and the stars and words on the right. The reviews follow one after another, 30ms apart. Nothing moves with reduced motion. The stars and the sort stay on top. It shows 10, then 10 more each time.
- Links to Menu, Reviews and Location stay under the navbar while scrolling. The one being read has the same soft green fill as a filter in use, and it is Location at the very bottom. A tapped one turns on right away, without lighting up the ones it passes.
- Location has two parts, "Getting there" and "Also close by", with a line between them and no boxes.
- "Getting there" starts with the full name of the building or landmark in `primary`, then the address. Below are rows with thin lines: Find it (what a map can't tell, such as the stall), Hours (open or closed now, then the week in as few rows as possible, such as "Mon to Fri"), and On foot from the 3 closest landmarks. A row without anything to say is left out. The walk from DLSU is always the known one. The others are estimates.
- The map stands still and shows the place's name on a `primary` label, with nearby landmarks as small dots with names. On phones it comes right after the address. It only loads once someone scrolls near it (`WhenNear`), because drawing it keeps a phone busy for seconds. If it can't load, a sand area says so instead of leaving a hole.
- "Show the way from me" is a line button right under the map on phones and above "Directions on" on laptops. This page never asks for the location by itself. The way is a `primary` line that draws itself in 600ms from a `gold` "You" dot while the map moves out to fit it, and the minutes and meters replace the question in words. The way is worked out on their device from our own file of streets, never by a route service. Most people download the streets within 3 km of campus, and only someone farther away gets the ones up to 5 km. Beyond that, "Get directions on Google Maps" replaces the walking links and lets them pick a commute or a drive. When the way can't be found, one line says why.
- "Also close by" links to up to 3 other places within a 10 minute walk, open ones first, in the same columns as Latest reviews.
- "Directions on" offers Google Maps and OpenStreetMap side by side, each in its own look (`MapAppLink`): white, a thin outline in the app's color, `ink` text and a 20px logo, with a hint of blue or green on hover. "Get directions on Google Maps" looks the same. These colors are used nowhere else. The logos are the official ones (Google's from gstatic.com, OpenStreetMap's from its website's code), made smaller but never changed, and served from our own site so opening a page tells neither app. Both are plain links that open walking directions in a new tab with only the destination filled in, so they need no key or payment. Never add the visitor's location.

## Sign in and sign up

- One column, 384px at most, in the middle of the page (`AuthPage`). It is flat, without a card. From top to bottom: the title, the form, a line with "or", "Continue with Google", and a line button to the other page, in the middle.
- Switching between the two slides them past each other: the old one leaves in 150ms and the new one arrives in 350ms, sign up from the right and sign in from the left. They arrive the same way from the navbar, the sidebar and the sign in window. Nothing moves with reduced motion.
- The Google button follows Google's rules: white, a `#747775` outline, `#1f1f1f` words and their logo as it is, served from our own site. These colors are used nowhere else. It is for every Google account. A small line under it says that any school email near Taft gets a badge.
- Someone with a school email has a small outlined badge beside their name (`SchoolBadge`) in the sidebar, and the same words without the outline under the name in the account card, once we know the email is theirs. Google tells us that right away. Schools on or near Taft have their own name on it, such as "DLSU" or "Benilde" (the list is in `server/internal/domain/account/school.go`). Any other `.edu` email says "Student". A typed email gets none until it can be confirmed.
- A password is hidden, with "Show" inside the box. It needs 10 characters. The server also refuses ones that are easy to guess: common ones, also with a year behind them, the same few signs over and over, and little more than their own name or email. There are no rules about capitals or signs, which only make people choose worse ones. Only the server saves it, as a hash. Never show it elsewhere or put it in the web address.
- A form checks itself first, then the server has the last word. Both put what to fix under the box and move there. When no box is to blame, one line above the button says what went wrong (`FormProblem`). A wrong email and a wrong password get the same words, so nobody can find out who has an account.
- "Continue with Google" always shows. Until Google sign-in is built, it signs in as a made-up student while developing, and on the real site it says to use an email instead.

## Account page

- `/account` uses the full width (`handle.isFullWidth`). At the top is a `primary-soft` band from edge to edge with everything in the middle: the food picture (96px, 112px from `md`) in a 4px `surface` edge, tilted 4 degrees until hovered, the name (30px, 48px from `md`), the school badge, the bio, and "Edit profile" with "Sign out" beside it. Whatever is missing is left out. The 12 foods lie faintly behind it (`FoodPattern`, `primary` at 15%), mostly at the sides. Phones show 8 of them, so none is behind the words.
- What someone did is shown as big numbers with small labels and thin lines between: reviews, their average, dishes and places added. They only show once there is something to count.
- Below, "Account information" stands on the left from `lg`, a third wide, and what they posted on the right, with a standing `line` between them. Smaller screens stack them. No cards.
- Each row of information starts with an icon in a 40px `primary-soft` square, or Google's logo. The label is small and `ink-soft`, the value below it 18px semibold.
- On the right are "Your reviews", "Dishes you added" and "Restaurants you added". Reviews and dishes start with a photo of the place, 72px, 96px from `md` (`PlaceThumb`), which zooms a little when the link beside it is hovered and opens the place too. Dishes have dots leading to a `primary` price, like a menu. Restaurants use the cards of the home page.
- Only the name and bio can be edited, in a small window. The email can't, because the school badge depends on it. A new name also goes on earlier reviews and dishes.
- Opening it, the profile grows from 94% in 350ms and the rest rises 24px after it. Both leave in 100ms, except when signing out, which goes home at once. Nothing moves with reduced motion.
- It is only for people who are signed in. Everyone else goes to `/sign-in?to=account`, which says "Sign in to see your account." and leads back after signing in or up. Signing out there goes home. The server checks this too. Under "Account information", people with a password can change it in a small window. It asks for the current one and signs out their other devices.

## Pages of other people

- `/students/<id>` is the page of someone else (`ProfileLayout`, shared with `/account`). Everyone can open it. The name and food picture on a review lead there (`StudentLink`), and your own name leads to `/account`. People are always told apart by id, never by name, because two people can share one.
- It looks the same without any buttons in the band. "About Ana" takes the place of "Account information", with the school, favorite food (what they reviewed most) and the month of their first review. The lists say "Ana's reviews", "Dishes Ana added" and "Restaurants Ana added". Empty ones are left out.
- An email and how someone signs in are private. The server must never send them for someone else, not even hidden.
- A list of reviews shows 5, then "View more".

## App icon

- The browser tab (`favicon.ico`) and phone home screen (`apple-touch-icon.png`) use the cream logo on `primary` green, so it shows on light and dark tabs.
