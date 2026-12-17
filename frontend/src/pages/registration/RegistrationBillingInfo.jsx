import {useState} from "react";
import {useNavigate} from "react-router-dom";
import {useAuth} from "../../hooks/auth/useAuth.js";
import authClient from "../../api/auth/authClient.js";

import "../../index.css";
import "../../UserLayout.css";
import "./Registration.css";
import AuthCard from "../../components/auth-card/AuthCard.jsx";
import {useDialog} from "../../hooks/useDialog.js";
import {normalizePostalCode} from "../../utils/postalCode.js";

function RegistrationBillingInfo(){
    const {showMessage}=useDialog();
    const [address,setAddress]=useState("");
    const [city,setCity]=useState("");
    const [province,setProvince]=useState("");
    const [country,setCountry]=useState("");
    const [postalCode,setPostalCode]=useState("");

    const navigate=useNavigate();
    const {token}=useAuth();

    async function processForm(){
        if(address.trim()==="" || city.trim()==="" || province.trim()===""|| country.trim()==="" || postalCode.trim()===""){
            showMessage("Missing information","One or more fields are missing. Please try again.");
            return;
        }

        // Canadian postal code in the form A1A 1A1.
        const code=normalizePostalCode(postalCode);
        if(!code){
            showMessage("Check your postal code","The postal code is in the incorrect format. (E.g. A1A 1A1)");
            return;
        }

        if(!token){
            showMessage("Please log in","Please log in before saving your billing address.");
            return;
        }

        // Save billing address to backend
        const data={
            street:address.trim(),
            city:city.trim(),
            province:province.trim(),
            country:country.trim(),
            postalCode:code,
            isDefault:true
        };

        try{
            await authClient.post("billing-addresses",data,{
                headers:{
                    Authorization:`Bearer ${token}`
                }
            });
            //Continue only after saving successfully
            navigate("/registration/shipping");
        }catch(err){
            console.log(err);
            showMessage("Couldn't save billing address",err.response?.data?.message || "Failed to save billing address.");
        }
    }

    return (
        <AuthCard
            title="Billing address"
            subtitle="The address your card is billed to. You can change it later in your profile."
            step={3}
            totalSteps={4}
            wide
        >
            <form className="auth-form" onSubmit={(e)=>{e.preventDefault();processForm();}} noValidate>
                <div className="auth-grid">
                    <label className="auth-field wide">
                        <span>Street Address</span>
                        <input type="text" autoComplete="billing street-address" value={address} onChange={(e)=>setAddress(e.target.value)}/>
                    </label>
                    <label className="auth-field">
                        <span>City</span>
                        <input type="text" autoComplete="billing address-level2" value={city} onChange={(e)=>setCity(e.target.value)}/>
                    </label>
                    <label className="auth-field">
                        <span>Province</span>
                        <input type="text" autoComplete="billing address-level1" value={province} onChange={(e)=>setProvince(e.target.value)}/>
                    </label>
                    <label className="auth-field">
                        <span>Country</span>
                        <input type="text" autoComplete="billing country-name" value={country} onChange={(e)=>setCountry(e.target.value)}/>
                    </label>
                    <label className="auth-field">
                        <span>Postal Code</span>
                        <input type="text" placeholder="A1A 1A1" autoComplete="billing postal-code" value={postalCode} onChange={(e)=>setPostalCode(e.target.value)}/>
                    </label>
                </div>

                <button type="submit" className="auth-submit">Save Address and Continue</button>
                <button type="button" className="auth-skip" onClick={()=>navigate("/registration/shipping")}>Skip for now</button>
            </form>
        </AuthCard>
    );
}

export default RegistrationBillingInfo;