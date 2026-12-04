import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuth.js";

import "./CustTopbar.css";

function CustTopbar() {
    //page does not have AuthProvider yet. if keeping useAuth it will throw error.
    //const { logout } = useAuth();
    const navigate = useNavigate();
    //added a deafalt state for auth or its gonna be error.
    const [auth,setAuth]=useState("guest");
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
    //changes from logout() to handleLogout() 
    // because already declared logout() function from useAuth() hook

    function handleLogout(){
        navigate("/home");
    }
    
    /* Check if the user is logged in; change top bar depending on login state */
    return (
        <aside className="cust-topbar">
            <h2 className="page-logo">Javy Store</h2>
            <nav className="page-nav">

                {/* I changed to use onClick to call the navigation functions*/}
                
                <a onClick={catalog}>Catalog</a>
                <a onClick={shopping_cart}>Shopping Cart</a>

                {/* also changed the login condition.
                    Logged-in users see Profile and Logout.
                    guests see login and register, you wrote it opposite*/}
                {auth==="auth" ? (
                    <>
                        <a onClick={profile}>Profile</a>
                        <a onClick={handleLogout}>Logout</a>
                    </>
                ):(
                    <a onClick={login}>Login/Register</a>
                )}

            </nav>
        </aside>
    );
}

export default CustTopbar;