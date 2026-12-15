import {useState,useEffect} from "react";
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'
import HomePage from "./pages/homepage/HomePage";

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
import UserProfileBilling from "./pages/user-profile/UserProfileBilling";
import UserProfileHome from "./pages/user-profile/UserProfileHome";
import UserProfileShipping from "./pages/user-profile/UserProfileShipping";
import UserProfilePurchaseHistory from "./pages/user-profile/UserProfilePurchaseHistory";
import UserProfileWishlist from "./pages/user-profile/UserProfileWishlist";
import UserProfileReviews from "./pages/user-profile/UserProfileReviews";

import {getCart,addToCart as addCartItem} from "./api/cart/cartService.js";
import {useLocalStorage} from "./hooks/useLocalStorage.js";
const mockGames=[
    {id:1,name:"Minecraft",genre:"Sandbox",price:29.99},
    {id:2,name:"Stardew Valley",genre:"Simulation",price:14.99},
    {id:3,name:"Hollow Knight",genre:"Adventure",price:14.99},
    {id:4,name:"Celeste",genre:"Platformer",price:19.99},
    {id:5,name:"Terraria",genre:"Sandbox",price:9.99}
];
function App() {

    const {isAuthenticated,token}=useAuth();
    const [wishlist,setWishlist]=useState([]);
    const [cart,setCart]=useState([]);

    const [order,setOrder]=useState([]);
    const [guestCartId,setGuestCartId]=useLocalStorage("guest_cart_id",null);
    const review_list=[
    {
        id:1,
        game:{name:"Minecraft"},
        title:"Great Game",
        rating:5,
        desc:"Really fun to play.",
        date:"2026-11-20"
    },
    {
        id:2,
        game:{name:"Stardew Valley"},
        title:"Relaxing",
        rating:4,
        desc:"I enjoy the farming and exploring.",
        date:"2026-12-01"
    }
];
    const [orderHistory,setOrderHistory]=useState([
    {id:1,date:"2026-11-20",total:29.99},
    {id:2,date:"2026-12-01",total:44.98}
    ]);
    function addToWishlist(game){
        if(!wishlist.some((item)=>item.id===game.id)){
            setWishlist([...wishlist,game]);
        }
    }
    function updateCartList(data){
    const games=data.items.map((item)=>({
        id:item.catalogId,
        name:item.gameName,
        price:Number(item.unitPrice),
        quantity:item.quantity
    }));

    setCart(games);
}
    useEffect(()=>{async function loadCart(){
        try{
            const res=await getCart(isAuthenticated ?null:guestCartId,token);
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
    }catch(err){
        console.log(err);
        alert("Failed to add game to cart.");
    }
}
function submitOrder(){
    setOrder([...cart]);
    setCart([]);
}
//changed here so I can test the edit game page ,
// I replaced the oringal deafault page to this. just for testing.
  return (
      <Routes>
            <Route path="/" element={<HomePage/>}/>
            <Route path="/home" element={<HomePage/>}/>
            <Route path="/catalog" element={<Catalog games={mockGames} addToCart={addToCart}/>}/>
            <Route path="/shopping_cart" element={<ShoppingCart cart={cart} setCart={setCart}/>}/>
            <Route path="/login" element={<Login/>}/>
            <Route path="/registration" element={<Registration/>}/>
            <Route path="/edit_game" element={<h1>Edit Game Page</h1>}/>
            <Route path="/checkout" element={<h1>Checkout Page</h1>}/>
            <Route path="/registration/card" element={<RegistrationBillingCard/>}/>
            <Route path="/registration/billing" element={<RegistrationBillingInfo/>}/>
            <Route path="/registration/shipping" element={<RegistrationShippingInfo/>}/>
            <Route path="/checkout/billing" element={<CheckoutBilling/>}/>
            <Route path="/checkout/shipping" element={<CheckoutShipping submitOrder={submitOrder}/>}/>
            <Route path="/product/:id" element={<Product games={mockGames} addToCart={addToCart} addToWishlist={addToWishlist}/>}/>
            <Route path="/checkout/confirmation" element={<CheckoutConfirm cart={order}/>}/>

            <Route path="/profile" element={isAuthenticated ? <UserProfileHome/>:<Navigate to="/login" replace/>}/>
            <Route path="/profile_home" element={isAuthenticated ? <UserProfileHome/> : <Navigate to="/login" replace/>}/>
            <Route path="/profile_billing" element={isAuthenticated ? <UserProfileBilling/> : <Navigate to="/login" replace/>}/>
            <Route path="/profile_shipping" element={isAuthenticated ? <UserProfileShipping/> : <Navigate to="/login" replace/>}/>
            <Route path="/profile_purchase_history" element={isAuthenticated ? <UserProfilePurchaseHistory orderHistory={orderHistory}/> : <Navigate to="/login" replace/>}/>
            <Route path="/profile_wishlist" element={isAuthenticated ? <UserProfileWishlist/> : <Navigate to="/login" replace/>}/>
            <Route path="/profile_reviews" element={isAuthenticated ? <UserProfileReviews review_list={review_list}/> : <Navigate to="/login" replace/>}/>
        </Routes>
    );

}

export default App
