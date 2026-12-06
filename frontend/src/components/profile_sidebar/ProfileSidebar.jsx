import { useState } from "react";
import { useNavigate } from "react-router-dom";

import "./ProfileSidebar.css";

function ProfileSideBar(){
    
    const navigate = useNavigate();

    /* Change page to profile landing page */
    function profile_home() {
        navigate("/profile_home");
    }

    /* Change page to profile landing page */
    function profile_billing() {
        navigate("/profile_billing");
    }

    /* Change page to profile landing page */
    function profile_shipping() {
        navigate("/profile_shipping");
    }

    /* Change page to profile landing page */
    function profile_purchase_history() {
        navigate("/profile_purchase_history");
    }

    /* Change page to profile landing page */
    function profile_wishlist() {
        navigate("/profile_wishlist");
    }    
    
    /* Change page to profile landing page */
    function profile_reviews() {
        navigate("/profile_reviews");
    }

    // TODO: Implement page redirection for sidebar
    return (
        <aside className="profile-sidebar">
            <nav className = "profile-nav">
                {/* Connect sidebar links to existing navigation functions. */}
                <a onClick={profile_home}>User Information</a>
                <a onClick={profile_billing}>Billing</a>
                <a onClick={profile_shipping}>Shipping Information</a>
                <a onClick={profile_purchase_history}>Purchase History</a>
                <a onClick={profile_wishlist}>Wishlist</a>
                <a onClick={profile_reviews}>Reviews</a>
                </nav>
        </aside>

    )
    
}export default ProfileSideBar;