import {useCallback,useEffect,useState} from "react";

import {WishlistContext} from "./WishlistContext.jsx";
import {useAuth} from "../../hooks/auth/useAuth.js";
import wishlistClient from "../../api/wishlist/wishlistClient.js";

import {
    getWishlist as fetchWishlist,
    createWishlist,
    addEntry as addWishlistItem,
    removeEntry as removeWishlistItem
} from "../../api/wishlist/wishlistService.js";

export default function WishlistProvider({children}){
    const {token}=useAuth();

    //Wishlist and the token it was loaded for
    const [loaded,setLoaded]=useState({token:null,items:[]});
    const [loading,setLoading]=useState(false);
    const [error,setError]=useState(null);
    //Empty when logged out or before the user's list loads
    const wishlist=token&&loaded.token===token?loaded.items:[];
    const shownError=token?error:null;

    const getWishlist=useCallback(async()=>{
        if(!token){
            return null;
        }
    
    //Set the Authorization header for wishlistClient to include the token
    wishlistClient.defaults.headers.common["Authorization"]=`Bearer ${token}`;
    
    setLoading(true);
    setError(null);

    try{
        const res=await fetchWishlist();
        setLoaded({token,items:res.data.data.items||[]});
        return res.data.data;
    }catch(err){
        if(err.response?.status===404&&err.response?.data?.message==="Wishlist not found."){
            try{
                //Create a wishlist for a new user
                await createWishlist();
                //Reloads the wishlist
                const res=await fetchWishlist();
                setLoaded({token,items:res.data.data.items||[]});
                return res.data.data;
            }catch{
                setError("Failed to create wishlist.");
                return null;
            }
        }
        setError("Failed to load wishlist.");
        return null;
    }finally{
        //loading state reset after the request finishes
        setLoading(false);
        }
    },[token]);

    const addEntry=async(catalogId)=>{
        try{
            const res=await addWishlistItem(catalogId);
            await getWishlist();
            return res.data;
        }catch{
            setError("Failed to add game to wishlist");
            return null;
        }
    };

    //Remove an item using its wishlistItemId
    const removeEntry=async(wishlistItemId)=>{
        try{
            const res=await removeWishlistItem(wishlistItemId);
            await getWishlist();
            return res.data;
        }catch(err){
            setError(err.response?.data?.message || "Failed to remove game from wishlist");
            return null;
        }
    };

    //Load wishlist after login and clear it after logout
    useEffect(()=>{
        if(!token){
            delete wishlistClient.defaults.headers.common["Authorization"];
            return;
        }
        async function loadWishlist(){
            await getWishlist();
        }
        loadWishlist();
    },[token,getWishlist]);

    //Provide wishlist data and functions to other pages
    return (
        <WishlistContext.Provider value={{
            wishlist,
            loading,
            error:shownError,
            setError,
            getWishlist,
            addEntry,
            removeEntry
        }}>
            {children}
        </WishlistContext.Provider>
    );
}