import {useState} from "react";
import {useNavigate,Link,useSearchParams} from "react-router-dom";
import {useAuth} from "../../hooks/auth/useAuth.js";

import "../../index.css";
import "../../UserLayout.css";
import "./Registration.css";
import "../login/Login.css";
import AuthCard from "../../components/auth-card/AuthCard.jsx";
import {useDialog} from "../../hooks/useDialog.js";
import {safeRedirect} from "../../utils/redirect.js";

function Registration(){
    const {showMessage}=useDialog();
    const navigate=useNavigate();
    const {userReg}=useAuth();
    // Set when signing up from checkout (?redirect=/checkout).
    const [searchParams]=useSearchParams();
    const redirect=safeRedirect(searchParams.get("redirect"));

    const [password,setPassword]=useState("");
    const [firstName,setFirstName]=useState("");
    const [lastName,setLastName]=useState("");
    const [email,setEmail]=useState("");

    async function processForm(){
        if(password==="" || firstName.trim()==="" ||lastName.trim()==="" || email.trim()===""){
            showMessage("Missing information","One or more fields are missing. Please try again.");
            return;
        }

        if(!email.includes("@") || !email.includes(".")){
            showMessage("Check your email","Email address is in the incorrect format.");
            return;
        }

        //Register the user through AuthProvider
        const result=await userReg(
            firstName.trim(),
            lastName.trim(),
            email.trim(),
            password
        );

        if(result.success){
            // From checkout, go straight back: checkout asks for the card and addresses itself.
            // Otherwise continue to the card and address steps.
            navigate(redirect||"/registration/card");
        }else{
            showMessage("Couldn't create your account",result.message);
        }
    }
    const loginLink=redirect?"/login?redirect="+encodeURIComponent(redirect):"/login";

    return (
        <AuthCard
            title="Create your account"
            subtitle={redirect==="/checkout"?"Create an account to finish checking out. Your cart comes with you.":"Join Javy Store to check out faster and keep a wishlist."}
            step={redirect?null:1}
            totalSteps={4}
        >
            <form className="auth-form" onSubmit={(e)=>{e.preventDefault();processForm();}} noValidate>
                <div className="auth-grid">
                    <label className="auth-field">
                        <span>First Name</span>
                        <input type="text" autoComplete="given-name" value={firstName} onChange={(e)=>setFirstName(e.target.value)}/>
                    </label>
                    <label className="auth-field">
                        <span>Last Name</span>
                        <input type="text" autoComplete="family-name" value={lastName} onChange={(e)=>setLastName(e.target.value)}/>
                    </label>
                </div>

                <label className="auth-field">
                    <span>Email Address</span>
                    <input type="email" autoComplete="email" value={email} onChange={(e)=>setEmail(e.target.value)}/>
                </label>

                <label className="auth-field">
                    <span>Password</span>
                    <input type="password" autoComplete="new-password" value={password} onChange={(e)=>setPassword(e.target.value)}/>
                </label>

                <button type="submit" className="auth-submit">{redirect?"Create Account":"Next"}</button>
            </form>

            <p className="auth-switch">
                Already have an account? <Link to={loginLink}>Log in</Link>
            </p>
        </AuthCard>
    );
}

export default Registration;