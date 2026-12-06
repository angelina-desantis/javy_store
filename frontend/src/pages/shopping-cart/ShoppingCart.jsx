import {useState} from "react";
import {useNavigate} from "react-router-dom";
import CustTopbar from "../../components/topbar/CustTopbar";
import "./ShoppingCart.css";

function ShoppingCart({cart,setCart}){
    const navigate=useNavigate();

    function updateQuantity(id,quantity){
        if(quantity<1){
            return;
        }
        const updated=cart.map((game)=>game.id===id ? {...game,quantity:quantity} : game);
        setCart(updated);
    }

    function removeGame(id){
        const updated=cart.filter((game)=>game.id!==id);
        setCart(updated);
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
                        <button onClick={()=>navigate("/checkout/shipping")}>Checkout</button>
                    </>
                )}
            </main>
        </div>
    );
}

export default ShoppingCart;