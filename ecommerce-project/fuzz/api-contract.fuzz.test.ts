// Comments for this file are in CODE_NOTES.md under "fuzz/api-contract.fuzz.test.ts".
import fc from 'fast-check';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { runProperty } from './run-property';
import { startTestBackend } from './test-backend';
import type { TestBackend } from './test-backend';

type Check = (value: unknown, path: string) => string[];

const isObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);
const string: Check = (v, path) => (typeof v === 'string' ? [] : [`${path}: expected a string, got ${JSON.stringify(v)}`]);
const number: Check = (v, path) => (typeof v === 'number' && Number.isFinite(v) ? [] : [`${path}: expected a number, got ${JSON.stringify(v)}`]);
const cents: Check = (v, path) => (Number.isSafeInteger(v) ? [] : [`${path}: expected whole cents, got ${JSON.stringify(v)}`]);
const arrayOf = (item: Check): Check => (v, path) =>
    Array.isArray(v) ? v.flatMap((entry, i) => item(entry, `${path}[${i}]`)) : [`${path}: expected an array`];
const shape = (fields: Record<string, Check>): Check => (v, path) =>
    isObject(v)
        ? Object.entries(fields).flatMap(([name, check]) => check(v[name], `${path}.${name}`))
        : [`${path}: expected an object, got ${JSON.stringify(v)}`];

const Product = shape({
    id: string, image: string, name: string,
    rating: shape({ stars: number, count: number }),
    priceCents: cents, keywords: arrayOf(string),
});
const CartItemWithProduct = shape({ productId: string, quantity: cents, deliveryOptionId: string, product: Product });
const DeliveryOption = shape({ id: string, deliveryDays: number, priceCents: cents, estimatedDeliveryTimeMs: number });
const PaymentSummary = shape({
    totalItems: cents, productCostCents: cents, shippingCostCents: cents,
    totalCostBeforeTaxCents: cents, taxCents: cents, totalCostCents: cents,
});
const OrderProduct = shape({ productId: string, quantity: cents, estimatedDeliveryTimeMs: number, product: Product });
const Order = shape({ id: string, orderTimeMs: number, totalCostCents: cents, products: arrayOf(OrderProduct) });

let backend: TestBackend;
let productIds: string[];

beforeAll(async () => {
    backend = await startTestBackend();
    productIds = (await backend.get<{ id: string }[]>('/api/products')).slice(0, 4).map((product) => product.id);
});
afterAll(() => backend?.stop());

async function expectShape(path: string, check: Check) {
    const problems = check(await backend.get(path), path);
    expect(problems, problems.join('\n')).toEqual([]);
}

it('every response the app reads matches src/types.ts', async () => {
    const step = fc.oneof(
        fc.record({ action: fc.constant('add' as const), product: fc.nat({ max: 3 }), quantity: fc.integer({ min: 1, max: 10 }) }),
        fc.record({ action: fc.constant('quantity' as const), product: fc.nat({ max: 3 }), quantity: fc.integer({ min: 1, max: 99 }) }),
        fc.record({ action: fc.constant('delivery' as const), product: fc.nat({ max: 3 }), option: fc.constantFrom('1', '2', '3') }),
        fc.record({ action: fc.constant('remove' as const), product: fc.nat({ max: 3 }) }),
        fc.record({ action: fc.constant('order' as const) }),
    );
    const search = fc.oneof(fc.constantFrom('', 'socks', 'apparel', 'x'), fc.string({ maxLength: 6 }));

    const result = await runProperty('backend-matches-types', fc.asyncProperty(
        fc.array(step, { maxLength: 8 }), search,
        async (steps, text) => {
            await backend.send('POST', '/api/reset');
            for (const s of steps) {
                if (s.action === 'add') await backend.send('POST', '/api/cart-items', { productId: productIds[s.product], quantity: s.quantity });
                else if (s.action === 'quantity') await backend.send('PUT', `/api/cart-items/${productIds[s.product]}`, { quantity: s.quantity });
                else if (s.action === 'delivery') await backend.send('PUT', `/api/cart-items/${productIds[s.product]}`, { deliveryOptionId: s.option });
                else if (s.action === 'remove') await backend.send('DELETE', `/api/cart-items/${productIds[s.product]}`);
                else await backend.send('POST', '/api/orders');
            }

            await expectShape('/api/cart-items?expand=product', arrayOf(CartItemWithProduct));
            await expectShape('/api/payment-summary', PaymentSummary);
            await expectShape('/api/delivery-options?expand=estimatedDeliveryTime', arrayOf(DeliveryOption));
            await expectShape(`/api/products${text ? `?search=${encodeURIComponent(text)}` : ''}`, arrayOf(Product));
            const orders = await backend.get<{ id: string }[]>('/api/orders?expand=products');
            expect(arrayOf(Order)(orders, 'orders')).toEqual([]);
            for (const order of orders) await expectShape(`/api/orders/${order.id}?expand=products`, Order);
        },
    ));
    expect(result.failed, result.error).toBe(false);
});
