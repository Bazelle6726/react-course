# Code notes

Comments moved out of the code, word for word, with where they belonged and
why they moved. The symbol is the anchor to look for; line numbers drift.

## routes/cartItems.js

### `const MAX_QUANTITY` (lines 8–10 at move)
Status: explains
> // The most of one product the cart can hold. The checkout's quantity box
> // (ecommerce-project CartItemDetails.tsx) only saves 1 to 99, so a bigger
> // amount couldn't be saved back unchanged.
