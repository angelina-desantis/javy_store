import React from 'react';
import ReactDOM from 'react-dom/client';
import { useState } from "react";

import "../../index.css";
import "../../UserLayout.css";
import "./UserProfile.css";
import ProfileSideBar from "../../components/profile_sidebar/ProfileSidebar";
import CustTopbar from "../../components/topbar/CustTopbar";

function UserProfileShipping() {

    const [address, setAddress] = useState("");
    const [city, setCity] = useState("");
    const [province, setProvince] = useState("");
    const [country, setCountry] = useState("");
    const [postalCode, setPostalCode] = useState("");

    function processForm() {
        if (address === "" || city === "" || province === ""
            || country === "" || postalCode === "") {
            alert("One or more fields are missing. Please try again.");
            return;
        }

        if (!/^[A-Z][0-9][A-Z] [0-9][A-Z][0-9]$/.test(postalCode.toUpperCase())) {
            alert("The postal code is in the incorrect format. (E.g. A1A 1A1)");
            return;
        }

        alert("Shipping information updated! (Mock Test)");
        /*
        validateShipping({
            address:address.trim(),
            city:city.trim()
            province:province.trim(),
            country:country.trim(),
            postalCode
        });*/
    }

    /* TODO: If shipping information is validated, send an update request  */
    return (
        <div className="cust-layout">
            <CustTopbar />
            <main className="profile-layout">
                <ProfileSideBar />
                <section className="profile">
                    <div className="form">
                        <h1>Shipping Information</h1>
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

                        <button type="button" onClick={processForm}>Update</button>                
                    </div>
                </section>
            </main>
        </div>
    )
}

export default UserProfileShipping;