import React from 'react';

import "../../index.css";
import "../../UserLayout.css";
import "./UserProfile.css";
import ProfileSideBar from "../../components/profile_sidebar/ProfileSidebar";
import CustTopbar from "../../components/topbar/CustTopbar";

// CHANGE: Receive orderHistory as a prop.
function UserProfilePurchaseHistory({orderHistory=[]}){

    return (
        <div className="cust-layout">
            <CustTopbar/>
            <main className="profile-layout">
                <ProfileSideBar/>
                <section className="profile">
                    <h1>Purchase History</h1>

                    {orderHistory.length===0 ? (
                        <p>You have not made any orders.</p>
                    ):(
                        orderHistory.map((order)=>(
                            <div className="orderHistory-item" key={order.id}>
                                <h2>{order.date}</h2>
                                <p>Total: ${order.total.toFixed(2)}</p>
                            </div>
                        ))
                    )}

                </section>
            </main>
        </div>
    );
}

export default UserProfilePurchaseHistory;