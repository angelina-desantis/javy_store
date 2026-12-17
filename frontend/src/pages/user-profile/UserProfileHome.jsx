import React from "react";
import {useState,useEffect,useContext} from "react";

import "../../index.css";
import "../../UserLayout.css";
import "./UserProfile.css";
import ProfileSideBar from "../../components/profile_sidebar/ProfileSidebar";
import CustTopbar from "../../components/topbar/CustTopbar";

import {AuthContext} from "../../context/auth/AuthContext.jsx";
import authClient from "../../api/auth/authClient.js";
import {useDialog} from "../../hooks/useDialog.js";

function UserProfileHome(){
    const {showMessage}=useDialog();

    const {user,setUser}=useContext(AuthContext);

    const [firstName,setFirstName]=useState("");
    const [lastName,setLastName]=useState("");
    const [email,setEmail]=useState("");

    useEffect(()=>{if
        (user){ setFirstName(user.firstName || ""); setLastName(user.lastName || ""); setEmail(user.email || "");}},[user]);

    async function processForm(){
        if(firstName.trim()==="" || lastName.trim()===""){
            showMessage("Missing information","One or more fields are missing. Please try again.");
            return;
        }

        try{
            const response=await authClient.put("users/me",{
                firstName:firstName.trim(),
                lastName:lastName.trim()
            });

            setUser(response.data.data);
            showMessage("Profile updated","Profile updated successfully!");
        }catch(err){
            showMessage("Couldn't update profile","Failed to update profile.");
        }
    }

    return (
        <div className="cust-layout">
            <CustTopbar/>

            <main className="profile-layout">
                <ProfileSideBar/>

                <section className="profile">
                    <div className="form">
                        <h1>My Profile</h1>

                        <label>First Name</label>
                        <input type="text" value={firstName} onChange={(e)=>setFirstName(e.target.value)}/>

                        <label>Last Name</label>
                        <input type="text" value={lastName} onChange={(e)=>setLastName(e.target.value)} />

                        <label>Email Address</label>
                        <input type="email" value={email} readOnly/>

                        <button type="button" onClick={processForm}>
                            Update
                        </button>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default UserProfileHome;