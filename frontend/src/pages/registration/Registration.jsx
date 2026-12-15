import React from 'react';
import ReactDOM from 'react-dom/client';
import { useState } from "react";
import {useNavigate} from "react-router-dom";
import "../../index.css";
import "../../UserLayout.css";
import "./Registration.css";
import "../login/Login.css";
import CustTopbar from "../../components/topbar/CustTopbar";

function Registration() {
    const navigate=useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");

    async function processForm() {
        
        /* Check if at least one field is empty */
        if (username.trim()===""||password===""||firstName.trim()===""||lastName.trim()===""||email.trim()===""){
            alert("One or more fields are missing. Please try again.");
            return;
        }

        if (!email.includes("@") || !email.includes(".")) {
            alert("Email address is in the incorrect format.");
            return;
        }
        
        validateUserInfo({
            username: username.trim(),
            password: password.trim(),
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.trim()
        });
        
        navigate("/registration/card");
    }

    /* If all fields are validated, proceed to filling out billing card information */
    return (
        <main className="login">
            <CustTopbar />
                <div className="form">
                    <h1>Create Account</h1>
                    <label>Username</label>
                    <input type="text" value={username} onChange={(e)=>setUsername(e.target.value)}/>
                    
                    <label>Password</label>
                    <input type="password" value={password} onChange={(e)=>setPassword(e.target.value)}/>

                    <label>First Name</label>
                    <input type="text" value={firstName} onChange={(e)=>setFirstName(e.target.value)}/>

                    <label>Last Name</label>
                    <input type="text" value={lastName} onChange={(e)=>setLastName(e.target.value)}/>

                    <label>Email Address</label>
                    <input type="text" value={email} onChange={(e)=>setEmail(e.target.value)}/>

                    <button type="button" onClick={processForm}>Next</button>
                </div>
        </main>
    )
}

export default Registration;