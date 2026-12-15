const GAME_SERVICE_URL=import.meta.env.VITE_GAME_SERVICE_URL;
import authClient from "../auth/authClient.js";

export async function getGames(token){
    const response=await authClient.get("catalog/filter",{
        headers:token ? {Authorization:`Bearer ${token}`} : {}
    });

    return response.data.data.content;
}

export async function getGameById(catalogId,token){
    const response=await authClient.get("catalog/"+catalogId,{
        headers:{
            Authorization:`Bearer ${token}`
        }
    });
    return response.data.data;
}