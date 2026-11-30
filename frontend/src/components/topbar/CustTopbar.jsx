import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuth.js";

import "./CustTopbar.css";

function CustTopbar() {

    const { logout } = useAuth();
    const navigate = useNavigate();

    /* Change page to product catalog page */
    function catalog() {
        navigate("/catalog");
    }

    /* Change page to shopping cart page */
    function shopping_cart() {
        navigate("/shopping_cart");
    }

    /* Change page to login page */
    function login() {
        navigate("/login");
    }

    /* Change page to user profile */
    /* Should only be visible if user is logged in */
    function profile() {
        navigate("/profile");
    }

    /* Log out user, then redirect to home page */
    /* Should only be visible if user is logged in */
    function logout() {
        navigate("/home");
    }
    
    /* Check if the user is logged in; change top bar depending on login state */
    return (

        {auth === "auth" ? (
            <aside className="cust-topbar">
                <h2 className="page-logo">Javy Store</h2>

                <nav className="page-nav">
                    <a href="#catalog">Catalog</a>
                    <a href="#shopping-cart">Shopping Cart</a>
                    <a href="#login">Login/Register</a>
                </nav>
            </aside>

        ) : (
            <aside className="cust-topbar">
                <h2 className="page-logo">Javy Store</h2>

                <nav className="page-nav">
                    <a href="#catalog">Catalog</a>
                    <a href="#shopping-cart">Shopping Cart</a>
                    <a href="#profile">Profile</a>
                    <a href="#home">Logout</a>
                </nav>
            </aside>
        )}


    );
}

export default CustTopbar;