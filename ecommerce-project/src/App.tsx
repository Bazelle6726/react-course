// Comments for this file are in CODE_NOTES.md under "src/App.tsx".
import { Routes, Route, useLocation } from 'react-router';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomePage } from './pages/home/HomePage';
import { CheckoutPage } from './pages/checkout/CheckoutPage';
import { OrdersPage } from './pages/orders/OrdersPage';
import { TrackingPage } from './pages/tracking/TrackingPage';
import { NotFoundPage } from './pages/not-found/NotFoundPage';
import { ProductPage } from './pages/product/ProductPage';

function App() {
    const location = useLocation();

    return (
        <ErrorBoundary key={location.pathname}>
            <Routes>
                <Route index element={<HomePage />} />
                <Route path="products/:productId" element={<ProductPage />} />
                <Route path="checkout" element={<CheckoutPage />} />
                <Route path="orders" element={<OrdersPage />} />
                <Route path="tracking/:orderId/:productId" element={<TrackingPage />} />
                <Route path="*" element={<NotFoundPage />} />
            </Routes>
        </ErrorBoundary>
    );
}

export default App;
