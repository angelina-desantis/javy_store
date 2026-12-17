import {Link,useLocation} from "react-router-dom";
import "../../index.css";
import "../../UserLayout.css";
import "./Checkout.css";
import CustTopbar from "../../components/topbar/CustTopbar";
import {igdbImage} from "../../utils/games.js";

function money(value){
    return "$"+Number(value||0).toFixed(2);
}

/* Thank-you page after an order is placed, with the order's games and totals */
function CheckoutConfirm(){
    const location=useLocation();
    const order=location.state?.order;

    if(!order){
        return (
            <div className="cust-layout">
                <CustTopbar/>
                <main className="checkout-page">
                    <div className="checkout-message">
                        <h1>Order information not found.</h1>
                        <p>Your past orders are listed under Purchase History in your profile.</p>
                        <Link to="/profile_purchase_history" className="checkout-primary">View purchase history</Link>
                    </div>
                </main>
            </div>
        );
    }

    const subtotal=Number(order.subtotal);
    const total=Number(order.total);
    const taxPercent=order.taxRate!=null?Math.round(Number(order.taxRate)*10000)/100:null;

    return (
        <div className="cust-layout">
            <CustTopbar/>
            <main className="checkout-page">
                <div className="confirm-card">
                    <div className="confirm-top">
                        <div className="confirm-check" aria-hidden="true">✓</div>
                        <h1>Thank you for your order!</h1>
                        <p>Order <span className="confirm-order-number">#{String(order.orderId).slice(0,8).toUpperCase()}</span> has been placed.</p>
                    </div>

                    <ul className="checkout-items">
                        {(order.items||[]).map((game)=>{
                            const cover=igdbImage(game.imageUrl,"t_cover_big");
                            return (
                                <li key={game.catalogId}>
                                    {cover?<img src={cover} alt=""/>:<span className="checkout-item-nocover"/>}
                                    <span className="checkout-item-info">
                                        <span className="checkout-item-name">{game.gameName}</span>
                                        <span className="checkout-item-qty">Qty {game.quantity} × {money(game.unitPrice)}</span>
                                    </span>
                                    <span className="checkout-item-total">{money(game.lineTotal)}</span>
                                </li>
                            );
                        })}
                    </ul>

                    <dl>
                        <dt>Subtotal</dt>
                        <dd>{money(subtotal)}</dd>
                        <dt>Tax{taxPercent!==null?" ("+taxPercent+"%)":""}</dt>
                        <dd>{money(total-subtotal)}</dd>
                        <dt className="checkout-total">Total</dt>
                        <dd className="checkout-total">{money(total)}</dd>
                    </dl>

                    <div className="confirm-actions">
                        <Link to="/profile_purchase_history" className="confirm-secondary">View my orders</Link>
                        <Link to="/" className="checkout-primary">Continue shopping</Link>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default CheckoutConfirm;
