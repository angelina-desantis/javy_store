import {useState} from "react";
import {useNavigate} from "react-router-dom";
import {useAuth} from "../../hooks/auth/useAuth.js";

import "../../index.css";
import "../../UserLayout.css";
import "./Registration.css";
import "../login/Login.css";
import CustTopbar from "../../components/topbar/CustTopbar";

function Registration(){
    const navigate=useNavigate();
    const {userReg}=useAuth();

    const [password,setPassword]=useState("");
    const [firstName,setFirstName]=useState("");
    const [lastName,setLastName]=useState("");
    const [email,setEmail]=useState("");

    async function processForm(){
        if(password==="" || firstName.trim()==="" ||lastName.trim()==="" || email.trim()===""){
            alert("One or more fields are missing. Please try again.");
            return;
        }

        if(!email.includes("@") || !email.includes(".")){
            alert("Email address is in the incorrect format.");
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
            navigate("/registration/card");
        }else{
            alert(result.message);
        }
    }
    return (
        <main className="login">
            <CustTopbar/>
            <div className="form">
                <h1>Create Account</h1>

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
    );
}

export default Registration;