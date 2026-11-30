// Comments for this file are in CODE_NOTES.md under "src/components/Header.tsx".
import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { NavLink, useLocation, useNavigate, useSearchParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useTimeout } from '../adapters/useTimeout';
import { cartQuery } from '../api';
import CartIcon from '../assets/images/icons/cart-icon.png';
import SearchIcon from '../assets/images/icons/search-icon.png';
import LogoWhite from '../assets/images/icons/logo-white.png';
import MobileLogoWhite from '../assets/images/icons/mobile-logo-white.png';
import './Header.css';

export const SEARCH_DELAY_MS = 300;

export function Header() {
    const navigate = useNavigate();
    const onHomePage = useLocation().pathname === '/';
    const [searchParams, setSearchParams] = useSearchParams();
    const currentSearch = searchParams.get('search') ?? '';
    const { data: cart = [] } = useQuery(cartQuery);

    const totalQuantity = cart.reduce((sum, cartItem) => sum + cartItem.quantity, 0);

    const [text, setText] = useState(currentSearch);
    const [searchShown, setSearchShown] = useState(currentSearch);
    if (currentSearch !== searchShown) {
        setSearchShown(currentSearch);
        if (currentSearch !== text.trim()) setText(currentSearch);
    }

    const searchTimer = useTimeout();

    const searchFor = (value: string, replace: boolean) => {
        const term = value.trim();
        if (!onHomePage) {
            navigate(term ? `/?search=${encodeURIComponent(term)}` : '/');
        } else if (term !== currentSearch) {
            setSearchParams((current) => {
                const next = new URLSearchParams(current);
                if (term) next.set('search', term);
                else next.delete('search');
                return next;
            }, { replace });
        }
    };

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        setText(value);
        if (!onHomePage) return;
        searchTimer.start(() => searchFor(value, true), SEARCH_DELAY_MS);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        searchTimer.cancel();
        searchFor(text, false);
    };

    return (
        <div className="header">
            <div className="left-section">
                <NavLink to="/" className="header-link">
                    <img className="logo"
                        src={LogoWhite} />
                    <img className="mobile-logo"
                        src={MobileLogoWhite} />
                </NavLink>
            </div>

            <form className="middle-section" role="search" onSubmit={handleSubmit}>
                <input className="search-bar" type="search" name="search"
                    placeholder="Search" aria-label="Search products"
                    value={text} onChange={handleChange} />

                <button className="search-button" type="submit" aria-label="Search">
                    <img className="search-icon" src={SearchIcon} alt="" />
                </button>
            </form>

            <div className="right-section">
                <NavLink className="orders-link header-link" to="/orders">
                    <span className="orders-text">Orders</span>
                </NavLink>

                <NavLink className="cart-link header-link" to="/checkout">
                    <img className="cart-icon" src={CartIcon} />
                    <div className="cart-quantity">{totalQuantity}</div>
                    <div className="cart-text">Cart</div>
                </NavLink>
            </div>
        </div>
    );
}