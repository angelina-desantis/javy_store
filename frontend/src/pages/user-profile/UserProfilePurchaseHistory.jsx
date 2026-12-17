import {Fragment,useState,useEffect} from "react";
import {Link} from "react-router-dom";
import {useAuth} from "../../hooks/auth/useAuth.js";
import {getOrderHistory,getOrderById} from "../../api/orders/orderService.js";
import {STORE_TIME_ZONE} from "../../utils/storeTime.js";
import {igdbImage} from "../../utils/games.js";

import "../../index.css";
import "../../UserLayout.css";
import "./UserProfile.css";
import ProfileSideBar from "../../components/profile_sidebar/ProfileSidebar";
import CustTopbar from "../../components/topbar/CustTopbar";

// How many orders to show per page.
const ORDERS_PER_PAGE=10;

// Order dates shown in the store's time zone, e.g. "Dec 15, 2026".
const orderDate=new Intl.DateTimeFormat("en-CA",{timeZone:STORE_TIME_ZONE,year:"numeric",month:"short",day:"numeric"});

const STATUS={
    ORDER_PLACED:{label:"Order placed",className:"accent"},
    IN_TRANSIT:{label:"In transit",className:""},
    DELIVERED:{label:"Delivered",className:"good"}
};

const CARD_NAMES={VISA:"Visa",MASTERCARD:"Mastercard",AMERICAN_EXPRESS:"American Express"};

function money(value){
    return "$"+Number(value||0).toFixed(2);
}

/* Short, readable order number from the order's id */
function orderNumber(orderId){
    return "#"+String(orderId||"").slice(0,8).toUpperCase();
}

/* The games, totals, payment card and address of one order, loaded when its row is opened */
function OrderDetails({orderId,token}){
    const [details,setDetails]=useState(null);
    const [error,setError]=useState("");

    useEffect(()=>{
        let ignore=false;
        getOrderById(orderId,token)
            .then((res)=>{
                if(!ignore){
                    setDetails(res.data.data);
                }
            })
            .catch((err)=>{
                console.log(err);
                if(!ignore){
                    setError("Couldn't load this order's details.");
                }
            });
        return ()=>{
            ignore=true;
        };
    },[orderId,token]);

    if(error){
        return <p className="profile-muted">{error}</p>;
    }
    if(!details){
        return <p className="profile-muted">Loading order details...</p>;
    }

    const subtotal=Number(details.subtotal);
    const total=Number(details.total);
    // The backend stores tax as a rate (e.g. 0.13).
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
                                <Link to={"/product/"+item.catalogId}>{item.gameName}</Link>
                                <p className="profile-muted">{item.quantity} × {money(item.unitPrice)}</p>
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

/* The customer's past orders, newest first, with details for each order */
function UserProfilePurchaseHistory(){
    const {token}=useAuth();
    const [orders,setOrders]=useState(null);
    const [error,setError]=useState("");
    const [page,setPage]=useState(0);
    const [openOrderId,setOpenOrderId]=useState(null);

    useEffect(()=>{
        if(!token){
            return;
        }
        let ignore=false;
        getOrderHistory(token)
            .then((res)=>{
                if(!ignore){
                    const list=(res.data.data||[]).slice().sort((a,b)=>new Date(b.date)-new Date(a.date));
                    setOrders(list);
                }
            })
            .catch((err)=>{
                console.log(err);
                if(!ignore){
                    setError("Failed to load your orders.");
                }
            });
        return ()=>{
            ignore=true;
        };
    },[token]);

    const list=orders||[];
    const totalPages=Math.ceil(list.length/ORDERS_PER_PAGE);
    const shown=list.slice(page*ORDERS_PER_PAGE,(page+1)*ORDERS_PER_PAGE);

    function goToPage(p){
        setPage(p);
        setOpenOrderId(null);
    }

    return (
        <div className="cust-layout">
            <CustTopbar/>
            <main className="profile-layout">
                <ProfileSideBar/>
                <section className="profile">
                    <div className="profile-header">
                        <h1>Purchase History</h1>
                        <p>Your past orders and where they are now.</p>
                    </div>

                    {error!==""&&<p className="profile-muted profile-message">{error}</p>}
                    {error===""&&orders===null&&<p className="profile-muted profile-message">Loading orders...</p>}

                    {orders!==null&&list.length===0&&(
                        <div className="profile-empty">
                            <p>You haven't placed any orders yet.</p>
                            <Link to="/" className="profile-link">Browse the catalog</Link>
                        </div>
                    )}

                    {list.length>0&&(
                        <div className="profile-card">
                            <div className="profile-card-header">
                                <h2>Orders</h2>
                                <p className="profile-muted">{list.length} {list.length===1?"order":"orders"}</p>
                            </div>
                            <table className="profile-table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Order</th>
                                        <th>Ship To</th>
                                        <th>Status</th>
                                        <th className="num">Total</th>
                                        <th><span className="visually-hidden">Details</span></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {shown.map((order)=>{
                                        const status=STATUS[order.shippingStatus]||{label:order.shippingStatus||"Unknown",className:""};
                                        const open=openOrderId===order.orderId;
                                        return (
                                            <Fragment key={order.orderId}>
                                                <tr className={open?"order-row open":"order-row"}>
                                                    <td>{order.date?orderDate.format(new Date(order.date)):""}</td>
                                                    <td className="order-number">{orderNumber(order.orderId)}</td>
                                                    <td>{order.shippingAddress?order.shippingAddress.city+", "+order.shippingAddress.province:"—"}</td>
                                                    <td><span className={"profile-badge "+status.className}>{status.label}</span></td>
                                                    <td className="num">{money(order.total)}</td>
                                                    <td className="num">
                                                        <button type="button" className="profile-link" onClick={()=>setOpenOrderId(open?null:order.orderId)} aria-expanded={open}>
                                                            {open?"Hide details":"View details"}
                                                        </button>
                                                    </td>
                                                </tr>
                                                {open&&(
                                                    <tr className="order-details-row">
                                                        <td colSpan={6}>
                                                            <OrderDetails orderId={order.orderId} token={token}/>
                                                        </td>
                                                    </tr>
                                                )}
                                            </Fragment>
                                        );
                                    })}
                                </tbody>
                            </table>

                            {totalPages>1&&(
                                <nav className="profile-pagination" aria-label="Order pages">
                                    <button type="button" className="profile-btn" onClick={()=>goToPage(page-1)} disabled={page===0}>← Previous</button>
                                    <span>Page {page+1} of {totalPages}</span>
                                    <button type="button" className="profile-btn" onClick={()=>goToPage(page+1)} disabled={page>=totalPages-1}>Next →</button>
                                </nav>
                            )}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}

export default UserProfilePurchaseHistory;
