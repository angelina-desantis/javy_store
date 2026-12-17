import {useState,useEffect} from "react";
import "./App.css";

import {Routes,Route,Navigate} from "react-router-dom";
import {useAuth} from "./hooks/auth/useAuth.js";

import {Catalog} from "./pages/product-catalog/Catalog";
import Login from "./pages/login/Login";
import Registration from "./pages/registration/Registration";
import RegistrationBillingCard from "./pages/registration/RegistrationBillingCard";
import RegistrationBillingInfo from "./pages/registration/RegistrationBillingInfo";
import RegistrationShippingInfo from "./pages/registration/RegistrationShippingInfo";
import ShoppingCart from "./pages/shopping-cart/ShoppingCart";
import Product from "./pages/product/Product";
import Checkout from "./pages/checkout/Checkout";
import CheckoutConfirm from "./pages/checkout/CheckoutConfirm";
import UserProfileWallet from "./pages/user-profile/UserProfileWallet";
import UserProfileBillingAddress from "./pages/user-profile/UserProfileBillingAddress";
import UserProfileHome from "./pages/user-profile/UserProfileHome";
import UserProfileShipping from "./pages/user-profile/UserProfileShipping";
import UserProfilePurchaseHistory from "./pages/user-profile/UserProfilePurchaseHistory";
import UserProfileWishlist from "./pages/user-profile/UserProfileWishlist";
import UserProfileReviews from "./pages/user-profile/UserProfileReviews";

import {getCart,addToCart as addCartItem} from "./api/cart/cartService.js";
import {useLocalStorage} from "./hooks/useLocalStorage.js";
import {useDialog} from "./hooks/useDialog.js";

function App(){
    const {showMessage}=useDialog();
    const {isAuthenticated,token,user}=useAuth();
    //Admins only use the admin panel, so send them there from any store page
    const isAdmin=user?.role==="ADMIN";
    const [cart,setCart]=useState([]);
    //Tax rate from the backend (ex. 0.13)
    const [taxRate,setTaxRate]=useState(null);
    const [guestCartId,setGuestCartId]=useLocalStorage("guest_cart_id",null);

    //Keep the cart from the backend response
    function updateCartList(data){
        const games=data.items.map((item)=>({
            id:item.catalogId,
            name:item.gameName,
            imageUrl:item.imageUrl,
            price:Number(item.unitPrice),
            quantity:item.quantity,
            stock:item.availableQuantity
        }));

        setCart(games);
        if(data.taxRate!==null&&data.taxRate!==undefined){
            setTaxRate(Number(data.taxRate));
        }
    }

    //After login the guest cart belongs to the account, so clear its id
    useEffect(()=>{
        if(isAuthenticated&&guestCartId){
            setGuestCartId(null);
        }
    },[isAuthenticated,guestCartId,setGuestCartId]);

    useEffect(()=>{
        if(isAdmin){
            window.location.replace("/admin.html");
        }
    },[isAdmin]);

    //Load cart from backend
    useEffect(()=>{async function loadCart(){
            try{
                const res=await getCart(isAuthenticated?null:guestCartId,token);
                updateCartList(res.data.data);
            }catch(err){
                console.log(err);
            }
        }

        loadCart();
    },[token,guestCartId,isAuthenticated]);

    async function addToCart(game){
        try{
            const res=await addCartItem(
                game.id,
                1,
                isAuthenticated?null:guestCartId
            );

            const data=res.data.data;

            if(!isAuthenticated){
                setGuestCartId(data.cartId);
            }

            updateCartList(data);
            return true;
        }catch(err){
            console.log(err);
            showMessage("Couldn't add to cart","Failed to add game to cart.");
            return false;
        }
    }

    //Show nothing while an admin is being sent to the admin panel
    if(isAdmin){
        return null;
    }

    return (
        <Routes>
            <Route path="/" element={<Catalog addToCart={addToCart}/>}/>
            <Route path="/home" element={<Navigate to="/" replace/>}/>
            <Route path="/catalog" element={<Navigate to="/" replace/>}/>
            <Route path="/shopping_cart" element={<ShoppingCart cart={cart} taxRate={taxRate} onCartChange={updateCartList}/>}/>

            <Route path="/login" element={<Login/>}/>
            <Route path="/registration" element={<Registration/>}/>
            <Route path="/registration/card" element={<RegistrationBillingCard/>}/>
            <Route path="/registration/billing" element={<RegistrationBillingInfo/>}/>
            <Route path="/registration/shipping" element={<RegistrationShippingInfo/>}/>

            <Route path="/product/:id" element={<Product addToCart={addToCart}/>}/>
            <Route path="/product_review" element={<Navigate to="/" replace/>}/>

            <Route path="/checkout" element={<Checkout cart={cart} taxRate={taxRate} setCart={setCart}/>}/>
            <Route path="/checkout/billing" element={<Navigate to="/checkout" replace/>}/>
            <Route path="/checkout/shipping" element={<Navigate to="/checkout" replace/>}/>
            <Route path="/checkout/confirmation" element={<CheckoutConfirm/>}/>

            <Route path="/edit_game" element={<h1>Edit Game Page</h1>}/>

            <Route path="/profile" element={isAuthenticated?<UserProfileHome/>:<Navigate to="/login" replace/>}/>
            <Route path="/profile_home" element={isAuthenticated?<UserProfileHome/>:<Navigate to="/login" replace/>}/>
            <Route path="/profile_wallet" element={isAuthenticated?<UserProfileWallet/>:<Navigate to="/login" replace/>}/>
            <Route path="/profile_billing" element={<Navigate to="/profile_wallet" replace/>}/>
            <Route path="/profile_billing_address" element={isAuthenticated?<UserProfileBillingAddress/>:<Navigate to="/login" replace/>}/>
            <Route path="/profile_shipping" element={isAuthenticated?<UserProfileShipping/>:<Navigate to="/login" replace/>}/>
            <Route path="/profile_purchase_history" element={isAuthenticated?<UserProfilePurchaseHistory/>:<Navigate to="/login" replace/>}/>
            <Route path="/profile_wishlist" element={isAuthenticated?<UserProfileWishlist addToCart={addToCart}/>:<Navigate to="/login" replace/>}/>
            <Route path="/profile_reviews" element={isAuthenticated?<UserProfileReviews/>:<Navigate to="/login" replace/>}/>
        </Routes>
    );
}
export default App;