# Code notes

Comments moved out of the code, word for word, with where they belonged and
why they moved. The symbol is the anchor to look for; line numbers drift.

## e2e/browsing.spec.ts

### `top of file` (line 1 at move)
Status: explains
> // The product page, sorting and filtering, live search and instant cart updates.

### `test('choosing a delivery option shows straight away, even on a slow connection')` (line 78 at move)
Status: explains
> // Make saving take 2 seconds.

### `test('choosing a delivery option shows straight away, even on a slow connection')` (line 88 at move)
Status: explains
> // Well before the save finishes.

### `test('choosing a delivery option shows straight away, even on a slow connection')` (line 91 at move)
Status: explains
> // And it's still right once the backend has answered and the cart reloads.

## e2e/checkout.spec.ts

### `test('shows each item in the cart and the item count')` (line 3 at move)
Status: explains
> // The default cart: 2 pairs of socks (free delivery) and 1 basketball ($4.99 delivery).

### `test('choosing a delivery option updates the date and the shipping cost')` (line 34 at move)
Status: explains
> // $9.99 for the socks + $4.99 for the basketball.

## e2e/fixtures.ts

### `top of file` (lines 1–2 at move)
Status: now enforced by ESLint `no-restricted-imports` in eslint.project-rules.js (browser tests use the fixtures)
> // Shared setup for the browser tests. Import `test` and `expect` from here
> // instead of from '@playwright/test'.

### `function createBackend` (line 13 at move)
Status: explains
> /** Talks to the test backend directly, to set up data or check the result. */

### `type Fixtures › backend` (line 32 at move)
Status: explains
> /** The test backend. Its data is reset to the defaults before every test. */

### `type Fixtures › allowConsoleErrors` (line 34 at move)
Status: explains
> /** Set with `test.use({ allowConsoleErrors: true })` in tests that expect errors. */

### `const test › backend` (line 44 at move)
Status: explains
> // Every test starts from the default products, cart and orders.

### `const test › pageGuard` (line 49 at move)
Status: explains
> // Fails the test if the page logs an error, crashes, or opens a pop-up.

## e2e/orders.spec.ts

### `test('lists the past orders')` (line 3 at move)
Status: explains
> // The default data has 2 past orders, both already delivered.

### `test.describe('a package that does not exist') › test.use(…)` (line 41 at move)
Status: explains
> // The backend answers 404, which the browser logs.

## e2e/resilience.spec.ts

### `top of file` (line 1 at move)
Status: explains
> // Slow responses, failed requests, bad data and unknown pages.

### `test.describe('when things go wrong') › test.use(…)` (line 32 at move)
Status: explains
> // Each of these makes requests fail on purpose, which the browser logs.

### `test.describe('when things go wrong') › test('bad data from the backend shows the error page, not a blank screen')` (line 55 at move)
Status: explains
> // Products with no rating make the product cards crash.

### `test.describe('when things go wrong') › test('bad data from the backend shows the error page, not a blank screen')` (line 61 at move)
Status: explains
> // Once the data is fixed, the link back home works again.

## eslint.project-rules.js

### `const AXIOS_OUTSIDE_API` (lines 1–6 at move)
Status: explains
> // Trust Pyramid checks: rules that used to live only in the README or in
> // comments, written as lint rules so that breaking one fails the lint run
> // instead of relying on someone remembering it.
> //
> // eslint.config.js adds these to its own rules, so `npm run lint` (and your
> // editor) run them on every change.

### File header (lines 5–8 at move)
Status: stale: eslint.config.js now includes these rules, so `npm run lint` runs them and the separate `-c` command is no longer needed; the file now exports its rules (as `projectRules`) instead of a whole config.
> //     npx eslint -c eslint.trust-pyramid.config.js .
> //
> // Everything in eslint.config.js still applies; this only adds rules.

### `const BANNED_HOOKS` (lines 36–37 at move)
Status: explains
> // Hooks that need nuance to use correctly: dependency arrays to get right, or
> // escape hatches out of React's normal data flow. Each says what to do instead.

### `const ADAPTERS` (lines 50–51 at move)
Status: explains
> // The one folder allowed to use the banned hooks: code that has to keep
> // something outside React (like a setTimeout) in step with a component.

### `const AXIOS` (lines 59–60 at move)
Status: explains
> // ESLint keeps only the last setting of a rule for a file, so each block below
> // lists every restriction that applies to its files.

### `const projectRules` (lines 68–69 at move)
Status: explains
> // 1 + 2: requests go through api.ts; buttons use useSingleMutation;
> // and 7: no nuanced hooks, anywhere in src (tests included).

### `const projectRules › ignores` (line 80 at move)
Status: explains
> // the one place allowed to call axios

### `const projectRules › ignores` (line 81 at move)
Status: explains
> // wraps useMutation (checked below)

