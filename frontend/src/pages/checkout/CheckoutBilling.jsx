import React from 'react';
import ReactDOM from 'react-dom/client';
import { useState } from "react";
import {useNavigate} from "react-router-dom";
import "../../index.css";
import "../../UserLayout.css";
import "./Checkout.css";
import "../registration/Registration.css";
import CustTopbar from "../../components/topbar/CustTopbar";

function CheckoutBilling() {

    const [cardNum, setCardNum] = useState("");
    const [cardExpiryM, setCardExpiryM] = useState("");
    const [cardExpiryY, setCardExpiryY] = useState("");
    const [cardName, setCardName] = useState("");
    const [cardCode, setCardCode] = useState("");
    const navigate=useNavigate();
    function processForm() {
        if (cardNum === "" || !cardExpiryM || cardExpiryY === "" 
            || cardName === "" || cardCode === "") {
            alert("One or more fields are missing. Please try again.");
            return;
            }
        if (isNaN(Number(cardNum)) || cardNum.length!==16) {
            alert("The card number is in the incorrect format.");
            return;
        }
        if (isNaN(Number(cardExpiryM))||Number(cardExpiryM)<1||Number(cardExpiryM)>12){
            alert("The month entered is invalid.")
            return;
        }
        if (isNaN(Number(cardExpiryY)) || cardExpiryY.length!==4) {
            alert("The year is in the incorrect format.");
            return;
        }
        if (isNaN(Number(cardCode))||(cardCode.length!==3 && cardCode.length!==4)){
            alert("The security code is in the incorrect format.");
            return;
        }
        alert("Billing information is valid! (Mock Test)");
        navigate("/checkout/shipping");
        /*
        validateBillingCard({
            cardNum: Number(cardNum),
            cardExpiryM: Number(cardExpiryM),
            cardExpiryY: Number(cardExpiryY),
            cardName: cardName.trim(),
            cardCode: Number(cardCode)
        });Not using for now*/
    }

     /* If billing card is validated, proceed to shipping information */
    return (
        <main className="checkout">
            <div className="">
                <CustTopbar />
                    <div className="form figma-form">
                        <h1>Checkout - Billing Information</h1>

                    <div className="form-field">
                        <label>Card Number</label>
                        <input type="text" value={cardNum} onChange={(e)=>setCardNum(e.target.value)}/></div>

                    <div className="form-field">
                        <label>Expiry Date (MM/YYYY)</label>

                        <div className="expiry-fields">
                            <input type="text" placeholder="MM" value={cardExpiryM} onChange={(e)=>setCardExpiryM(e.target.value)}/>
                            <input type="text" placeholder="YYYY" value={cardExpiryY} onChange={(e)=>setCardExpiryY(e.target.value)}/>
                        </div>
                    </div>

                    <div className="form-field">
                        <label>Name on Card</label>
                        <input type="text" value={cardName} onChange={(e)=>setCardName(e.target.value)}/>
                    </div>

                    <div className="form-field">
                        <label>Security Code</label>
                        <input type="text" value={cardCode} onChange={(e)=>setCardCode(e.target.value)}/>
                    </div>
                    <button type="button" onClick={processForm}>Next</button>
                </div>
            </div>
        </main>
    )
}

export default CheckoutBilling;