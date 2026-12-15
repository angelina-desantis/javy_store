import {useLocation,useNavigate} from "react-router-dom";
import "../../index.css";
import "../../UserLayout.css";
import "./Checkout.css";
import CustTopbar from "../../components/topbar/CustTopbar";

function CheckoutConfirm(){
    const navigate=useNavigate();
    const location=useLocation();
    const order=location.state?.order;
    return (
        <main className="checkout">
            <div>
                <CustTopbar/>
                {order?(
                    <div className="checkout-summary">
                        <h1>Order Submitted Successfully!</h1>
                        <p>Thank you for shopping at Javy Store!</p>
                        <h2>Order Summary</h2>
                        <p>Order ID:{order.orderId}</p>

                        {order.items.map((game)=>(
                            <div className="checkout-item" key={game.catalogId}>
                                <p>{game.gameName}</p>
                                <p>Quantity:{game.quantity}</p>
                                <p>Subtotal:${Number(game.lineTotal).toFixed(2)}</p>
                            </div>
                        ))}

                        {/*Show backend order totals.*/}
                        <p>Subtotal: ${Number(order.subtotal).toFixed(2)}</p>
                        <p>Tax: ${(Number(order.total)-Number(order.subtotal)).toFixed(2)}</p>
                        <h2>Total: ${Number(order.total).toFixed(2)}</h2>
                        <button type="button" onClick={()=>navigate("/home")}>
                            Back to Home
                        </button>
                    </div>
                ):(
                    <div className="text-center">
                        <h1>Order information not found.</h1>
                        <button type="button" onClick={()=>navigate("/shopping_cart")}>
                            Return to Shopping Cart
                        </button>
                    </div>
                )}
            </div>
        </main>
    );
}

export default CheckoutConfirm;