### `const projectRules › ignores` (line 82 at move)
Status: explains
> // tests mock axios

### `const projectRules` (line 96 at move)
Status: explains
> // 3: no pop-ups; 4: no fetch() or XMLHttpRequest outside api.ts.

### `const projectRules › files` (line 113 at move)
Status: explains
> // api.ts makes the requests (through axios), but still no pop-ups.

### `const projectRules` (line 121 at move)
Status: explains
> // 5: query keys are written once, in api.ts.

### `const projectRules` (line 133 at move)
Status: explains
> // 6: browser tests use the shared fixtures.

### `const projectRules` (line 142 at move)
Status: explains
> // 7, the exception: adapters may use the nuanced hooks. Last, so it wins.

## fuzz/api-contract.fuzz.test.ts

### `top of file` (lines 1–5 at move)
Status: explains
> // Promise (src/types.ts): "Shapes of the data the backend sends". The app
> // trusts those types without checking them at runtime, so if the backend ever
> // sends something else (a missing rating, a quantity as a string), TypeScript
> // can't catch it. This drives the backend through random carts and orders and
> // checks every response the app reads against the types, field by field.

### `type Check` (lines 12–13 at move)
Status: explains
> // A tiny runtime version of src/types.ts. Each check returns the problems it
> // found, as "path: what's wrong", so a failure says exactly which field broke.

### `it('every response the app reads matches src/types.ts') › const step` (lines 57–58 at move)
Status: explains
> // What the app can do: add (1–10), change a quantity (1–99) or delivery
> // option, remove an item, place an order, search.

### `it('every response the app reads matches src/types.ts') › const result` (line 80 at move)
Status: explains
> // The same requests, with the same ?expand=, that src/api.ts sends.

## fuzz/arrange-products.fuzz.test.ts

### `top of file` (lines 1–4 at move)
Status: explains
> // Promise (src/utils/products.ts, arrangeProducts):
> //   "The products to show: those with at least `minRating` stars, in the
> //    chosen order. Returns a new array and leaves `products` as it was."
> // Plus the URL helpers: "anything unknown means the default".

### `it('shows exactly the products with enough stars, in the chosen order, without changing the list')` (line 34 at move)
Status: explains
> // "leaves products as it was"

### `it('shows exactly the products with enough stars, in the chosen order, without changing the list')` (line 35 at move)
Status: explains
> // "a new array"

### `it('shows exactly the products with enough stars, in the chosen order, without changing the list')` (line 36 at move)
Status: explains
> // exactly those with enough stars

### `it('shows exactly the products with enough stars, in the chosen order, without changing the list')` (line 39 at move)
Status: explains
> // in the chosen order

### `it('shows exactly the products with enough stars, in the chosen order, without changing the list')` (line 48 at move)
Status: explains
> // featured keeps the backend's order

### `it('reads any ?sort= and ?rating= value back as a valid choice')` (line 61 at move)
Status: explains
> // What the page writes into the URL reads back as the same choice.

## fuzz/cart-limits.fuzz.test.ts

### `top of file` (lines 1–9 at move)
Status: explains
> // Promises about how big a cart quantity can get.
> //
> // - The checkout's Update box (src/pages/checkout/CartItemDetails.tsx) only
> //   saves "a whole number from 1 to 99" (MAX_QUANTITY). So every quantity the
> //   cart can reach through the app should be one that box accepts; otherwise
> //   Update → Save, without changing anything, shows an error.
> // - The Payment Summary rows add up: Items + Shipping = Total before tax, and
> //   Total before tax + Estimated tax = Order total, in whole cents, for any
> //   quantity the backend accepted.

### `const CHECKOUT_MAX_QUANTITY` (line 16 at move)
Status: explains
> // MAX_QUANTITY in src/pages/checkout/CartItemDetails.tsx.

### `it('every quantity the app can put in the cart is one the checkout can save') › const step` (lines 44–45 at move)
Status: explains
> // Only what the app itself sends: Add to Cart (dropdown 1–10), Buy again
> // (1), and the checkout's Update box (1–99).

### `it('the payment summary adds up exactly for any quantity the backend accepts') › const quantity` (line 69 at move)
Status: explains
> // The backend's own rule for PUT is "a whole number of 1 or more".

### `it('the payment summary adds up exactly for any quantity the backend accepts') › const result` (line 81 at move)
Status: explains
> // rejected: nothing to add up

### `it('the payment summary adds up exactly for any quantity the backend accepts') › const result › const items` (line 88 at move)
Status: explains
> // Worked out with BigInt, so the expected values are exact.

## fuzz/cart-quantities.fuzz.test.ts

