import {useState} from "react";
import {useNavigate} from "react-router-dom";
import CustTopbar from "../../components/topbar/CustTopbar";
import "./ShoppingCart.css";
import {updateCart,removeFromCart} from "../../api/cart/cartService.js";
import {useAuth} from "../../hooks/auth/useAuth.js";
import {useLocalStorage} from "../../hooks/useLocalStorage.js";
import {useDialog} from "../../hooks/useDialog.js";
function ShoppingCart({cart,setCart}){
    const {showMessage}=useDialog();
    const navigate=useNavigate();
    const {isAuthenticated}=useAuth();
    const [guestCartId]=useLocalStorage("guest_cart_id",null);

    function updateCartList(data){
        const updated=data.items.map((item)=>({
            id:item.catalogId,
            name:item.gameName,
            price:Number(item.unitPrice),
            quantity:item.quantity}));

        setCart(updated);
    }
    async function updateQuantity(id,quantity){
        if(quantity<1){
            return;
        }

        const game=cart.find((item)=>item.id===id);
        if(!game || quantity===game.quantity){
            return;
        }

        const difference=quantity-game.quantity;
        const operation=difference>0 ? "ADD" : "SUBTRACT";

        try{
            const res=await updateCart(id,Math.abs(difference),operation,isAuthenticated ? null : guestCartId);

            updateCartList(res.data.data);
        }catch(err){
            console.log(err);
            showMessage("Couldn't update quantity","Failed to update quantity.");
        }
    }
    async function removeGame(id){
        try{
            const res=await removeFromCart(id,isAuthenticated ? null : guestCartId);
            updateCartList(res.data.data);
        }catch(err){
            console.log(err);
            showMessage("Couldn't remove game","Failed to remove game.");
        }
    }
    let total=0;
    for(let game of cart){
        total+=game.price*game.quantity;
    }
    return (
        <div className="cust-layout">
            <CustTopbar/>
            <main className="cart-page">
                <h1>Shopping Cart</h1>
                {cart.length===0 ? (
                    <p>Your shopping cart is empty.</p>
                ):(
                    <>
                    {cart.map((game)=>(
                        <div className="cart-item" key={game.id}>
                            <h2>{game.name}</h2>
                            <p>Price: ${game.price.toFixed(2)}</p>

                            <label>Quantity: </label>
                            <input type="number" min="1" value={game.quantity} onChange={(e)=>updateQuantity(game.id,Number(e.target.value))}/>
                            <p> Subtotal: ${(game.price*game.quantity).toFixed(2)} </p>
                            <button onClick={()=>removeGame(game.id)}>Remove</button>
                        </div>
                        ))}
                        <h2>Total: ${total.toFixed(2)}</h2>
                        <button onClick={()=>navigate("/checkout/billing")}>Checkout</button>
                    </>
                )}
            </main>
        </div>
    );
}

export default ShoppingCart;