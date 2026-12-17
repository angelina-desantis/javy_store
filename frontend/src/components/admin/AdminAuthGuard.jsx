import {useEffect,useState} from "react";
import authClient from "../../api/auth/authClient.js";
import {isTokenExpired} from "../../utils/jwt.js";

const LOGIN_PATH="/login";
const HOME_PATH="/";

/* Get the saved token */
function readStoredToken(){
    try{
        const raw=localStorage.getItem("token");
        return raw===null?null:JSON.parse(raw);
    }catch{
        return null;
    }
}

/* Get the saved user */
function readStoredUser(){
    try{
        const raw=localStorage.getItem("user");
        return raw===null?null:JSON.parse(raw);
    }catch{
        return null;
    }
}

/* Send non admins to the main page */
function redirectToHome(){
    window.location.replace(HOME_PATH);
}

/* Clear the session and go to login */
function redirectToLogin(){
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.replace(LOGIN_PATH);
}

/* Only show the admin panel to admins, otherwise redirect */
export default function AdminAuthGuard({children}){
    const [verified,setVerified]=useState(false);

    useEffect(()=>{
        //Log out if a request comes back unauthorized
        const interceptor=authClient.interceptors.response.use(
            (response)=>response,
            (error)=>{
                if(error.response?.status===401){
                    redirectToLogin();
                }
                return Promise.reject(error);
            }
        );

        async function verifySession(){
            const token=readStoredToken();

            //No token or expired token
            if(!token||isTokenExpired(token)){
                redirectToLogin();
                return;
            }

            //Saved user is not an admin
            const storedUser=readStoredUser();
            if(storedUser?.role&&storedUser.role!=="ADMIN"){
                redirectToHome();
                return;
            }

            //Check the token with the backend
            try{
                const res=await authClient.get("users/me",{
                    headers:{Authorization:`Bearer ${token}`}
                });
                //Use the role from the backend
                if(res.data?.data?.role!=="ADMIN"){
                    redirectToHome();
                    return;
                }
                setVerified(true);
            }catch(err){
                if(err.response?.status===401||err.response?.status===403){
                    redirectToLogin();
                }else{
                    //Backend is down, still show the panel
                    console.log(err);
                    setVerified(true);
                }
            }
        }

        verifySession();

        return ()=>authClient.interceptors.response.eject(interceptor);
    },[]);

    if(!verified){
        return <p className="admin-auth-checking">Checking your session…</p>;
    }

    return children;
}
