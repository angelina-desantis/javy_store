import wishlistClient from "./wishlistClient.js";
//uses wishlistClient to send requests to the backend

export function getWishlist(){
    return wishlistClient.get("wishlists/me");
}

export function createWishlist(){
    return wishlistClient.post("wishlists");
}

export function addEntry(catalogId){
    return wishlistClient.post("wishlists/items",{catalogId});
}

export function removeEntry(wishlistItemId){
    return wishlistClient.delete("wishlists/items/"+wishlistItemId);
}