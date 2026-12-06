import React from 'react';
import ReactDOM from 'react-dom/client';
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import "../../index.css";
import "../../UserLayout.css";
import "./UserProfile.css";
import ProfileSideBar from "../../components/profile_sidebar/ProfileSidebar";
import CustTopbar from "../../components/topbar/CustTopbar";

function UserProfileHome() {

    const [firstName,setFirstName]=useState("John");
    const [lastName,setLastName]=useState("Smith");
    const [username,setUsername]=useState("john123");
    const [email,setEmail]=useState("john@example.com");
    const navigate = useNavigate();

    function processForm() {
        if (firstName === "" || lastName === "" || username === "" 
            || email === "") {
            alert("One or more fields are missing. Please try again.");
            return;
            }
        if (!email.includes("@") || !email.includes(".")) {
            alert("Email address is in the incorrect format.");
            return;
        }
        alert("Profile updated successfully! (Mock Test)");
        /* validateUserInformation({
        validateUserInformation({
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            username: username.trim(),
            email: email.trim()
        });Not using for now*/ 
    }

    /* TODO: Retrieve user info and auto-fill fields */
    /* TODO: If user info is validated, send an update request */
    return (
        <div className="cust-layout">
            <CustTopbar />            
            <main className="profile-layout">
                <ProfileSideBar/>
                <section className="profile">
                <div className="form">
                    <h1>My Profile</h1>

                    <label>First Name</label>
                    <input type="text" value={firstName} onChange={(e)=>setFirstName(e.target.value)}/>
                        
                    <label>Last Name</label>
                    <input type="text" value={lastName} onChange={(e)=>setLastName(e.target.value)}/>

                    <label>Username</label>
                    <input type="text" value={username} onChange={(e)=>setUsername(e.target.value)}/>

                    <label>Email Address</label>
                    <input type="text" value={email} onChange={(e)=>setEmail(e.target.value)}/>

                    <button type="button" onClick={processForm}>Update</button>                

                    </div>
                </section>
        </main>
    </div>
    )
}

export default UserProfileHome;