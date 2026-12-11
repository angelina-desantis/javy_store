import authClient from "./authClient.js";

/* Login with username and password */
//changed to email instead of username, since the backend is using email for login
export function login(email,password){
    return authClient.post("auth/login",{email,password});
}

/* Register new user */
export function register(firstName,lastName,email,password){
    return authClient.post("auth/signup",{firstName,lastName,email,password});
}
/* Log out current user */
export function logout(token){
    return authClient.post("auth/logout",{},{headers:{Authorization:"Bearer "+token}});
}
/* Fetch current user's profile */
//changed endpoint for current user's profile.
export function userProfile(){
    return authClient.get("users/me");
}
/* Updates user profile fields */
export function updateProfile(username, email) {
    return authClient.put("auth/userProfile", { username, email });
}

export async function getUser(userId) {
    try {
        const res = await authClient.get(`users/${userId}`);
        return { success: true, data: res.data };
    }
    catch (err) {
        console.log(err.response);
    }
}