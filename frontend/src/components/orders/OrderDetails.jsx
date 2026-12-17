import {Link} from "react-router-dom";
import {igdbImage} from "../../utils/games.js";
import {money,CARD_NAMES} from "../../utils/orders.js";
import "./Orders.css";

/* An order's games, shipping address, card and totals.
   linkGames: link each game to its product page (customer side only) */
function OrderDetails({details,linkGames=false}){
    const subtotal=Number(details.subtotal);
    const total=Number(details.total);
    //Tax is a rate
    const taxPercent=Math.round(Number(details.tax)*10000)/100;
    const address=details.shippingAddress;
    const card=details.card;

    return (
        <div className="order-details">
            <ul className="order-items">
                {(details.orderItems||[]).map((item)=>{
                    const cover=igdbImage(item.imageUrl,"t_cover_big");
                    return (
                        <li key={item.catalogId} className="order-item">
                            {cover?<img src={cover} alt=""/>:<span className="order-item-nocover"/>}
                            <div className="order-item-info">
                                {linkGames
                                    ?<Link to={"/product/"+item.catalogId} className="order-item-name">{item.gameName}</Link>
                                    :<span className="order-item-name">{item.gameName}</span>}
                                <p>{item.quantity} × {money(item.unitPrice)}</p>
                            </div>
                            <span className="order-item-total">{money(item.lineTotal)}</span>
                        </li>
                    );
                })}
            </ul>

            <div className="order-summary">
                <div className="order-summary-block">
                    {address&&(
                        <>
                            <p className="order-summary-label">Shipped to</p>
                            <p>{address.street}</p>
                            <p>{address.city}, {address.province} {address.postalCode}</p>
                            <p>{address.country}</p>
                        </>
                    )}
                </div>
                <div className="order-summary-block">
                    {card&&(
                        <>
                            <p className="order-summary-label">Paid with</p>
                            <p>{CARD_NAMES[card.cardType]||card.cardType} ending in {card.lastFour}</p>
                            <p>{card.nameOnCard}</p>
                        </>
                    )}
                </div>
                <dl className="order-totals">
                    <dt>Subtotal</dt><dd>{money(subtotal)}</dd>
                    <dt>Tax ({taxPercent}%)</dt><dd>{money(total-subtotal)}</dd>
                    <dt className="order-total">Total</dt><dd className="order-total">{money(total)}</dd>
                </dl>
            </div>
        </div>
    );
}

export default OrderDetails;
