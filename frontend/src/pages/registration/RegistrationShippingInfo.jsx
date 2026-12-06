import React from 'react';
import ReactDOM from 'react-dom/client';
import { useState } from "react";
import {useNavigate} from "react-router-dom";
import "../../index.css";
import "../../UserLayout.css";
import "./Registration.css";
import "../registration/Registration.css";
import CustTopbar from "../../components/topbar/CustTopbar";

function RegistrationShippingInfo() {
    const [address, setAddress] = useState("");
    const [city, setCity] = useState("");
    const [province, setProvince] = useState("");
    const [country, setCountry] = useState("");
    const [postalCode, setPostalCode] = useState("");
    const navigate=useNavigate();
    function processForm() {
       
        if (address === "" || city === "" || province === ""
            || country === "" || postalCode === "") {
            alert("One or more fields are missing. Please try again.");
            return;
        }

        if (postalCode.length!==7 || postalCode[3]!==" ") {
            alert("The postal code is in the incorrect format. (E.g. A1A 1A1)");
            return;
        }
        alert("Registration completed! (Mock Test)");
        /*
        validateShipping({
            address:address.trim(),
            city:city.trim()
            province:province.trim(),
            country:country.trim(),
            postalCode
        });Same as before no use with mock data*/
        navigate("/home");
    }

    /* TODO: If shipping information is validated:
        - If origin is from login page, proceed to homepage
        - If origin is from shopping cart, proceed to checkout 
    */
    return (
        <main className="checkout">
            <div className="">
                <CustTopbar/>
                <div className="form">
                    <h1>Shipping Address</h1>
                    <label>Street Address</label>
                    <input type="text" value={address} onChange={(e)=>setAddress(e.target.value)}/>
                    
                    <label>City</label>
                    <input type="password" value={city} onChange={(e)=>setCity(e.target.value)}/>

                    <label>Province</label>
                    <input type="text" value={province} onChange={(e)=>setProvince(e.target.value)}/>

                    <label>Country</label>
                    <input type="text" value={country} onChange={(e)=>setCountry(e.target.value)}/>
                    
                    <label>Postal Code</label>
                    <input type="text" value={postalCode} onChange={(e)=>setPostalCode(e.target.value)}/>

                    <button type="button" onClick={processForm}>Register</button>                
                </div>
            </div>
        </main>
    )
}

export default RegistrationShippingInfo;