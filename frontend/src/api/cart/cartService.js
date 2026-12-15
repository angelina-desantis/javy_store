import authClient from "../auth/authClient.js";

export function getCart(cartId,token){
    return authClient.get("cart",{ params:{cartId}, headers:token ? {Authorization:`Bearer ${token}`} : {}});
}

export function addToCart(catalogId,quantity,cartId){
    return authClient.post("cart/add",
        {catalogId,quantity},
        {params:{cartId}}
    );
}

export function updateCart(catalogId,quantity,operation,cartId){
    return authClient.post("cart/update",
        {catalogId,quantity,operation},
        {params:{cartId}}
    );
}

export function removeFromCart(catalogId,cartId){
    return authClient.delete("cart/remove/"+catalogId,{
        params:{cartId}
    });
}
export function clearCart(cartId){
    return authClient.delete("cart/remove",{
        params:{cartId}
    });
}