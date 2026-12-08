import React from 'react';
import ReactDOM from 'react-dom/client';
import { useState } from "react";

import "../../index.css";
import "../../UserLayout.css";
import "./Login.css";

import CustTopbar from "../../components/topbar/CustTopbar";

function Login(user_list) {

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [auth, setAuth] = useState("guest");

    function processForm() {


        /* Check if at least one field is empty */
        if (username===""||password==="") {
            alert("One or more fields are missing. Please try again.");
            return;
        }

        /* TODO: connect to AuthProvider and AuthContext */
        if(username==="demo" && password==="1234"){
            setMessage("Login successful! (Mock Test)");

            /* Navigate user back to home page if login is successful, set authentication flag to true */
            setAuth("auth");
            navigate("/home");

        } else {
            setMessage("Incorrect username or password.");
        }

    }

    return (
        <main className="login">
        <CustTopbar/>
        <div className="form">
            <label>Username</label>
            {/* Update username  */}
            <input type="text" value={username}onChange={(e)=>setUsername(e.target.value)}/>

            <label>Password</label>
            {/* Update password  */}
            <input type="password" value={password} onChange={(e)=>setPassword(e.target.value)}/>

            <button type="button" onClick={processForm}>Login</button>
            {/* React Router */}
            <a href="/registration">Don't have an account? Register now!</a>        
            </div>
    </main>
    );
}

export default Login;