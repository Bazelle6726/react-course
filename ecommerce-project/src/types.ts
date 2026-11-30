// Comments for this file are in CODE_NOTES.md under "src/types.ts".
export type Product = {
    id: string;
    image: string;
    name: string;
    rating: {
        stars: number;
        count: number;
    };
    priceCents: number;
    keywords: string[];
};

export type CartItem = {
    productId: string;
    quantity: number;
    deliveryOptionId: string;
};

export type CartItemWithProduct = CartItem & {
    product: Product;
};

export type DeliveryOption = {
    id: string;
    deliveryDays: number;
    priceCents: number;
    estimatedDeliveryTimeMs: number;
};

export type OrderProduct = {
    productId: string;
    quantity: number;
    estimatedDeliveryTimeMs: number;
    product: Product;
};

export type Order = {
    id: string;
    orderTimeMs: number;
    totalCostCents: number;
    products: OrderProduct[];
};

export type PaymentSummary = {
    totalItems: number;
    productCostCents: number;
    shippingCostCents: number;
    totalCostBeforeTaxCents: number;
    taxCents: number;
    totalCostCents: number;
};

