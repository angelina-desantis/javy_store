import {useEffect,useState} from "react";
import authClient from "../../api/auth/authClient.js";
import {isTokenExpired} from "../../utils/jwt.js";

const LOGIN_PATH="/login";
const HOME_PATH="/";

/* Read the JWT the customer app saved with useLocalStorage (stored as a JSON string) */
function readStoredToken(){
    try{
        const raw=localStorage.getItem("token");
        return raw===null?null:JSON.parse(raw);
    }catch{
        return null;
    }
}

/* Read the user object the customer app saved at login, if any */
function readStoredUser(){
    try{
        const raw=localStorage.getItem("user");
        return raw===null?null:JSON.parse(raw);
    }catch{
        return null;
    }
}

/* Send a logged-in user who is not an admin to the store's main page (they stay logged in) */
function redirectToHome(){
    window.location.replace(HOME_PATH);
}

/* Forget the stored session and send the user to the login page */
function redirectToLogin(){
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.replace(LOGIN_PATH);
}

/* Renders the admin panel only for a logged-in user with the ADMIN role.
   No valid JWT: redirects to the login page. Valid JWT but not an admin: redirects to the main page. */
export default function AdminAuthGuard({children}){
    const [verified,setVerified]=useState(false);

    useEffect(()=>{
        // Any admin request rejected as unauthenticated (e.g. the token expires mid-session) logs out.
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

            // Missing, malformed or expired token: no need to ask the backend.
            if(!token||isTokenExpired(token)){
                redirectToLogin();
                return;
            }

            // The user saved at login already says this is not an admin: skip the backend round trip.
            const storedUser=readStoredUser();
            if(storedUser?.role&&storedUser.role!=="ADMIN"){
                redirectToHome();
                return;
            }

            // Let the backend confirm the signature and that the token was not revoked by logout.
            try{
                const res=await authClient.get("users/me",{
                    headers:{Authorization:`Bearer ${token}`}
                });
                // The backend's answer is the authority on the role.
                if(res.data?.data?.role!=="ADMIN"){
                    redirectToHome();
                    return;
                }
                setVerified(true);
            }catch(err){
                if(err.response?.status===401||err.response?.status===403){
                    redirectToLogin();
                }else{
                    // Backend unreachable: let the panel render and show its own error messages.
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