### `top of file` (lines 1–6 at move)
Status: explains
> // Promise (Ecommerce-backend/documentation.md and models/CartItem.js):
> //   POST /api/cart-items   quantity "Must be between 1 and 10"
> //   PUT  /api/cart-items   quantity "must be from 1 to 99"
> //   CartItem.quantity is an INTEGER, and every money field is in whole cents.
> // So: a request is accepted only with a whole quantity in that range, and the
> // payment summary only ever holds whole cents.

### `const quantity` (lines 30–31 at move)
Status: explains
> // Whole and fractional quantities, in and out of range. Fractions are tenths,
> // so a failure shrinks to something readable like 1.5.

## fuzz/checkout-total.fuzz.test.ts

### `top of file` (lines 1–4 at move)
Status: explains
> // Promise: the "Order total" shown at checkout (GET /api/payment-summary) is
> // what the order is charged (POST /api/orders → totalCostCents). The two are
> // computed by different code: summary = beforeTax + round(beforeTax × 0.1),
> // order = round(beforeTax × 1.1).

## fuzz/run-property.ts

### `top of file` (lines 1–4 at move)
Status: explains
> // Runs a fast-check property for a fixed time, reports how many inputs it
> // tried, and keeps any failure: the smallest failing input is saved to
> // fuzz/corpus/<name>.json and tried first on every later run, even after the
> // bug is fixed, so it stays a regression check.

### `function runProperty › const isAsync` (lines 32–40 at move)
Status: explains
> // Run in slices, with a pause for the event loop between them. A plain
> // (non-async) property otherwise keeps the test worker busy for the whole
> // run, so it can't answer Vitest, which then fails the run with "Timeout
> // calling onTaskUpdate" even though every test passed.
> //
> // Async properties are sliced by number of runs, never by time: fast-check's
> // time limit stops waiting for an async run that's still going and leaves it
> // running in the background, where it changes the shared test backend under
> // the next runs (a cart showing 42 when the run had just saved 7).

### `function runProperty › const slice › interruptAfterTimeLimit` (line 49 at move)
Status: explains
> // keep going until the time limit…

### `function runProperty › const slice` (line 51 at move)
Status: explains
> // …which is not a failure in itself

### `function runProperty › examples` (line 55 at move)
Status: explains
> // The saved failure is tried first, once.

## fuzz/search.fuzz.test.ts

### `top of file` (lines 1–5 at move)
Status: explains
> // Promise (Ecommerce-backend/documentation.md, routes/products.js):
> //   GET /api/products?search=...  "Search term to find products by name or
> //   keywords", case-insensitive.
> // So: the results are exactly the products whose name or a keyword contains
> // the term (ignoring case), in the usual order, whatever characters it holds.

### `function expectedMatches` (line 23 at move)
Status: explains
> /** The promise, written independently of the backend's code. */

### `it('finds exactly the products whose name or keywords contain the term, ignoring case') › const piece` (lines 33–34 at move)
Status: explains
> // Pieces of real names and keywords (so there are matches), or any
> // printable text, including &, #, +, %, ? and spaces.

## fuzz/test-backend.ts

### `top of file` (lines 1–3 at move)
Status: explains
> // Starts a private copy of Ecommerce-backend for the fuzz tests: its own empty
> // folder (so its database.sqlite is new and thrown away afterwards) and its own
> // free port, so the real database and any running dev server are never touched.

### `function startTestBackend` (line 44 at move)
Status: explains
> /* still starting */

## index.html

### `file` (line 9 at move)
Status: explains
> <!-- Load a font called Roboto from Google Fonts. -->

## playwright.config.ts

### `const BACKEND_PORT` (lines 6–7 at move)
Status: explains
> // The browser tests start their own backend and front end on these ports, so
> // they never touch the servers (or the database) you use while developing.

### `const testDatabaseDir` (lines 13–14 at move)
Status: explains
> // The backend keeps database.sqlite in the folder it's started from. Starting
> // it here keeps the test data away from Ecommerce-backend/database.sqlite.

### `workers` (lines 20–21 at move)
Status: explains
> // The tests share one backend and reset its data before each test,
> // so they run one at a time.

### `projects › use` (lines 35–37 at move)
Status: explains
> // Uses the Microsoft Edge already installed, so no browser download.
> // To use Playwright's own Chromium instead: `npx playwright install chromium`
> // and remove `channel`.

## scripts/comments.mjs

### `top of file` (line 1)
Status: explains
> The comment check that `npm run lint` runs. Every comment in the project's own
> files lives in CODE_NOTES.md, except one disclaimer line per file and comments
> a tool reads (`/// <reference>`, `eslint-disable`, `@ts-expect-error`,
> `@jsxImportSource`, shebangs). It parses files with TypeScript, so `//` inside
> a string, a regex or JSX text isn't mistaken for a comment. It skips
> node_modules, dist, public, test output, recheck/ and fuzz/corpus/.

