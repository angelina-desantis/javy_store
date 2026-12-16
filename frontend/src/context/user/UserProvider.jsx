import { useState, useEffect, useCallback } from "react";
import { UserContext } from "./UserContext";
import { useAuth } from "../../hooks/auth/useAuth";

import { updateProfile } from "../../api/auth/authService";

//used to share user information and handle profile updates
export default function UserProvider({children}){
    //Get the current user
    const [user,setUser]=useAuth();

    //Update user information
    //Receive the new username and email,send them to the backend,and update the user information if the request succeeds
    const updateProfile=useCallback(async(username,email)=>{
        try {
            const res=await updateProfile(username,email);
            if (res.data?.data) setUser(res.data.data);
            return { 
                success: true,
                message: res.data?.message };
        } catch (err) {
            return {
                success: false,
                message: err.response?.data?.detail||"Failed to update profile."
            };
        }
    },[setUser]);
    
    //Provide user data and functions to other pages.
    return (
    <UserContext.Provider 
        value={{user,updateProfile}}>
            {children}
    </UserContext.Provider>);
}