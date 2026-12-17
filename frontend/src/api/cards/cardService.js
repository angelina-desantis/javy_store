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

//Set a card as the default
export function setDefaultCard(cardId,token){
    return authClient.patch("cards/"+cardId,{isDefault:true},{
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