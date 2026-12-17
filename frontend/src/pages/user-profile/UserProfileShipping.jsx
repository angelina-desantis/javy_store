import {useState,useEffect} from "react";
import {useAuth} from "../../hooks/auth/useAuth.js";
import authClient from "../../api/auth/authClient.js";

import "../../index.css";
import "../../UserLayout.css";
import "./UserProfile.css";
import ProfileSideBar from "../../components/profile_sidebar/ProfileSidebar";
import CustTopbar from "../../components/topbar/CustTopbar";
import {useDialog} from "../../hooks/useDialog.js";

function UserProfileShipping(){
    const {showMessage}=useDialog();
    const {token}=useAuth();

    const [addressId,setAddressId]=useState(null);
    const [address,setAddress]=useState("");
    const [city,setCity]=useState("");
    const [province,setProvince]=useState("");
    const [country,setCountry]=useState("");
    const [postalCode,setPostalCode]=useState("");

    // Load the saved shipping address.
    useEffect(()=>{async function loadAddress(){
            if(!token){
                return;
            }

            try{
                const res=await authClient.get("shipping-addresses",{
                    headers:{Authorization:`Bearer ${token}`}
                });

                const addresses=res.data.data;
                const saved=addresses.find((a)=>a.isDefault) || addresses[0];

                if(saved){
                    setAddressId(saved.id);
                    setAddress(saved.street);
                    setCity(saved.city);
                    setProvince(saved.province);
                    setCountry(saved.country);
                    setPostalCode(saved.postalCode);
                }
            }catch(err){
                console.log(err);
            }
        }

        loadAddress();
    },[token]);

    // Save shipping address to backend.
    async function processForm(){
        if(address.trim()==="" || city.trim()==="" || province.trim()===""
            || country.trim()==="" || postalCode.trim()===""){
            showMessage("Missing information","One or more fields are missing. Please try again.");
            return;
        }

        // Canadian postal code in the form A1A 1A1.
        const code=postalCode.trim().toUpperCase();
        if(code.length!==7 ||code[1]<"0" || code[1]>"9" ||code[0]<"A" || code[0]>"Z" ||code[2]<"A" ||
        code[2]>"Z" ||code[3]!==" "||code[4]<"0" || code[4]>"9" || code[5]<"A" || 
        code[5]>"Z" ||code[6]<"0" || code[6]>"9"){
            showMessage("Check your postal code","The postal code is in the incorrect format. (E.g. A1A 1A1)");
            return;
        }

        const data={
            street:address.trim(),
            city:city.trim(),
            province:province.trim(),
            country:country.trim(),
            postalCode:code,
            isDefault:true
        };

        try{
            if(addressId){
                //Update an existing address.
                await authClient.put("shipping-addresses/"+addressId,data,{
                    headers:{Authorization:`Bearer ${token}`}
                });
            }else{
                // Add an address if none exists.
                const res=await authClient.post("shipping-addresses",data,{
                    headers:{Authorization:`Bearer ${token}`}
                });
                setAddressId(res.data.data.id);
            }

            showMessage("Shipping information saved","Shipping information saved successfully.");
        }catch(err){
            showMessage("Couldn't save shipping information",err.response?.data?.message || "Failed to save shipping information.");
        }
    }

    return (
        <div className="cust-layout">
            <CustTopbar/>
            <main className="profile-layout">
                <ProfileSideBar/>
                <section className="profile">
                    <div className="profile-header">
                        <h1>Shipping Information</h1>
                        <p>Where we send your orders.</p>
                    </div>

                    <form className="profile-card" onSubmit={(e)=>{e.preventDefault();processForm();}}>
                        <h2>{addressId?"Shipping Address":"Add a Shipping Address"}</h2>
                        <div className="profile-form-grid">
                            <label className="profile-field wide">
                                <span>Street Address</span>
                                <input type="text" autoComplete="street-address" value={address} onChange={(e)=>setAddress(e.target.value)}/>
                            </label>
                            <label className="profile-field">
                                <span>City</span>
                                <input type="text" autoComplete="address-level2" value={city} onChange={(e)=>setCity(e.target.value)}/>
                            </label>
                            <label className="profile-field">
                                <span>Province</span>
                                <input type="text" autoComplete="address-level1" value={province} onChange={(e)=>setProvince(e.target.value)}/>
                            </label>
                            <label className="profile-field">
                                <span>Country</span>
                                <input type="text" autoComplete="country-name" value={country} onChange={(e)=>setCountry(e.target.value)}/>
                            </label>
                            <label className="profile-field">
                                <span>Postal Code</span>
                                <input type="text" placeholder="A1A 1A1" autoComplete="postal-code" value={postalCode} onChange={(e)=>setPostalCode(e.target.value)}/>
                            </label>
                        </div>
                        <div className="profile-buttons">
                            <button type="submit" className="profile-btn primary">{addressId?"Save Changes":"Save Address"}</button>
                        </div>
                    </form>
                </section>
            </main>
        </div>
    );
}

export default UserProfileShipping;
