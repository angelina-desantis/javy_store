import React from 'react';
import ReactDOM from 'react-dom/client';
import {useNavigate,Link,useSearchParams} from "react-router-dom";
import {useState,useContext} from "react";
import {AuthContext} from "../../context/auth/AuthContext.jsx";
import "../../index.css";
import "../../UserLayout.css";
import "./Login.css";

import AuthCard from "../../components/auth-card/AuthCard.jsx";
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

    const registerLink=redirect?"/registration?redirect="+encodeURIComponent(redirect):"/registration";

    return (
        <AuthCard
            title="Welcome back"
            subtitle={redirect==="/checkout"?"Log in to finish checking out. Your cart comes with you.":"Log in to your Javy Store account."}
        >
            <form className="auth-form" onSubmit={(e)=>{e.preventDefault();processForm();}} noValidate>
                <label className="auth-field">
                    <span>Email</span>
                    <input type="email" autoComplete="email" value={email} onChange={(e)=>setEmail(e.target.value)}/>
                </label>

                <label className="auth-field">
                    <span>Password</span>
                    <input type="password" autoComplete="current-password" value={password} onChange={(e)=>setPassword(e.target.value)}/>
                </label>

                {message!==""&&<p className="auth-error" role="alert">{message}</p>}

                <button type="submit" className="auth-submit">Log In</button>
            </form>

            <p className="auth-switch">
                Don't have an account? <Link to={registerLink}>Create one</Link>
            </p>
        </AuthCard>
    );
}

export default Login;