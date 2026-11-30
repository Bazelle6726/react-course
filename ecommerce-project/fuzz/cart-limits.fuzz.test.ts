// Comments for this file are in CODE_NOTES.md under "fuzz/cart-limits.fuzz.test.ts".
import fc from 'fast-check';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { runProperty } from './run-property';
import { startTestBackend } from './test-backend';
import type { TestBackend } from './test-backend';

const CHECKOUT_MAX_QUANTITY = 99;

type CartItem = { productId: string; quantity: number; deliveryOptionId: string };
type Summary = {
    totalItems: number; productCostCents: number; shippingCostCents: number;
    totalCostBeforeTaxCents: number; taxCents: number; totalCostCents: number;
};

let backend: TestBackend;
let products: { id: string; priceCents: number }[];
let shippingCents: Record<string, number>;

beforeAll(async () => {
    backend = await startTestBackend();
    products = (await backend.get<{ id: string; priceCents: number }[]>('/api/products')).slice(0, 2);
    const options = await backend.get<{ id: string; priceCents: number }[]>('/api/delivery-options');
    shippingCents = Object.fromEntries(options.map((option) => [option.id, option.priceCents]));
});
afterAll(() => backend?.stop());

async function emptyCart() {
    for (const item of await backend.get<CartItem[]>('/api/cart-items')) {
        await backend.send('DELETE', `/api/cart-items/${item.productId}`);
    }
}

it('every quantity the app can put in the cart is one the checkout can save', async () => {
    const step = fc.oneof(
        fc.record({ action: fc.constant('add' as const), product: fc.nat({ max: 1 }), quantity: fc.integer({ min: 1, max: 10 }) }),
        fc.record({ action: fc.constant('update' as const), product: fc.nat({ max: 1 }), quantity: fc.integer({ min: 1, max: CHECKOUT_MAX_QUANTITY }) }),
    );
    const result = await runProperty('cart-quantity-editable', fc.asyncProperty(
        fc.array(step, { minLength: 1, maxLength: 12 }),
        async (steps) => {
            await emptyCart();
            for (const { action, product, quantity } of steps) {
                const productId = products[product].id;
                if (action === 'add') await backend.send('POST', '/api/cart-items', { productId, quantity });
                else await backend.send('PUT', `/api/cart-items/${productId}`, { quantity });
            }
            for (const item of await backend.get<CartItem[]>('/api/cart-items')) {
                expect(item.quantity, `the cart holds ${item.quantity}, but Update only saves 1 to ${CHECKOUT_MAX_QUANTITY}`)
                    .toBeLessThanOrEqual(CHECKOUT_MAX_QUANTITY);
            }
        },
    ));
    expect(result.failed, result.error).toBe(false);
});

it('the payment summary adds up exactly for any quantity the backend accepts', async () => {
    const quantity = fc.oneof(
        fc.integer({ min: 1, max: 1000 }),
        fc.integer({ min: 1, max: Number.MAX_SAFE_INTEGER }),
    );
    const result = await runProperty('cart-totals-exact', fc.asyncProperty(
        fc.nat({ max: 1 }), quantity,
        async (product, q) => {
            await emptyCart();
            const { id: productId, priceCents } = products[product];
            await backend.send('POST', '/api/cart-items', { productId, quantity: 1 });
            const response = await backend.send('PUT', `/api/cart-items/${productId}`, { quantity: q });
            if (response.status >= 300) return;

            const [item] = await backend.get<CartItem[]>('/api/cart-items');
            const summary = await backend.get<Summary>('/api/payment-summary');
            for (const [field, value] of Object.entries(summary)) {
                expect(Number.isSafeInteger(value), `${field} is ${value}, not an exact whole number of cents`).toBe(true);
            }
            const items = BigInt(q) * BigInt(priceCents);
            const shipping = BigInt(shippingCents[item.deliveryOptionId]);
            expect(item.quantity, 'the quantity saved').toBe(q);
            expect(BigInt(summary.productCostCents), 'Items').toBe(items);
            expect(BigInt(summary.totalCostBeforeTaxCents), 'Total before tax').toBe(items + shipping);
            expect(summary.totalCostCents, 'Order total').toBe(summary.totalCostBeforeTaxCents + summary.taxCents);
        },
    ));
    expect(result.failed, result.error).toBe(false);
});