## scripts/recheck.mjs

### `top of file` (lines 1–10 at move)
Status: explains
> // Runs every check on the project, one after another, and saves the results
> // as recheck/<date>-check-<number>.md, so each run is kept and can be compared
> // with the ones before it. The number goes up by one each run.
> //
> //     npm run recheck
> //     npm run recheck -- "Why this run: after the quantity fix"   (adds a note)
> //     FUZZ_SECONDS=10 npm run recheck                              (quicker fuzz)
> //
> // It never stops early: a failing check is recorded, with the end of its
> // output, and the next one still runs. It exits with 1 if anything failed.

### `const checks` (line 45 at move)
Status: explains
> // Each check: the command, and how to sum up its output in one line.

### `top of file` (line 83 at move)
Status: explains
> // Number this run one higher than the highest saved so far.

### `const git` (line 94 at move)
Status: explains
> // Without a shell, so Windows doesn't treat the % in --format as a variable.

## src/App.tsx

### `function App` (line 10 at move)
Status: explains
> // Pages load their own data (see api.ts), so nothing needs passing down.

### `function App` (line 15 at move)
Status: explains
> // Keyed on the page, so going back to another page clears a crash.

## src/adapters/useTimeout.ts

### `top of file` (lines 1–5 at move)
Status: stale: the rules file is now eslint.project-rules.js; the adapters exception is its last block
> // The one place allowed to use useEffect (see the hook ban in
> // eslint.trust-pyramid.config.js). setTimeout has nothing React can subscribe
> // to, so something has to cancel a timer that's still waiting when the
> // component leaves the page. Otherwise a late timer could, for example, run a
> // search and navigate after you've already moved to another page.

### `function useTimeout` (line 8 at move)
Status: explains
> /**
>  * One timer per component. `start` replaces any timer still waiting, and the
>  * timer is cancelled when the component goes away.
>  *
>  *     const hideLater = useTimeout();
>  *     hideLater.start(() => setShowAdded(false), 2000);
>  */

## src/api.ts

### `top of file` (lines 1–6 at move)
Status: explains
> // Everything the app loads from the backend, in one place.
> //
> // Each query has a key (its name in the cache) and a function that fetches it.
> // Components call `useQuery(cartQuery)` etc. and TanStack Query takes care of
> // loading/error states, sharing one copy between components, and ignoring
> // out-of-date responses.

### `const paymentSummaryQuery` (line 17 at move)
Status: now enforced by the totals' key being built from `cartQuery.queryKey`
> // Starts with 'cart' so that refreshing the cart refreshes the totals too.

### `const productsQuery › placeholderData` (line 36 at move)
Status: explains
> // While a new search loads, keep showing the previous results.

### `function cartChange` (line 52 at move)
Status: explains
> /**
>  * Mutation options for a request that changes the cart. The change shows
>  * straight away (`change` edits the cached cart), is undone if the request
>  * fails, and the cart reloads afterwards either way so it matches the backend
>  * and the totals update.
>  *
>  *     useSingleMutation(cartChange(queryClient,
>  *         (quantity: number) => updateCartItem(productId, { quantity }),
>  *         (cart, quantity) => cart.map(...)));
>  */

### `function cartChange` doc comment, example (lines 58–60 at move)
Status: stale: components no longer call axios; they call `updateCartItem` and friends from api.ts, and eslint.project-rules.js rejects axios outside api.ts. Replaced by an example that uses `updateCartItem`.
>  *     useSingleMutation(cartChange(queryClient,
>  *         (quantity: number) => axios.put(url, { quantity }),
>  *         (cart, quantity) => cart.map(...)));

### `function cartChange › onMutate` (line 70 at move)
Status: explains
> // Stop a reload that's already on its way from overwriting the change.

### `function cartChange › onMutate` (line 74 at move)
Status: explains
> // Handed to onError, to put the cart back.

### `function refreshCart` (line 82 at move)
Status: explains
> /**
>  * Marks the cart (and its totals) as out of date, so every component showing
>  * it fetches it again. Resolves once the new cart has arrived.
>  */

### `function refreshCart` (lines 87–89 at move)
Status: explains
> // A cart or totals request that's still on its way may have been answered
> // before this change. Without this, a first-time request would be reused
> // instead of sent again, and could show out-of-date totals.

### `const addToCart` (lines 94–95 at move)
Status: now enforced by ESLint `no-restricted-imports` in eslint.project-rules.js (requests go through api.ts)
> // Changes to the cart and orders. Components send these through
> // useSingleMutation; nothing outside this file imports axios.

## src/components/AddToCart.tsx

### `function AddToCart` (line 11 at move)
Status: explains
> /**
>  * Quantity dropdown, "Added" message and Add to Cart button, used on the
>  * product cards and the product page. The header's cart count goes up
>  * straight away, before the backend has answered.
>  */

