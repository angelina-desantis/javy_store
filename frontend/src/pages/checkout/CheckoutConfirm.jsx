import React from 'react';
import ReactDOM from 'react-dom/client';
import { useState } from "react";
import {useNavigate} from "react-router-dom";
import "../../index.css";
import "../../UserLayout.css";
import "./Checkout.css";

import CustTopbar from "../../components/topbar/CustTopbar";

function CheckoutConfirm({ cart }) {
    const navigate=useNavigate();
    const [checkout,setCheckout]=useState(cart.length>0);
    const [paymentState, setPaymentState] = useState(true);

    /* Dummy function for confirming or denying checkout */
    function checkCheckoutSuccess(){
        if(cart.length>0){
            setCheckout(true);
        }else{
            setCheckout(false);
        }
    }
    let total=0;
    for(let game of cart){
        total+=game.price*game.quantity;
    }
    /*  If order can be completed, display order summary as a scrollable list, and calculate total
        Otherwise, display error message
    */
    return (
        <main className="checkout">
            <div>
                <CustTopbar/>
                {checkout === true ? (
                    /* Todo: Display each game listing and total of order */
                    <div className="checkout-summary">
                        <h1>Order Submitted Successfully!</h1>
                        <p>Thank you for shopping at Javy Store!</p>
                        <h2>Order Summary</h2>
                         {cart.map((game)=>(<div className="checkout-item" key={game.id}>
                                <p>{game.name}</p>
                                <p>Quantity: {game.quantity}</p>
                                <p>Subtotal: ${(game.price*game.quantity).toFixed(2)}</p>
                        </div>))}
                        <h2>Total: ${total.toFixed(2)}</h2>
                        <button type="button" onClick={()=>navigate("/home")}>Back to Home</button>
                    </div>
                ):(
                    <div className="text-center">
                        <h1>The order could not be completed. Please try again.</h1>
                    <button type="button" onClick={()=>navigate("/shopping_cart")}>Return to Shopping Cart</button>
                    </div>
                    )}
                </div>
        </main>
    );
}

export default CheckoutConfirm;