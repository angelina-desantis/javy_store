import React from 'react';
import ReactDOM from 'react-dom/client';
import { useParams } from 'react-router-dom';
import { useState, useEffect } from "react";

import "../../index.css";
import "../../UserLayout.css";
import "./UserProfile.css";
import ProfileSideBar from "../../components/profile_sidebar/ProfileSidebar";
import CustTopbar from "../../components/topbar/CustTopbar";

function UserProfileHome() {

    /* Extract user ID from route path */
    const [searchParams] = useSearchParams();
    const userObject = Object.fromEntries(searchParams);

    /* Fetch user shipping information */
    const { user } = useQuery({
        queryKey: ['users', userObject],
        queryFn: () => fetchUser(userObject),
    });

    const [userID, setUserID]=useState(user.userID);
    const [firstName,setFirstName]=useState(user.firstName);
    const [lastName,setLastName]=useState(user.lastName);
    const [username,setUsername]=useState(user.username);
    const [email,setEmail]=useState(user.email);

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

        validateUserInformation({
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            username: username.trim(),
            email: email.trim()
        });

        updateUserProfile(userID, firstName, lastName, username, email);
    }

    /* Query database for user, then update profile details */
    function updateUserProfile(userID, firstName, lastName, username, email) {
        try {
            const response = await fetch(`/api/users/${userID}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({firstName, lastName, username, email})
            });
            if (!response.ok) throw new Error("Failed to update user profile.");

        } catch (err) {
            console.error(err);
        }
    }

    /* Retrieve user info and auto-fill fields */
    /* If user info is validated, send an update request */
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