### `function AddToCart › const hideTimer` (line 20 at move)
Status: explains
> // Cancel the "Added" timer if the product disappears (e.g. a new search).

### `function AddToCart › const addToCart` (line 30 at move)
Status: explains
> // The backend gives new items the free delivery option ("1").

### `function AddToCart › const handleAddToCart` (line 36 at move)
Status: explains
> // Show "Added" for a moment; adding again restarts the timer.

## src/components/ErrorBoundary.test.tsx

### `beforeEach(…)` (line 10 at move)
Status: explains
> // React and the boundary both log the crash; keep the test output clean.

## src/components/ErrorBoundary.tsx

### `class ErrorBoundary` (line 7 at move)
Status: explains
> /**
>  * If anything inside crashes while drawing, show a message instead of a blank
>  * white page. React only supports this as a class component.
>  */

### `class ErrorBoundary › render` (line 32 at move)
Status: explains
> /* A plain link (not <Link>) so the whole app starts fresh. */

## src/components/Header.tsx

### `const SEARCH_DELAY_MS` (line 13 at move)
Status: explains
> /** How long to wait after the last keystroke before searching. */

### `function Header` (line 21 at move)
Status: explains
> // Shares the cached cart with every other component that uses it.

### `function Header` (lines 26–28 at move)
Status: explains
> // What's typed in the box. It follows the URL when the search changes some
> // other way (the logo, the back button), but not when it only differs by
> // spaces we trimmed off, or a half-typed "socks " would lose its space.

### `function Header › const searchFor` (line 43 at move)
Status: explains
> // Keep the sort order and rating filter.

### `function Header › const handleChange` (line 56 at move)
Status: explains
> // On the home page, results update as you type. Elsewhere, press Enter.

### `function Header › const handleChange` (line 58 at move)
Status: explains
> // `replace` so each pause in typing doesn't add a Back-button step.

## src/components/PageMeta.tsx

### `type Favicon` (line 1 at move)
Status: explains
> // Each page's favicon in public/, e.g. "cart" → /cart-favicon.png.

### `function PageMeta` (line 9 at move)
Status: explains
> /** Sets the browser tab's title and icon. React moves both into <head>. */

## src/index.css

### `file` (line 4 at move)
Status: explains
> /* The <body> element has a default margin of 8px
>      on all sides. This removes the default margins. */

### `file` (line 9 at move)
Status: explains
> /* Remove the default margins of <p> elements. */

### `file` (line 65 at move)
Status: explains
> /* These styles will limit text to 2 lines. Anything
>    beyond 2 lines will be replaced with "..."
>    You can find this code by using an A.I. tool or by
>    searching in Google.
>    https://css-tricks.com/almanac/properties/l/line-clamp/ */

### `file` (line 90 at move)
Status: explains
> /* Styles for dropdown selectors. */

### `file` (line 106 at move)
Status: explains
> /* Shown when a page can't reach the backend. */

### `file` (line 117 at move)
Status: explains
> /* Buttons are disabled while their request is running. */

### `file` (line 129 at move)
Status: explains
> /* Shown next to a button when its request fails. */

### `file` (line 136 at move)
Status: explains
> /* "Loading…" and empty-page messages. */

### `file` (line 149 at move)
Status: explains
> /* Shown by ErrorBoundary when a page crashes. */

## src/pages/browsing.test.tsx

### `top of file` (line 1 at move)
Status: explains
> // The product page, sorting and filtering, live search and instant cart updates.

### `describe('instant cart updates') › const never` (line 175 at move)
Status: explains
> // A request that never answers, to look at the page before it does.

## src/pages/checkout/CartItemDetails.tsx

### `function CartItemDetails › const saveMutation` (line 17 at move)
Status: explains
> // The new quantity shows straight away, and goes back if saving fails.

### `function CartItemDetails › const deleteMutation` (lines 24–25 at move)
Status: explains
> // Not instant: if the item vanished and then the delete failed, it would
> // come back with nowhere to show the error.

### `function CartItemDetails › const isBusy` (line 30 at move)
Status: explains
> // Neither button can be used while the other's request is running.

### `function CartItemDetails › const saveQuantity` (lines 61–62 at move)
Status: explains
> // Close the box now; the new quantity is already showing. If saving
> // fails, the old quantity comes back with an error under it.

## src/pages/checkout/CheckoutHeader.css

### `file` (line 38 at move)
Status: explains
> /* @media is used to create responsive design (making the
>    website look good on any screen size). This @media
>    means when the screen width is 575px or less, different
>    styles (inside the {...}) will be applied. */

## src/pages/checkout/CheckoutHeader.tsx

### `function CheckoutHeader` (line 7 at move)
Status: explains
> /** The checkout page's own header: logo, item count and a lock icon. */

