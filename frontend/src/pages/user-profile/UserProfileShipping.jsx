import React from 'react';
import ReactDOM from 'react-dom/client';
import { useParams } from 'react-router-dom';
import { useState, useEffect } from "react";

import "../../index.css";
import "../../UserLayout.css";
import "./UserProfile.css";
import ProfileSideBar from "../../components/profile_sidebar/ProfileSidebar";
import CustTopbar from "../../components/topbar/CustTopbar";

function UserProfileShipping({user}) {

    /* Extract user ID from route path */
    const [searchParams] = useSearchParams();
    const userObject = Object.fromEntries(searchParams);

    /* Fetch user shipping information */
    const { user } = useQuery({
        queryKey: ['users', userObject],
        queryFn: () => fetchUser(userObject),
    });

    const [userID, setUserID]=useState(user.userID);
    const [address, setAddress] = useState(user.address);
    const [city, setCity] = useState(user.city);
    const [province, setProvince] = useState(user.province);
    const [country, setCountry] = useState(user.country);
    const [postalCode, setPostalCode] = useState(user.postalCode);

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

        validateShipping({
            address:address.trim(),
            city:city.trim(),
            province:province.trim(),
            country:country.trim(),
            postalCode
        });

        updateUserShippingInfo(userID, address, city, province, country, postalCode);
    }

    /* Query database for user, then update profile details */
    function updateUserShippingInfo(userID, address, city, province, country, postalCode) {
        try {
            const response = await fetch(`/api/users/${userID}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({address, city, province, country, postalCode})
            });
            if (!response.ok) throw new Error("Failed to update user shipping information.");

        } catch (err) {
            console.error(err);
        }
    }

    /* Retrieve user info and auto-fill fields */
    /* If shipping information is validated, send an update request  */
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