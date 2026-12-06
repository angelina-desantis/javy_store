import React from 'react';
import ReactDOM from 'react-dom/client';
import { useState } from "react";
import {useNavigate} from "react-router-dom";
import "../../index.css";
import "../../UserLayout.css";
import "./Registration.css";

import CustTopbar from "../../components/topbar/CustTopbar";

function RegistrationBillingCard() {
    const navigate=useNavigate();
    const [cardNum, setCardNum] = useState("");
    const [cardExpiryM, setCardExpiryM] = useState("");
    const [cardExpiryY, setCardExpiryY] = useState("");
    const [cardName, setCardName] = useState("");
    const [cardCode, setCardCode] = useState("");

    function processForm() {
        
        if (cardNum === "" || !cardExpiryM || cardExpiryY === "" 
            || cardName === "" || cardCode === "") {
            alert("One or more fields are missing. Please try again.");
            return;
            }
        if (isNaN(Number(cardExpiryM))||Number(cardExpiryM)<1||Number(cardExpiryM)>12) {
            alert("Invalid expiry month.");
            return;
        }
        if (isNaN(Number(cardExpiryY))||cardExpiryY.length!==4) {
            alert("Invalid expiry year.")
            return;
        }
        if (isNaN(Number(cardNum))||cardNum.length!==16) {
            alert("Invalid card number.");
            return;
        }
        if (isNaN(Number(cardCode))||(cardCode.length!==3&&cardCode.length!==4)) {
            alert("Invalid security code.");
            return;
        }
        alert("Billing card information is valid!");
        navigate("/registration/billing");
        /*validateBillingCard({
            cardNum: Number(cardNum),
            cardExpiryM,
            cardExpiryY: Number(cardExpiryY),
            cardName: cardName.trim(),
            cardCode: Number(cardCode)
        });
        Not gonna use them with mock data*/
    }

     /* TODO: If billing card is validated, proceed to billing address information */
    return (
        <main className="checkout">
            <div className="">
                <CustTopbar/>
                    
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

                    <button type="button" onClick={processForm}>Next</button>                
                </div>
            </div>
        </main>
    )
}

export default RegistrationBillingCard;