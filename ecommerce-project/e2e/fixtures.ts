// Comments for this file are in CODE_NOTES.md under "e2e/fixtures.ts".
import { test as base, expect } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';
import { BACKEND_PORT } from '../playwright.config';

const API = `http://localhost:${BACKEND_PORT}`;

type CartItem = { productId: string; quantity: number; deliveryOptionId: string };
type Product = { id: string; name: string };
type Order = { id: string; products: { productId: string }[] };

function createBackend(request: APIRequestContext) {
    const get = async <T>(path: string) => (await request.get(API + path)).json() as Promise<T>;

    return {
        reset: () => request.post(`${API}/api/reset`),
        products: (search?: string) =>
            get<Product[]>(search ? `/api/products?search=${encodeURIComponent(search)}` : '/api/products'),
        cart: () => get<CartItem[]>('/api/cart-items'),
        orders: () => get<Order[]>('/api/orders'),
        async emptyCart() {
            for (const item of await get<CartItem[]>('/api/cart-items')) {
                await request.delete(`${API}/api/cart-items/${item.productId}`);
            }
        },
    };
}

type Fixtures = {
    backend: ReturnType<typeof createBackend>;
    allowConsoleErrors: boolean;
    pageGuard: void;
};

export const test = base.extend<Fixtures>({
    allowConsoleErrors: [false, { option: true }],

    backend: [async ({ request }, use) => {
        const backend = createBackend(request);
        await backend.reset();
        await use(backend);
    }, { auto: true }],

    pageGuard: [async ({ page, allowConsoleErrors }, use) => {
        const errors: string[] = [];
        const popups: string[] = [];
        page.on('console', (message) => {
            if (message.type() === 'error') errors.push(message.text());
        });
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('dialog', async (dialog) => {
            popups.push(`${dialog.type()}: ${dialog.message()}`);
            await dialog.dismiss();
        });

        await use();

        expect(popups, 'the app should never use alert() or confirm()').toEqual([]);
        if (!allowConsoleErrors) expect(errors, 'errors in the browser console').toEqual([]);
    }, { auto: true }],
});

export { expect };
