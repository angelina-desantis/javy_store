import React from "react";
import {useWishlist} from "../../hooks/wishlist/useWishlist.js";

import "../../index.css";
import "../../UserLayout.css";
import "./UserProfile.css";
import ProfileSideBar from "../../components/profile_sidebar/ProfileSidebar";
import CustTopbar from "../../components/topbar/CustTopbar";
import {useDialog} from "../../hooks/useDialog.js";

function UserProfileWishlist(){
    const {showMessage}=useDialog();
    const {wishlist,loading,error,removeEntry}=useWishlist();
    async function removeGame(id){
        const result=await removeEntry(id);
        if(!result){
            showMessage("Couldn't remove game","Failed to remove game.");
        }
    }

    return (
        <div className="cust-layout">
            <CustTopbar/>
            <main className="profile-layout">
                <ProfileSideBar/>
                <section className="profile">
                    <h1>Your Wishlist</h1>
                    {/* Show loading and error messages. */}
                    {loading ? (
                        <p>Loading wishlist...</p>
                    ):error ? (
                        <p>{error}</p>
                    ):wishlist.length===0 ? (
                        <p>Your wishlist is empty.</p>
                    ):(
                        wishlist.map((item)=>(
                            <div className="wishlist-item" key={item.wishlistItemId}>
                                <h2>{item.catalogItem.gameName}</h2>
                                <p>Price: ${Number(item.catalogItem.price).toFixed(2)}</p>
                                <button onClick={()=>removeGame(item.wishlistItemId)}>
                                    Remove
                                </button>
                            </div>
                        ))
                    )}
                </section>
            </main>
        </div>
    );
}

export default UserProfileWishlist;