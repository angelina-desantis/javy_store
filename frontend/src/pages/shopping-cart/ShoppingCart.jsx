import {useState} from "react";
import {Link,useNavigate} from "react-router-dom";
import CustTopbar from "../../components/topbar/CustTopbar";
import "./ShoppingCart.css";
import {updateCart,removeFromCart} from "../../api/cart/cartService.js";
import {useAuth} from "../../hooks/auth/useAuth.js";
import {useLocalStorage} from "../../hooks/useLocalStorage.js";
import {useDialog} from "../../hooks/useDialog.js";
import {igdbImage} from "../../utils/games.js";

function money(value){
    return "$"+Number(value||0).toFixed(2);
}

/* Shopping cart page */
function ShoppingCart({cart,taxRate,onCartChange}){
    const {showMessage}=useDialog();
    const navigate=useNavigate();
    const {isAuthenticated}=useAuth();
    const [guestCartId]=useLocalStorage("guest_cart_id",null);
    //Item being updated
    const [busyId,setBusyId]=useState(null);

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

        setBusyId(id);
        try{
            const res=await updateCart(id,Math.abs(difference),operation,isAuthenticated ? null : guestCartId);
            onCartChange(res.data.data);
        }catch(err){
            console.log(err);
            showMessage("Couldn't update quantity",err.response?.data?.message||"Failed to update quantity.");
        }
        setBusyId(null);
    }

    async function removeGame(id){
        setBusyId(id);
        try{
            const res=await removeFromCart(id,isAuthenticated ? null : guestCartId);
            onCartChange(res.data.data);
        }catch(err){
            console.log(err);
            showMessage("Couldn't remove game","Failed to remove game.");
        }
        setBusyId(null);
    }

    let subtotal=0;
    let itemCount=0;
    for(const game of cart){
        subtotal+=game.price*game.quantity;
        itemCount+=game.quantity;
    }
    const rate=taxRate??0;
    const tax=Math.round(subtotal*rate*100)/100;
    const total=subtotal+tax;
    const taxPercent=Math.round(rate*10000)/100;

    return (
        <div className="cust-layout">
            <CustTopbar/>
            <main className="cart-page">
                <div className="cart-header">
                    <h1>Shopping Cart</h1>
                    {cart.length>0&&<p>{itemCount} {itemCount===1?"item":"items"}</p>}
                </div>

                {cart.length===0 ? (
                    <div className="cart-empty">
                        <p>Your shopping cart is empty.</p>
                        <Link to="/" className="cart-primary">Browse the catalog</Link>
                    </div>
                ):(
                    <div className="cart-body">
                        <ul className="cart-items">
                            {cart.map((game)=>{
                                const cover=igdbImage(game.imageUrl,"t_cover_big");
                                const link="/product/"+game.id;
                                const busy=busyId===game.id;
                                //Can't go over the stock (undefined if the backend didn't send it)
                                const atStock=game.stock!==undefined&&game.quantity>=game.stock;
                                return (
                                    <li className={busy?"cart-item busy":"cart-item"} key={game.id}>
                                        <Link to={link} className="cart-item-cover" tabIndex={-1} aria-hidden="true">
                                            {cover?<img src={cover} alt=""/>:<span/>}
                                        </Link>

                                        <div className="cart-item-info">
                                            <Link to={link} className="cart-item-name">{game.name}</Link>
                                            <p className="cart-item-price">{money(game.price)} each</p>

                                            <div className="cart-item-controls">
                                                <div className="qty-stepper" role="group" aria-label={"Quantity of "+game.name}>
                                                    <button type="button" onClick={()=>updateQuantity(game.id,game.quantity-1)} disabled={busy||game.quantity<=1} aria-label="Decrease quantity">−</button>
                                                    <span aria-live="polite">{game.quantity}</span>
                                                    <button type="button" onClick={()=>updateQuantity(game.id,game.quantity+1)} disabled={busy||atStock} aria-label="Increase quantity" title={atStock?"No more in stock":undefined}>+</button>
                                                </div>
                                                <button type="button" className="cart-remove" onClick={()=>removeGame(game.id)} disabled={busy}>Remove</button>
                                            </div>
                                            {game.stock!==undefined&&game.quantity>game.stock&&(
                                                <p className="cart-stock-note over">Only {game.stock} left in stock. Lower the quantity to check out.</p>
                                            )}
                                            {game.stock!==undefined&&game.quantity===game.stock&&(
                                                <p className="cart-stock-note">That's all the copies we have.</p>
                                            )}
                                        </div>

                                        <span className="cart-item-total">{money(game.price*game.quantity)}</span>
                                    </li>
                                );
                            })}
                        </ul>

                        <aside className="cart-summary" aria-label="Order summary">
                            <h2>Order Summary</h2>
                            <dl>
                                <dt>Subtotal ({itemCount} {itemCount===1?"item":"items"})</dt>
                                <dd>{money(subtotal)}</dd>
                                <dt>Estimated tax{taxRate!==null?" ("+taxPercent+"%)":""}</dt>
                                <dd>{money(tax)}</dd>
                                <dt className="cart-summary-total">Total</dt>
                                <dd className="cart-summary-total">{money(total)}</dd>
                            </dl>

                            {isAuthenticated?(
                                <button type="button" className="cart-primary" onClick={()=>navigate("/checkout")}>Proceed to Checkout</button>
                            ):(
                                <>
                                    <Link to="/login?redirect=%2Fcheckout" className="cart-primary">Log in to Check Out</Link>
                                    <p className="cart-summary-note">
                                        New here? <Link to="/registration?redirect=%2Fcheckout">Create an account</Link>. Your cart moves to your account either way.
                                    </p>
                                </>
                            )}
                            <Link to="/" className="cart-continue">← Continue shopping</Link>
                        </aside>
                    </div>
                )}
            </main>
        </div>
    );
}

export default ShoppingCart;
