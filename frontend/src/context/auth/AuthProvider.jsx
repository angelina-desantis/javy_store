import {useEffect,useCallback} from "react";
import {AuthContext} from "./AuthContext.jsx";
import {useLocalStorage} from "../../hooks/useLocalStorage.js";

import {login,register,logout,userProfile} from "../../api/auth/authService.js";
import authClient from "../../api/auth/authClient.js";

export default function AuthProvider({children}){
    const [user,setUser]=useLocalStorage("user",null);
    const [token,setToken]=useLocalStorage("token",null);
    const [,setShoppingCart]=useLocalStorage("shopping_cart",null);

    //Use one authentication status.
    const isAuthenticated=!!token;

    //Fix JWT header and useEffect syntax.
    useEffect(()=>{
        if(token){
            authClient.defaults.headers.common["Authorization"]=`Bearer ${token}`;
        }else{
            delete authClient.defaults.headers.common["Authorization"];
        }
    },[token]);

    // Login with email and store the correct backend response.
    const userLogin=useCallback(async(email,password)=>{
        try{
            const result=await login(email,password);

            setToken(result.data.data.token);
            setUser(result.data.data.user);

            return {
                success:true,
                message:result.data.message
            };
        }catch(err){
            return {
                success:false,
                message:err.response?.data?.message || "Login failed."
            };
        }
    },[setToken,setUser]);

    //Match the backend signup request.
    const userReg=useCallback(async(firstName,lastName,email,password)=>{
        try{
            const result=await register(firstName,lastName,email,password);

            setToken(result.data.data.token);
            setUser(result.data.data.user);

            return {
                success:true,
                message:result.data.message
            };
        }catch(err){
            return {
                success:false,
                message:err.response?.data?.message || "Registration failed."
            };
        }
    },[setToken,setUser]);

    //Clear local login data when logging out.
    const userLogout=useCallback(async()=>{
        try{
            const res=await logout(token);

            setToken(null);
            setUser(null);
            setShoppingCart(null);

            return {
                success:true,
                message:res.data?.message
            };
        }catch(err){
            return {
                success:false,
                message:err.response?.data?.message || "Logout failed."
            };
        }
    },[token,setToken,setUser,setShoppingCart]);

    //Restore the user after refreshing the page.
    useEffect(()=>{
        async function restoreSession(){
            if(!token){
                setUser(null);
                return;
            }

            try{
                const res=await authClient.get("users/me",{
                    headers:{
                        Authorization:`Bearer ${token}`
                    }
                });
                setUser(res.data.data);
            }catch(err){
                console.log(err);
                setToken(null);
                setUser(null);
                setShoppingCart(null);
            }
        }

        restoreSession();
    },[token,setToken,setUser,setShoppingCart]);

    return (
        <AuthContext.Provider value={{
            user,
            token,
            isAuthenticated,
            userLogin,
            userReg,
            userLogout,
            setUser
        }}>
            {children}
        </AuthContext.Provider>
    );
}