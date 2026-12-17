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
import CheckoutBilling from "./pages/checkout/CheckoutBilling";
import CheckoutShipping from "./pages/checkout/CheckoutShipping";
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
    const {isAuthenticated,token}=useAuth();
    const [cart,setCart]=useState([]);
    const [guestCartId,setGuestCartId]=useLocalStorage("guest_cart_id",null);

    function updateCartList(data){
        const games=data.items.map((item)=>({
            id:item.catalogId,
            name:item.gameName,
            price:Number(item.unitPrice),
            quantity:item.quantity
        }));

        setCart(games);
    }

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
    },[token,guestCartId]);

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

    return (
        <Routes>
            {/* The catalog is the store's home page; the old /home and /catalog addresses lead there too */}
            <Route path="/" element={<Catalog addToCart={addToCart}/>}/>
            <Route path="/home" element={<Navigate to="/" replace/>}/>
            <Route path="/catalog" element={<Navigate to="/" replace/>}/>
            <Route path="/shopping_cart" element={<ShoppingCart cart={cart} setCart={setCart}/>}/>

            <Route path="/login" element={<Login/>}/>
            <Route path="/registration" element={<Registration/>}/>
            <Route path="/registration/card" element={<RegistrationBillingCard/>}/>
            <Route path="/registration/billing" element={<RegistrationBillingInfo/>}/>
            <Route path="/registration/shipping" element={<RegistrationShippingInfo/>}/>

            <Route path="/product/:id" element={<Product addToCart={addToCart}/>}/>
            {/* Reviews are now written on the product page itself */}
            <Route path="/product_review" element={<Navigate to="/" replace/>}/>

            <Route path="/checkout" element={<h1>Checkout Page</h1>}/>
            <Route path="/checkout/billing" element={<CheckoutBilling/>}/>
            <Route path="/checkout/shipping" element={<CheckoutShipping setCart={setCart}/>}/>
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