## src/pages/checkout/CheckoutPage.css

### `file` (line 9 at move)
Status: explains
> /* margin-left: auto;
>      margin-right auto;
>      Is a trick for centering an element horizontally
>      without needing a container. */

### `file` (line 25 at move)
Status: explains
> /* Here, 1fr means the first column will take
>      up the remaining space in the grid. */

### `file` (line 30 at move)
Status: explains
> /* Use align-items: start; to prevent the elements
>      in the grid from stretching vertically. */

### `file` (line 62 at move)
Status: explains
> /* grid-row: 1 means this element will be placed into row
>       1 in the grid. (Normally, the row that an element is
>       placed in is determined by the order of the elements in
>       the HTML. grid-row overrides this default ordering). */

### `file` (line 81 at move)
Status: explains
> /* 100px 1fr 1fr; means the 2nd and 3rd column will
>     take up half the remaining space in the grid
>     (they will divide up the remaining space evenly). */

### `file` (line 99 at move)
Status: explains
> /* margin-left: auto;
>      margin-right auto;
>      Is a trick for centering an element horizontally
>      without needing a container. */

### `file` (line 124 at move)
Status: explains
> /* grid-column: 1 means this element will be placed
>        in column 1 in the grid. (Normally, the column that
>        an element is placed in is determined by the order
>        of the elements in the HTML. grid-column overrides
>        this default ordering).
>
>        / span 2 means this element will take up 2 columns
>        in the grid (Normally, each element takes up 1
>        column in the grid). */

### `file` (line 173 at move)
Status: explains
> /* 1fr auto; means the width of the 2nd column will be
>      determined by the elements inside the column (auto).
>      The 1st column will take up the remaining space. */

### `file` (line 212 at move)
Status: explains
> /* Update / Save / Delete are buttons (keyboard-friendly) styled as text links. */

### `file` (line 232 at move)
Status: explains
> /* While a new delivery option is being saved. */

## src/pages/checkout/CheckoutPage.tsx

### `function CheckoutPage › const optionsResult` (lines 12–13 at move)
Status: explains
> // Not tied to the cart, so cart changes don't refetch them. They still
> // refresh when you return to the tab, which keeps the dates current.

### `function CheckoutPage › const summaryResult` (line 15 at move)
Status: now enforced by the totals' key being built from `cartQuery.queryKey` in src/api.ts
> // Fetched again whenever the cart is refreshed (its key starts with 'cart').

## src/pages/checkout/DeliveryOptions.tsx

### `function DeliveryOptions › const changeOption` (line 16 at move)
Status: explains
> // The new option is ticked (and its date shown) straight away.

### `function DeliveryOptions › const updateDeliveryOption` (line 26 at move)
Status: explains
> // Clicking the option that's already chosen doesn't need a request.

## src/pages/checkout/PaymentSummary.tsx

### `function PaymentSummary › const placeOrder` (lines 12–13 at move)
Status: explains
> // The button stays disabled until we've left the page, so a double-click
> // can't place the same order twice.

### `function PaymentSummary › const placeOrder › onSuccess` (line 17 at move)
Status: explains
> // Forget the old order list so the orders page loads one with the new order.

### `function PaymentSummary › const placeOrder › onSuccess` (lines 19–20 at move)
Status: explains
> // Absolute path: './orders' would resolve to /checkout/orders (a 404).
> // Leave before the cart reloads, or "Your cart is empty" flashes up first.

## src/pages/checkout/checkout.test.tsx

### `describe('DeliveryOptions') › it('saves the new option before reloading the cart')` (line 84 at move)
Status: explains
> // The save only finishes a moment later, like a real request.

## src/pages/features.test.tsx

### `describe('TrackingPage') › it('marks the right stage and fills the bar by elapsed time')` (line 70 at move)
Status: explains
> // halfway

### `describe('OrdersPage') › it('Buy again adds one to the cart, reloads the cart and confirms')` (line 190 at move)
Status: explains
> // Once when the page opened, once after adding.

## src/pages/home/HomePage.css

### `file` (line 8 at move)
Status: explains
> /* - In CSS Grid, 1fr means a column will take up the
>        remaining space in the grid.
>      - If we write 1fr 1fr ... 1fr; 8 times, this will
>        divide the grid into 8 columns, each taking up an
>        equal amount of the space.
>      - repeat(8, 1fr); is a shortcut for repeating "1fr"
>        8 times (instead of typing out "1fr" 8 times).
>        repeat(...) is a special property that works with
>        display: grid; */

### `file` (line 20 at move)
Status: explains
> /* @media is used to create responsive design (making the
>    website look good on any screen size). This @media
>    means when the screen width is 2000px or less, we
>    will divide the grid into 7 columns instead of 8. */

