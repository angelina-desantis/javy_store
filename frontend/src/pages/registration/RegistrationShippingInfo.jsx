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

function RegistrationShippingInfo(){
    const {showMessage}=useDialog();
    const [address,setAddress]=useState("");
    const [city,setCity]=useState("");
    const [province,setProvince]=useState("");
    const [country,setCountry]=useState("");
    const [postalCode,setPostalCode]=useState("");

    const navigate=useNavigate();
    const {token}=useAuth();

    async function processForm(){
        if(address.trim()==="" || city.trim()==="" || province.trim()===""
            || country.trim()==="" || postalCode.trim()===""){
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
            showMessage("Please log in","Please log in before saving your shipping address.");
            return;
        }

        //Save the shipping address to backend.
        const data={
            street:address.trim(),
            city:city.trim(),
            province:province.trim(),
            country:country.trim(),
            postalCode:code,
            isDefault:true
        };

        try{
            await authClient.post("shipping-addresses",data,{
                headers:{
                    Authorization:`Bearer ${token}`
                }
            });

            //Navigate only after saving successfully
            navigate("/");
        }catch(err){
            console.log(err);
            showMessage("Couldn't save shipping information",err.response?.data?.message || "Failed to save shipping address.");
        }
    }

    return (
        <AuthCard
            title="Shipping address"
            subtitle="Where we'll send your games. You can add more addresses later in your profile."
            step={4}
            totalSteps={4}
            wide
        >
            <form className="auth-form" onSubmit={(e)=>{e.preventDefault();processForm();}} noValidate>
                <div className="auth-grid">
                    <label className="auth-field wide">
                        <span>Street Address</span>
                        <input type="text" autoComplete="shipping street-address" value={address} onChange={(e)=>setAddress(e.target.value)}/>
                    </label>
                    <label className="auth-field">
                        <span>City</span>
                        <input type="text" autoComplete="shipping address-level2" value={city} onChange={(e)=>setCity(e.target.value)}/>
                    </label>
                    <label className="auth-field">
                        <span>Province</span>
                        <input type="text" autoComplete="shipping address-level1" value={province} onChange={(e)=>setProvince(e.target.value)}/>
                    </label>
                    <label className="auth-field">
                        <span>Country</span>
                        <input type="text" autoComplete="shipping country-name" value={country} onChange={(e)=>setCountry(e.target.value)}/>
                    </label>
                    <label className="auth-field">
                        <span>Postal Code</span>
                        <input type="text" placeholder="A1A 1A1" autoComplete="shipping postal-code" value={postalCode} onChange={(e)=>setPostalCode(e.target.value)}/>
                    </label>
                </div>

                <button type="submit" className="auth-submit">Finish</button>
                <button type="button" className="auth-skip" onClick={()=>navigate("/")}>Skip for now</button>
            </form>
        </AuthCard>
    );
}

export default RegistrationShippingInfo;