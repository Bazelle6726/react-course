// Comments for this file are in CODE_NOTES.md under "src/pages/checkout/PaymentSummary.tsx".
import { useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { ordersQuery, placeOrder as sendOrder, refreshCart } from '../../api';
import { formatMoney } from '../../utils/money';
import { useSingleMutation } from '../../utils/useSingleMutation';
import type { PaymentSummary as PaymentSummaryType } from '../../types';

export function PaymentSummary({ paymentSummary }: { paymentSummary: PaymentSummaryType | null }) {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const placeOrder = useSingleMutation({
        mutationFn: () => sendOrder(),
        onSuccess: () => {
            queryClient.removeQueries({ queryKey: ordersQuery.queryKey });
            navigate('/orders');
            return refreshCart(queryClient);
        },
    });
    const isBusy = placeOrder.isPending;
    const error = placeOrder.isError ? 'Sorry, we could not place your order. Please try again.' : '';
    const createOrder = () => placeOrder.mutate();

    return (
        <div className="payment-summary">
            <div className="payment-summary-title">
                Payment Summary
            </div>

            {paymentSummary && (
                <>
                    <div className="payment-summary-row">
                        <div>Items ({paymentSummary.totalItems}):</div>
                        <div className="payment-summary-money">
                            {formatMoney(paymentSummary.productCostCents)}
                        </div>
                    </div>

                    <div className="payment-summary-row">
                        <div>Shipping &amp; handling:</div>
                        <div className="payment-summary-money">
                            {formatMoney(paymentSummary.shippingCostCents)}
                        </div>
                    </div>

                    <div className="payment-summary-row subtotal-row">
                        <div>Total before tax:</div>
                        <div className="payment-summary-money">
                            {formatMoney(paymentSummary.totalCostBeforeTaxCents)}
                        </div>
                    </div>

                    <div className="payment-summary-row">
                        <div>Estimated tax (10%):</div>
                        <div className="payment-summary-money">
                            {formatMoney(paymentSummary.taxCents)}
                        </div>
                    </div>

                    <div className="payment-summary-row total-row">
                        <div>Order total:</div>
                        <div className="payment-summary-money">
                            {formatMoney(paymentSummary.totalCostCents)}
                        </div>
                    </div>

                    <button className="place-order-button button-primary"
                        onClick={createOrder}
                        disabled={isBusy || paymentSummary.totalItems === 0}>
                        {isBusy ? 'Placing your order…' : 'Place your order'}
                    </button>
                    {error && <div className="action-error" role="alert">{error}</div>}
                </>
            )}
        </div>
    );
}
