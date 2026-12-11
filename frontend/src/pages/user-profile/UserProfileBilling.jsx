import React from 'react';
import ReactDOM from 'react-dom/client';
import { useState } from "react";

import "../../index.css";
import "../../UserLayout.css";
import "./UserProfile.css";
import ProfileSideBar from "../../components/profile_sidebar/ProfileSidebar";
import CustTopbar from "../../components/topbar/CustTopbar";

function UserProfileBilling() {

    const [cardNum, setCardNum] = useState("");
    const [cardExpiryM, setCardExpiryM] = useState("");
    const [cardExpiryY, setCardExpiryY] = useState("");
    const [cardName, setCardName] = useState("");
    const [cardCode, setCardCode] = useState("");

function processForm(){
    if(cardNum==="" || cardExpiryM==="" || cardExpiryY==="" ||
        cardName==="" || cardCode===""){
        alert("One or more fields are missing. Please try again.");
        return;
    }

    // CHANGE: Use JavaScript test() instead of Java matches().
    if(!/^[0-9]+$/.test(cardNum)){
        alert("The card number is in the incorrect format.");
        return;
    }

    // CHANGE: Check that the month is between 1 and 12.
    if(!/^[0-9]+$/.test(cardExpiryM) ||
        Number(cardExpiryM)<1 || Number(cardExpiryM)>12){
        alert("The month entered is invalid.");
        return;
    }

    // CHANGE: Check that the year has four digits.
    if(!/^[0-9]{4}$/.test(cardExpiryY)){
        alert("The year is in the incorrect format.");
        return;
    }

    // CHANGE: Check that the security code contains only digits.
    if(!/^[0-9]{3,4}$/.test(cardCode)){
        alert("The security code is in the incorrect format.");
        return;
    }

    // CHANGE: Mock success message without saving payment information.
    alert("Card information updated! (Mock Test)");
}
        /*
        validateBillingCard({
            cardNum: Number(cardNum),
            cardExpiryM: Number(cardExpiryM),
            cardExpiryY: Number(cardExpiryY),
            cardName: cardName.trim(),
            cardCode: Number(cardCode)
        });*/

     /* If billing card is validated, send an update request */
    return (
        <div className="cust-layout">
            <CustTopbar />
            <main className="profile-layout">
                <ProfileSideBar />
                <section className="profile">
                    <div className="form">
                        <h1>Billing Card Information</h1>

                        <label>Card Number</label>
                        <input type="text" value={cardNum} onChange={(e)=>setCardNum(e.target.value)}/>
                        
                        <label>Expiry Month (MM)</label>
                        <input type="text" value={cardExpiryM} onChange={(e)=>setCardExpiryM(e.target.value)}/>

                        <label>Expiry Year (YYYY)</label>
                        <input type="text" value={cardExpiryY} onChange={(e)=>setCardExpiryY(e.target.value)}/>

                        <label>Name on Card</label>
                        <input type="text" value={cardName} onChange={(e)=>setCardName(e.target.value)}/>

                        <label>Security Code</label>
                        <input type="text" value={cardCode} onChange={(e)=>setCardCode(e.target.value)}/>

                        <button type="button" onClick={processForm}>Update</button>
                    </div>
                </section>
            </main>
        </div>
    )
}

export default UserProfileBilling;