const GAME_SERVICE_URL=import.meta.env.VITE_GAME_SERVICE_URL;
import authClient from "../auth/authClient.js";

export async function getGames(token){
    const response=await authClient.get("catalog/filter",{
        headers:token ? {Authorization:`Bearer ${token}`} : {}
    });

    return response.data.data.content;
}

export async function getGameById(catalogId,token){
    // The product page is public, so only send the token when the customer is logged in.
    const response=await authClient.get("catalog/"+catalogId,{
        headers:token ? {Authorization:`Bearer ${token}`} : {}
    });
    return response.data.data;
}