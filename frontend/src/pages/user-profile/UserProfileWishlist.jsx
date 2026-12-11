import React from 'react';
import ReactDOM from 'react-dom/client';
import { useState } from "react";

import "../../index.css";
import "../../UserLayout.css";
import "./UserProfile.css";
import ProfileSideBar from "../../components/profile_sidebar/ProfileSidebar";
import CustTopbar from "../../components/topbar/CustTopbar";

function UserProfileWishlist({wishlist, setWishlist}) {

    function removeGame(id){
        const updated = wishlist.filter((game)=>game.id!==id);
        setWishlist(updated);
    }

    return (
        <div className="cust-layout">
            <CustTopbar />            
            <main className="profile-layout"> 
                <ProfileSideBar/>
                <section className="profile">
                    <h1>Your Wishlist</h1>
                    {wishlist.length === 0 ? (
                        <p>Your wishlist is empty.</p>
                    ):(
                        <>
                        {wishlist.map((game)=>(
                            <div className="wishlist-item" key={game.id}>
                                <h2>{game.name}</h2>
                                <p>Genre: {game.genre}</p>
                                <p>Price: ${game.price.toFixed(2)}</p>
                                <button onClick={()=>removeGame(game.id)}>Remove</button>

                            </div>
                        ))}
                        </>
                    )}
                </section>
        </main>
    </div>
    )
}

export default UserProfileWishlist;