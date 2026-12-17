import React from 'react';
import ReactDOM from 'react-dom/client';
import {useNavigate,Link,useSearchParams} from "react-router-dom";
import {useState,useContext} from "react";
import {AuthContext} from "../../context/auth/AuthContext.jsx";
import "../../index.css";
import "../../UserLayout.css";
import "./Login.css";

import CustTopbar from "../../components/topbar/CustTopbar";
import {useDialog} from "../../hooks/useDialog.js";
import {safeRedirect} from "../../utils/redirect.js";

function Login() {
    const {showMessage}=useDialog();

    const [email,setEmail]=useState("");
    const [password,setPassword]=useState("");
    const [message,setMessage]=useState("");

    const navigate=useNavigate();
    const {userLogin}=useContext(AuthContext);
    // Where to go after logging in, e.g. back to checkout (?redirect=/checkout).
    const [searchParams]=useSearchParams();
    const redirect=safeRedirect(searchParams.get("redirect"));

    async function processForm() {


        /* Check if at least one field is empty */
        if (email===""||password==="") {
            showMessage("Missing information","One or more fields are missing. Please try again.");
            return;
        }
        const result=await userLogin(email,password);
        //changed from mock data to actual backend response.
        if(result.success){
            // Admins go to the admin panel (a separate page, admin.html); customers go back to where they
            // came from (e.g. checkout), or to their profile.
            if(result.user?.role==="ADMIN"){
                window.location.assign("/admin.html");
            }else{
                navigate(redirect||"/profile");
            }
        }else{
            setMessage(result.message||"Login failed.");
        }
    }

    return (
        <main className="login">
        <CustTopbar/>
        <div className="form">
            <label>Email</label>
            {/* Update email  */}
            <input type="email" value={email} onChange={(e)=>setEmail(e.target.value)}/>

            <label>Password</label>
            {/* Update password  */}
            <input type="password" value={password} onChange={(e)=>setPassword(e.target.value)}/>
            {/* for display error  */}
            {message!=="" && <p>{message}</p>}
            <button type="button" onClick={processForm}>Login</button>
            {/* React Router , changed to link*/}
            <Link to={redirect?"/registration?redirect="+encodeURIComponent(redirect):"/registration"}>Don't have an account? Register now!</Link>       
            </div>
    </main>
    );
}

export default Login;