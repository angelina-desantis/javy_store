import React from 'react';
import ReactDOM from 'react-dom/client';
import { useState } from "react";

import "../../index.css";
import "../../UserLayout.css";
import "./UserProfile.css";
import ProfileSideBar from "../../components/profile_sidebar/ProfileSidebar";
import CustTopbar from "../../components/topbar/CustTopbar";

function UserProfileReviews(review_list) {

    /* Display listings of product reviews */
    return (
        <div className="cust-layout">
            <CustTopbar />            
            <main className="profile-layout">
                <ProfileSideBar/>
                <section className="profile">
                    <h1>Reviews</h1>
                        {review_list.length === 0 ? (
                        <p>You have no reviews.</p>
                    ):(
                        <>
                        {review_list.map(review)=>(
                            <div className="review-item" key={review.id}>
                                <h2>{review.game.name}</h2>
                                {review.title != "" && <p>Title: ${review.title}</p>}   
                                <p>Rating: ${review.rating}</p>                             
                                {review.desc != "" && <p>Description: ${review.desc}</p>}
                                <p>Review Date: ${review.date}</p>
                            </div>
                        )}
                        </>
                    )}
                </section>
        </main>
    </div>
    )
}

export default UserProfileReviews;