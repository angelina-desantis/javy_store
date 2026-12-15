import authClient from "../auth/authClient.js";

export function getCards(token){
    return authClient.get("cards",{
        headers:{
            Authorization:`Bearer ${token}`
        }
    });
}

export function addCard(data,token){
    return authClient.post("cards",data,{
        headers:{
            Authorization:`Bearer ${token}`
        }
    });
}

export function removeCard(cardId,token){
    return authClient.delete("cards/"+cardId,{
        headers:{
            Authorization:`Bearer ${token}`
        }
    });
}