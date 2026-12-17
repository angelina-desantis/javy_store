import {useState,useContext} from "react";

import "../../index.css";
import "../../UserLayout.css";
import "./UserProfile.css";
import ProfileSideBar from "../../components/profile_sidebar/ProfileSidebar";
import CustTopbar from "../../components/topbar/CustTopbar";

import {AuthContext} from "../../context/auth/AuthContext.jsx";
import authClient from "../../api/auth/authClient.js";
import {useDialog} from "../../hooks/useDialog.js";

/* The customer's account details. First and last name can be edited; the email is used to log in
   and is shown but can't be changed. */
function UserProfileHome(){
    const {showMessage}=useDialog();
    const {user,setUser}=useContext(AuthContext);

    // Form values, filled from the user and reset whenever a new version of the user arrives.
    // A first or last name can be null, which shows as an empty field.
    const [firstName,setFirstName]=useState(user?.firstName||"");
    const [lastName,setLastName]=useState(user?.lastName||"");
    const [loadedUser,setLoadedUser]=useState(user);
    const [saving,setSaving]=useState(false);

    if(user!==loadedUser){
        setLoadedUser(user);
        setFirstName(user?.firstName||"");
        setLastName(user?.lastName||"");
    }

    const changed=firstName.trim()!==(user?.firstName||"").trim()||lastName.trim()!==(user?.lastName||"").trim();

    async function processForm(e){
        e.preventDefault();
        if(firstName.trim()===""||lastName.trim()===""){
            showMessage("Missing information","Please enter both a first name and a last name.");
            return;
        }

        setSaving(true);
        try{
            const response=await authClient.put("users/me",{
                firstName:firstName.trim(),
                lastName:lastName.trim()
            });
            setUser(response.data.data);
            showMessage("Profile updated","Your profile was updated successfully.");
        }catch(err){
            console.log(err);
            showMessage("Couldn't update profile",err.response?.data?.message||"Failed to update your profile. Please try again.");
        }
        setSaving(false);
    }

    function resetForm(){
        setFirstName(user?.firstName||"");
        setLastName(user?.lastName||"");
    }

    return (
        <div className="cust-layout">
            <CustTopbar/>

            <main className="profile-layout">
                <ProfileSideBar/>

                <section className="profile">
                    <div className="profile-header">
                        <h1>User Information</h1>
                        <p>Manage the name on your account.</p>
                    </div>

                    <form className="profile-card" onSubmit={processForm}>
                        <h2>Account Details</h2>

                        <div className="profile-form-grid">
                            <label className="profile-field">
                                <span>First Name</span>
                                <input type="text" value={firstName} placeholder="Add your first name" autoComplete="given-name" onChange={(e)=>setFirstName(e.target.value)}/>
                            </label>

                            <label className="profile-field">
                                <span>Last Name</span>
                                <input type="text" value={lastName} placeholder="Add your last name" autoComplete="family-name" onChange={(e)=>setLastName(e.target.value)}/>
                            </label>

                            <label className="profile-field wide">
                                <span>Email Address</span>
                                <input type="email" value={user?.email||""} readOnly aria-describedby="email-note"/>
                                <small id="email-note">Your email is used to log in and can't be changed.</small>
                            </label>
                        </div>

                        <div className="profile-buttons">
                            <button type="button" className="profile-btn" onClick={resetForm} disabled={!changed||saving}>Cancel</button>
                            <button type="submit" className="profile-btn primary" disabled={!changed||saving}>{saving?"Saving...":"Save Changes"}</button>
                        </div>
                    </form>
                </section>
            </main>
        </div>
    );
}

export default UserProfileHome;