### `file` (line 30 at move)
Status: explains
> /* This @media means when the screen width is 1600px or
>    less, we will divide the grid into 6 columns. */

### `file` (line 91 at move)
Status: explains
> /* Images overflow the container by default. To prevent this, set
>      max-width and max-height to 100% to stay inside container. */

### `file` (line 141 at move)
Status: explains
> /* At first, the "Added to cart" message will
>      be invisible. Use JavaScript to change the
>      opacity and make it visible. */

### `file` (line 158 at move)
Status: explains
> /* The page's top margin only clears the fixed header; leave a gap below it. */

### `file` (line 169 at move)
Status: explains
> /* Shown for a moment after "Add to Cart" succeeds. */

### `file` (line 174 at move)
Status: explains
> /* The product's image and name link to its page. */

### `file` (line 189 at move)
Status: explains
> /* Product count, sort order and rating filter above the grid. */

### `file` (line 208 at move)
Status: explains
> /* A button that looks like a link. */

## src/pages/home/HomePage.tsx

### `function HomePage › const sort` (line 15 at move)
Status: explains
> // Kept in the URL, so a sorted/filtered view can be bookmarked or shared.

### `function HomePage › const setOption` (line 22 at move)
Status: explains
> /** Sets one URL option, leaving it out of the URL when it's the default. */

### `function HomePage` (line 71 at move)
Status: explains
> /* While a new search loads, the old results are still shown; don't judge them. */

## src/pages/home/Product.test.tsx

### `describe('product component') › it('saves to the cart before reloading it')` (line 75 at move)
Status: explains
> // The save only finishes a moment later, like a real request.

## src/pages/home/Product.tsx

### `function Product` (line 6 at move)
Status: explains
> /** One card in the home page's product grid. */

## src/pages/orders/OrderProduct.tsx

### `function OrderProduct › const hideTimer` (line 22 at move)
Status: explains
> // Cancel the "✓ Added" timer if we leave the page.

## src/pages/orders/OrdersPage.css

### `file` (line 8 at move)
Status: explains
> /* margin-left: auto;
>      margin-right auto;
>      Is a trick for centering an element horizontally
>      without needing a container. */

### `file` (line 170 at move)
Status: explains
> /* grid-column: 2 means this element will be placed
>        in column 2 in the grid. (Normally, the column that
>        an element is placed in is determined by the order
>        of the elements in the HTML. grid-column overrides
>        this default ordering). */

### `file` (line 209 at move)
Status: explains
> /* grid-column: auto; undos grid-column: 2; from above.
>       This element will now be placed in its normal column
>       in the grid. */

## src/pages/product/ProductPage.css

### `file` (line 19 at move)
Status: explains
> /* Image above the details on narrow screens. */

### `file` (line 86 at move)
Status: explains
> /* The shared Add to Cart controls (see AddToCart.tsx). */

## src/pages/product/ProductPage.tsx

### `function ProductPage` (line 12 at move)
Status: explains
> // The same list the home page shows, so it's usually already loaded.

## src/pages/tracking/TrackingPage.css

### `file` (line 8 at move)
Status: explains
> /* margin-left: auto;
>      margin-right auto;
>      Is a trick for centering an element horizontally
>      without needing a container. */

## src/pages/tracking/TrackingPage.tsx

### `function getProgress` (line 11 at move)
Status: explains
> // Where a package is between the order being placed and its delivery date.

### `function isNotFound` (line 27 at move)
Status: explains
> // True for an axios error whose response was a 404.

### `function TrackingPage` (line 88 at move)
Status: explains
> /* Always show a sliver so a new order doesn't look like an empty bar. */

## src/queryClient.ts

### `function createQueryClient` (line 3 at move)
Status: explains
> /** The cache that holds everything the app has loaded from the backend. */

### `function createQueryClient › queryCache` (line 6 at move)
Status: explains
> // Log every failed request in one place; the pages show their own messages.

### `function createQueryClient › defaultOptions › queries` (lines 14–15 at move)
Status: explains
> // The backend runs locally, so a failure almost always means it isn't
> // running. Show the error straight away instead of retrying.

## src/robustness.test.tsx

### `top of file` (lines 1–2 at move)
Status: explains
> // Double-clicks, empty pages, loading messages, out-of-order responses and
> // the shared cart cache.

### `const never` (line 27 at move)
Status: explains
> // A request that never answers, so the button stays busy.

### `describe('CheckoutPage') › it('ignores old totals that arrive after newer ones')` (line 180 at move)
Status: explains
> // The cart changes while the first totals are still on their way.

### `describe('CheckoutPage') › it('ignores old totals that arrive after newer ones')` (line 184 at move)
Status: explains
> // The first (now out of date) answer finally arrives.

## src/setupTests.ts

### `top of file` (line 1 at move)
Status: explains
> // Adds matchers like toBeInTheDocument() to Vitest's expect, with their types.

