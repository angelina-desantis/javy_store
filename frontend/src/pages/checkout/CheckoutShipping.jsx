import React from 'react';
import ReactDOM from 'react-dom/client';
import { useState } from "react";
import {useNavigate,useLocation} from "react-router-dom";
import "../../index.css";
import "../../UserLayout.css";
import "./Checkout.css";
import {useAuth} from "../../hooks/auth/useAuth.js";
import {checkout} from "../../api/orders/orderService.js";
import CustTopbar from "../../components/topbar/CustTopbar";
import {useDialog} from "../../hooks/useDialog.js";
import {normalizePostalCode} from "../../utils/postalCode.js";

function CheckoutShipping({setCart}) {
    const {showMessage}=useDialog();

    const [address, setAddress] = useState("");
    const [city, setCity] = useState("");
    const [province, setProvince] = useState("");
    const [country, setCountry] = useState("");
    const [postalCode, setPostalCode] = useState("");
    const navigate=useNavigate();
    const location=useLocation();
    const {token}=useAuth();
    const cardRequest=location.state?.cardRequest;

    async function processForm(){
        if(address==="" || city==="" || province===""|| country==="" || postalCode===""){
            showMessage("Missing information","One or more fields are missing. Please try again.");
            return;
        }

        // Canadian postal code in the form A1A 1A1.
        const code=normalizePostalCode(postalCode);
        if(!code){
            showMessage("Check your postal code","The postal code is in the incorrect format. (E.g. A1A 1A1)");
            return;
        }

        if(!cardRequest||!token){
            showMessage("Please log in","Please complete billing and login first.");
            navigate("/checkout/billing");
            return;
        }
        

    //checkout information for backend
    const shippingAddress={
        street:address,
        city:city,
        province:province,
        country:country,
        postalCode:code,
        isDefault:false
    };
    const checkoutData={
        cardRequest:cardRequest,
        shippingAddressRequest:shippingAddress,
        billingAddressRequest:shippingAddress
    };

    //Submit the order to backend
    try{
        const res=await checkout(checkoutData,token);
        if(res.data.success){
            setCart([]);
            navigate("/checkout/confirmation",{
            state:{order:res.data.data}
            });
        }
    }catch(err){
        console.log(err);
        showMessage("Couldn't place your order","Failed to submit order.");
    }
}

    /* If shipping information is validated, proceed to checkout */
    return (
        <main className="checkout">
            <div className="">
                <CustTopbar />
                <div className="form figma-form">
                     <h1>Checkout - Shipping Address</h1>
                    <label>Street Address</label>
                    <input type="text" value={address} onChange={(e)=>setAddress(e.target.value)}/>
                    
                    <label>City</label>
                    <input type="text" value={city} onChange={(e)=>setCity(e.target.value)}/>

                    <label>Province</label>
                    <input type="text" value={province} onChange={(e)=>setProvince(e.target.value)}/>

                    <label>Country</label>
                    <input type="text" value={country} onChange={(e)=>setCountry(e.target.value)}/>
                    
                    <label>Postal Code</label>
                    <input type="text" value={postalCode} onChange={(e)=>setPostalCode(e.target.value)}/>

                    <button type="button" onClick={processForm}>Submit Order</button>                
                </div>
            </div>
        </main>
    )
}

export default CheckoutShipping;