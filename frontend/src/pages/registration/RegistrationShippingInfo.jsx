import {useState} from "react";
import {useNavigate} from "react-router-dom";
import {useAuth} from "../../hooks/auth/useAuth.js";
import authClient from "../../api/auth/authClient.js";

import "../../index.css";
import "../../UserLayout.css";
import "./Registration.css";
import CustTopbar from "../../components/topbar/CustTopbar";
import {useDialog} from "../../hooks/useDialog.js";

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

        if(code.length!==7 ||code[0]<"A" || code[0]>"Z" ||code[2]<"A" ||
        code[2]>"Z" ||code[3]!==" "||code[4]<"0" || code[4]>"9" || code[5]<"A" || 
        code[5]>"Z" ||code[6]<"0" || code[6]>"9"){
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
            postalCode:postalCode.trim().toUpperCase(),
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
        <main className="register">
            <div className="">
                <CustTopbar/>
                <div className="form">
                    <h1>Shipping Address</h1>

                    <label>Street Address</label>
                    <input type="text" value={address} onChange={(e)=>setAddress(e.target.value)}/>

                    <label>City</label>
                    <input type="text" value={city} onChange={(e)=>setCity(e.target.value)}/>

                    <label>Province</label>
                    <input type="text" value={province} onChange={(e)=>setProvince(e.target.value)}/>

                    <label>Country</label>
                    <input type="text" value={country} onChange={(e)=>setCountry(e.target.value)}/>

                    <label>Postal Code</label>
                    <input type="text" value={postalCode} onChange={(e)=>setPostalCode(e.target.value)}/>

                    <button type="button" onClick={processForm}>Register</button>
                </div>
            </div>
        </main>
    );
}

export default RegistrationShippingInfo;