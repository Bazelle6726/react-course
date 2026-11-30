// Comments for this file are in CODE_NOTES.md under "src/api.ts".
import axios from 'axios';
import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import type { QueryClient } from '@tanstack/react-query';
import type { CartItemWithProduct, DeliveryOption, Order, PaymentSummary, Product } from './types';

export const cartQuery = queryOptions({
    queryKey: ['cart'],
    queryFn: async () => (await axios.get<CartItemWithProduct[]>('/api/cart-items?expand=product')).data,
});

export const paymentSummaryQuery = queryOptions({
    queryKey: [...cartQuery.queryKey, 'payment-summary'],
    queryFn: async () => (await axios.get<PaymentSummary>('/api/payment-summary')).data,
});

export const deliveryOptionsQuery = queryOptions({
    queryKey: ['delivery-options'],
    queryFn: async () => (await axios.get<DeliveryOption[]>('/api/delivery-options?expand=estimatedDeliveryTime')).data,
});

export const productsQuery = (search: string) => queryOptions({
    queryKey: ['products', search],
    queryFn: async () => {
        const response = search
            ? await axios.get<Product[]>('/api/products', { params: { search } })
            : await axios.get<Product[]>('/api/products');
        return response.data;
    },
    placeholderData: keepPreviousData,
});

export const ordersQuery = queryOptions({
    queryKey: ['orders'],
    queryFn: async () => (await axios.get<Order[]>('/api/orders?expand=products')).data,
});

export const orderQuery = (orderId: string) => queryOptions({
    queryKey: ['orders', orderId],
    queryFn: async () => (await axios.get<Order>(`/api/orders/${orderId}?expand=products`)).data,
});

type Cart = CartItemWithProduct[];

export function cartChange<TVariables>(
    queryClient: QueryClient,
    request: (variables: TVariables) => Promise<unknown>,
    change: (cart: Cart, variables: TVariables) => Cart,
) {
    return {
        mutationFn: request,
        onMutate: async (variables: TVariables) => {
            await queryClient.cancelQueries({ queryKey: cartQuery.queryKey, exact: true });
            const previous = queryClient.getQueryData(cartQuery.queryKey);
            queryClient.setQueryData(cartQuery.queryKey, (cart) => cart && change(cart, variables));
            return () => queryClient.setQueryData(cartQuery.queryKey, previous);
        },
        onError: (_error: Error, _variables: TVariables, undo?: () => void) => undo?.(),
        onSettled: () => refreshCart(queryClient),
    };
}

export async function refreshCart(queryClient: QueryClient) {
    await queryClient.cancelQueries({ queryKey: cartQuery.queryKey });
    return queryClient.invalidateQueries({ queryKey: cartQuery.queryKey });
}

export const addToCart = (productId: string, quantity: number) =>
    axios.post('/api/cart-items', { productId, quantity });

export const updateCartItem = (productId: string, changes: { quantity?: number; deliveryOptionId?: string }) =>
    axios.put(`/api/cart-items/${productId}`, changes);

export const removeFromCart = (productId: string) =>
    axios.delete(`/api/cart-items/${productId}`);

export const placeOrder = () => axios.post('/api/orders');
