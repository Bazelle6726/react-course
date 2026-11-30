// Comments for this file are in CODE_NOTES.md under "src/components/AddToCart.tsx".
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useTimeout } from '../adapters/useTimeout';
import { addToCart as sendAddToCart, cartChange } from '../api';
import { useSingleMutation } from '../utils/useSingleMutation';
import type { Product } from '../types';

const ADDED_MESSAGE_MS = 2000;
const QUANTITIES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function AddToCart({ product }: { product: Product }) {
    const queryClient = useQueryClient();
    const [quantity, setQuantity] = useState(1);
    const [showAdded, setShowAdded] = useState(false);
    const hideTimer = useTimeout();

    const addToCart = useSingleMutation(cartChange(
        queryClient,
        (amount: number) => sendAddToCart(product.id, amount),
        (cart, amount) => {
            const inCart = cart.some((item) => item.productId === product.id);
            return inCart
                ? cart.map((item) => item.productId === product.id ? { ...item, quantity: item.quantity + amount } : item)
                : [...cart, { productId: product.id, quantity: amount, deliveryOptionId: '1', product }];
        },
    ));

    const handleAddToCart = () => addToCart.mutate(quantity, () => {
        setShowAdded(true);
        hideTimer.start(() => setShowAdded(false), ADDED_MESSAGE_MS);
    });

    return (
        <>
            <div className="product-quantity-container">
                <select value={quantity} onChange={(event) => setQuantity(Number(event.target.value))}>
                    {QUANTITIES.map((value) => (
                        <option key={value} value={value}>{value}</option>
                    ))}
                </select>
            </div>

            <div className="product-spacer"></div>

            <div className={`added-to-cart${showAdded ? ' is-visible' : ''}`}
                data-testid="added-to-cart" aria-hidden={!showAdded}>
                <img src="images/icons/checkmark.png" alt="" />
                Added
            </div>

            <button className="add-to-cart-button button-primary"
                data-testid="add-to-cart-button"
                onClick={handleAddToCart} disabled={addToCart.isPending}>
                {addToCart.isPending ? 'Adding…' : 'Add to Cart'}
            </button>
            {addToCart.isError && (
                <div className="action-error" role="alert">Sorry, we could not add this to your cart.</div>
            )}
        </>
    );
}