## src/test-utils.tsx

### `top of file` (line 1 at move)
Status: explains
> // Helpers shared by the tests. Test files call vi.mock('axios') themselves.

### `type Response` (lines 11–12 at move)
Status: explains
> // axios's methods are generic, which makes their mocks awkward to type.
> // These views describe just what the tests need: a URL in, `{ data }` out.

### `function renderWithClient` (line 19 at move)
Status: explains
> /**
>  * render(), inside its own fresh query cache so tests never share loaded data.
>  * Also returns the `queryClient`, e.g. to check what gets refreshed.
>  */

### `function mockGet` (line 31 at move)
Status: explains
> /**
>  * Makes axios.get answer each path (ignoring any `?query`) with the given data,
>  * e.g. `mockGet({ '/api/cart-items': [] })`. Any other path fails.
>  */

### `function getCalls` (line 43 at move)
Status: explains
> /** How many times axios.get was called for `path` (ignoring any `?query`). */

### `function resolveLater` (line 71 at move)
Status: explains
> /** A promise that resolves after `ms`, recording `label` when it does. */

## src/types.ts

### `type Product` (line 1 at move)
Status: explains
> // Shapes of the data the backend sends (see Ecommerce-backend/models and routes).

### `type CartItemWithProduct` (line 21 at move)
Status: explains
> /** A cart item from `/api/cart-items?expand=product`. */

### `type DeliveryOption` (line 26 at move)
Status: explains
> /** A delivery option from `/api/delivery-options?expand=estimatedDeliveryTime`. */

### `type OrderProduct` (line 34 at move)
Status: explains
> /** One product in an order from `/api/orders?expand=products`. */

## src/utils/products.ts

### `function parseSortOrder` (line 18 at move)
Status: explains
> /** Reads `?sort=` from the URL; anything unknown means the default order. */

### `function parseMinRating` (line 23 at move)
Status: explains
> /** Reads `?rating=` from the URL; anything unknown means no filter. */

### `function arrangeProducts` (line 28 at move)
Status: explains
> /**
>  * The products to show: those with at least `minRating` stars, in the chosen
>  * order. Returns a new array and leaves `products` as it was.
>  */

### `function arrangeProducts` (line 41 at move)
Status: explains
> // Best rated first; between equal ratings, the most reviewed first.

## src/utils/useSingleMutation.ts

### `function useSingleMutation` (line 5 at move)
Status: explains
> /**
>  * TanStack Query's `useMutation`, except that calling `mutate` again while the
>  * first request is still running does nothing.
>  *
>  * `isPending` disables the button, but only from the next render, so a very
>  * fast double-click could otherwise send the same request twice (two orders).
>  *
>  * `onSuccess` passed to `mutate` runs after the options' own `onSuccess` and
>  * `onSettled` have finished, e.g. after the cart has reloaded.
>  */

## tsconfig.app.json

### `"compilerOptions" › "moduleResolution"` (line 10 at move)
Status: explains
> /* Bundler mode */

### `"compilerOptions" › "strict"` (line 18 at move)
Status: explains
> /* Linting */

## tsconfig.fuzz.json

### `"extends"` (lines 2–3 at move)
Status: stale: `include` doesn't list the lint config, and `npm run typecheck` now checks this project through tsconfig.json
> // Type-checks the fuzz tests and the Trust Pyramid lint config:
> //   npx tsc -p tsconfig.fuzz.json

## tsconfig.node.json

### `"compilerOptions" › "moduleResolution"` (line 10 at move)
Status: explains
> /* Bundler mode */

### `"compilerOptions" › "strict"` (line 17 at move)
Status: explains
> /* Linting */

## vite.config.ts

### `const backend` (lines 4–5 at move)
Status: explains
> // Where /api and /images requests go. The Playwright tests point this at
> // their own backend; normally it's the one you start on port 3000.

### `top of file` (line 8 at move)
Status: explains
> // https://vite.dev/config/

## vitest.config.ts

### `test › include` (line 10 at move)
Status: explains
> // Only the unit tests; the browser tests in e2e/ run with Playwright.

## vitest.fuzz.config.ts

### `top of file` (lines 3–8 at move)
Status: explains
> // Property/fuzz tests for promises the code and its docs make (fuzz/).
> // They are slow on purpose (each property runs for FUZZ_SECONDS, default 45),
> // so they are kept out of `npm test`:
> //
> //     npx vitest run --config vitest.fuzz.config.ts
> //     FUZZ_SECONDS=10 npx vitest run --config vitest.fuzz.config.ts   (quicker)

### `test › fileParallelism` (lines 13–14 at move)
Status: explains
> // One file at a time, so each property gets the machine to itself and
> // the number of inputs tried is comparable between runs.
