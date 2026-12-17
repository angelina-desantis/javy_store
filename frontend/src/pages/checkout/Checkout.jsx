import {useState,useEffect,useRef} from "react";
import {Link,useNavigate} from "react-router-dom";
import "../../index.css";
import "../../UserLayout.css";
import "./Checkout.css";
import CustTopbar from "../../components/topbar/CustTopbar";
import authClient from "../../api/auth/authClient.js";
import {checkout} from "../../api/orders/orderService.js";
import {useAuth} from "../../hooks/auth/useAuth.js";
import {useDialog} from "../../hooks/useDialog.js";
import {normalizePostalCode} from "../../utils/postalCode.js";
import {validateCard,CARD_TYPE_NAMES} from "../../utils/cardValidation.js";
import {igdbImage} from "../../utils/games.js";

//Backend only saves new addresses and cards if there are less than 3
const MAX_SAVED=3;

const EMPTY_ADDRESS={street:"",city:"",province:"",country:"",postalCode:""};
const EMPTY_CARD={cardType:"",cardNo:"",nameOnCard:"",expiryMonth:"",expiryYear:"",securityCode:""};

function money(value){
    return "$"+Number(value||0).toFixed(2);
}

/* Pick the default, or the first one, or new */
function initialChoice(list){
    if(!list||list.length===0){
        return "new";
    }
    return (list.find((item)=>item.isDefault)||list[0]).id;
}

/* Check the address, returns an error or null */
function addressError(address){
    if(Object.values(address).some((value)=>value.trim()==="")){
        return "Please fill in every field of the address.";
    }
    if(!normalizePostalCode(address.postalCode)){
        return "The postal code is in the incorrect format. (E.g. A1A 1A1)";
    }
    return null;
}

/* Address for the backend */
function toAddressRequest(address,isDefault){
    return {
        street:address.street.trim(),
        city:address.city.trim(),
        province:address.province.trim(),
        country:address.country.trim(),
        postalCode:normalizePostalCode(address.postalCode)||address.postalCode.trim(),
        isDefault
    };
}

/* Check if two addresses are the same */
function sameAddress(a,b){
    return ["street","city","province","country","postalCode"].every((field)=>
        String(a[field]||"").trim().toLowerCase()===String(b[field]||"").trim().toLowerCase());
}

/* New address fields */
function AddressFields({value,onChange,idPrefix}){
    function set(field,v){
        onChange({...value,[field]:v});
    }
    return (
        <div className="checkout-grid">
            <label className="checkout-field wide">
                <span>Street Address</span>
                <input id={idPrefix+"-street"} type="text" maxLength={50} autoComplete={idPrefix+" street-address"} value={value.street} onChange={(e)=>set("street",e.target.value)}/>
            </label>
            <label className="checkout-field">
                <span>City</span>
                <input type="text" maxLength={50} autoComplete={idPrefix+" address-level2"} value={value.city} onChange={(e)=>set("city",e.target.value)}/>
            </label>
            <label className="checkout-field">
                <span>Province</span>
                <input type="text" maxLength={50} autoComplete={idPrefix+" address-level1"} value={value.province} onChange={(e)=>set("province",e.target.value)}/>
            </label>
            <label className="checkout-field">
                <span>Country</span>
                <input type="text" maxLength={50} autoComplete={idPrefix+" country-name"} value={value.country} onChange={(e)=>set("country",e.target.value)}/>
            </label>
            <label className="checkout-field">
                <span>Postal Code</span>
                <input type="text" maxLength={10} placeholder="A1A 1A1" autoComplete={idPrefix+" postal-code"} value={value.postalCode} onChange={(e)=>set("postalCode",e.target.value)}/>
            </label>
        </div>
    );
}

/* Saved addresses plus a new address option */
function AddressChoices({name,addresses,choice,onChoose,newLabel}){
    return (
        <div className="checkout-options" role="radiogroup">
            {addresses.map((address)=>(
                <label key={address.id} className={choice===address.id?"checkout-option selected":"checkout-option"}>
                    <input type="radio" name={name} checked={choice===address.id} onChange={()=>onChoose(address.id)}/>
                    <span className="checkout-option-body">
                        <span className="checkout-option-title">
                            {address.street}
                            {address.isDefault&&<span className="checkout-badge">Default</span>}
                        </span>
                        <span className="checkout-option-detail">{address.city}, {address.province} {address.postalCode}, {address.country}</span>
                    </span>
                </label>
            ))}
            <label className={choice==="new"?"checkout-option selected":"checkout-option"}>
                <input type="radio" name={name} checked={choice==="new"} onChange={()=>onChoose("new")}/>
                <span className="checkout-option-body">
                    <span className="checkout-option-title">{newLabel}</span>
                </span>
            </label>
        </div>
    );
}

/* Checkout page */
function Checkout({cart,taxRate,setCart}){
    const navigate=useNavigate();
    const {showMessage}=useDialog();
    //Payment section, to scroll to if the card is declined
    const paymentRef=useRef(null);
    //Card that was declined (saved card id or "new")
    const [declinedCard,setDeclinedCard]=useState(null);
    const {isAuthenticated,token}=useAuth();

    //Saved addresses and cards
    const [saved,setSaved]=useState(null);
    const [loadError,setLoadError]=useState("");

    const [shippingChoice,setShippingChoice]=useState("new");
    const [newShipping,setNewShipping]=useState(EMPTY_ADDRESS);
    const [billingSame,setBillingSame]=useState(true);
    const [billingChoice,setBillingChoice]=useState("new");
    const [newBilling,setNewBilling]=useState(EMPTY_ADDRESS);
    const [cardChoice,setCardChoice]=useState("new");
    const [newCard,setNewCard]=useState(EMPTY_CARD);
    const [placing,setPlacing]=useState(false);

    //Load saved addresses and cards
    useEffect(()=>{
        if(!token){
            return;
        }
        let ignore=false;
        const auth={headers:{Authorization:`Bearer ${token}`}};

        Promise.all([
            authClient.get("shipping-addresses",auth),
            authClient.get("billing-addresses",auth),
            authClient.get("cards",auth)
        ]).then(([shipping,billing,cards])=>{
            if(ignore){
                return;
            }
            const data={
                shipping:shipping.data.data||[],
                billing:billing.data.data||[],
                cards:cards.data.data||[]
            };
            setSaved(data);
            setShippingChoice(initialChoice(data.shipping));
            setBillingChoice(initialChoice(data.billing));
            setCardChoice(initialChoice(data.cards));
        }).catch((err)=>{
            console.log(err);
            if(!ignore){
                //Still let them enter new info if this fails
                setSaved({shipping:[],billing:[],cards:[]});
                setLoadError("Couldn't load your saved addresses and cards. You can still enter new ones.");
            }
        });

        return ()=>{
            ignore=true;
        };
    },[token]);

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

    async function placeOrder(e){
        e.preventDefault();
        const request={};

        //Shipping address
        let shippingAddress;
        if(shippingChoice==="new"){
            const error=addressError(newShipping);
            if(error){
                showMessage("Check your shipping address",error);
                return;
            }
            shippingAddress=toAddressRequest(newShipping,saved.shipping.length===0);
            request.shippingAddressRequest=shippingAddress;
        }else{
            shippingAddress=saved.shipping.find((a)=>a.id===shippingChoice);
            request.shippingAddressId=shippingChoice;
        }

        //Billing address
        if(billingSame){
            const match=saved.billing.find((a)=>sameAddress(a,shippingAddress));
            if(match){
                request.billingAddressId=match.id;
            }else{
                request.billingAddressRequest=toAddressRequest(shippingAddress,saved.billing.length===0);
            }
        }else if(billingChoice==="new"){
            const error=addressError(newBilling);
            if(error){
                showMessage("Check your billing address",error);
                return;
            }
            request.billingAddressRequest=toAddressRequest(newBilling,saved.billing.length===0);
        }else{
            request.billingAddressId=billingChoice;
        }

        //Payment card
        if(cardChoice==="new"){
            const error=validateCard(newCard);
            if(error){
                showMessage("Check your card details",error);
                return;
            }
            request.cardRequest={
                cardNo:newCard.cardNo.replace(/\s+/g,""),
                nameOnCard:newCard.nameOnCard.trim(),
                cardType:newCard.cardType,
                expiryDate:newCard.expiryMonth.trim().padStart(2,"0")+"/"+newCard.expiryYear.trim(),
                securityCode:newCard.securityCode.trim(),
                isDefault:saved.cards.length===0
            };
        }else{
            request.cardId=cardChoice;
        }

        setPlacing(true);
        try{
            const res=await checkout(request,token);
            setCart([]);
            navigate("/checkout/confirmation",{state:{order:res.data.data}});
        }catch(err){
            console.log(err);
            setPlacing(false);
            //402 means the card was declined
            if(err.response?.status===402){
                setDeclinedCard(cardChoice);
                await showMessage("Payment declined","Your card was declined. Please choose a different card or enter a new one.");
                paymentRef.current?.scrollIntoView({behavior:"smooth",block:"start"});
                return;
            }
            showMessage("Couldn't place your order",err.response?.data?.message||"Failed to submit order. Please try again.");
        }
    }

    function page(content){
        return (
            <div className="cust-layout">
                <CustTopbar/>
                <main className="checkout-page">{content}</main>
            </div>
        );
    }

    if(!isAuthenticated){
        return page(
            <div className="checkout-message">
                <h1>Log in to check out</h1>
                <p>You need an account to place an order. Your cart will be moved to your account and you'll come straight back here.</p>
                <div className="checkout-message-actions">
                    <Link to="/login?redirect=%2Fcheckout" className="checkout-primary">Log in</Link>
                    <Link to="/registration?redirect=%2Fcheckout" className="confirm-secondary">Create an account</Link>
                </div>
            </div>
        );
    }

    if(cart.length===0){
        return page(
            <div className="checkout-message">
                <h1>Your cart is empty</h1>
                <p>Add some games before checking out.</p>
                <Link to="/" className="checkout-primary">Browse the catalog</Link>
            </div>
        );
    }

    return page(
        <>
            <div className="checkout-header">
                <h1>Checkout</h1>
                <Link to="/shopping_cart" className="checkout-back">← Back to cart</Link>
            </div>

            {saved===null?(
                <p className="checkout-loading">Loading your saved details...</p>
            ):(
                <form className="checkout-body" onSubmit={placeOrder}>
                    <div className="checkout-sections">
                        {loadError&&<p className="checkout-warning">{loadError}</p>}

                        {/* Shipping address */}
                        <section className="checkout-section">
                            <h2><span className="checkout-step">1</span> Shipping Address</h2>
                            {saved.shipping.length>0&&(
                                <AddressChoices name="shipping" addresses={saved.shipping} choice={shippingChoice} onChoose={setShippingChoice} newLabel="Use a new address"/>
                            )}
                            {shippingChoice==="new"&&(
                                <div className="checkout-new">
                                    <AddressFields value={newShipping} onChange={setNewShipping} idPrefix="shipping"/>
                                    <p className="checkout-note">
                                        {saved.shipping.length<MAX_SAVED?"This address will be saved to your account.":"You already have "+MAX_SAVED+" saved addresses, so this one will only be used for this order."}
                                    </p>
                                </div>
                            )}
                        </section>

                        {/* Billing address */}
                        <section className="checkout-section">
                            <h2><span className="checkout-step">2</span> Billing Address</h2>
                            <label className="checkout-check">
                                <input type="checkbox" checked={billingSame} onChange={(e)=>setBillingSame(e.target.checked)}/>
                                <span>Same as my shipping address</span>
                            </label>
                            {!billingSame&&(
                                <>
                                    {saved.billing.length>0&&(
                                        <AddressChoices name="billing" addresses={saved.billing} choice={billingChoice} onChoose={setBillingChoice} newLabel="Use a new billing address"/>
                                    )}
                                    {billingChoice==="new"&&(
                                        <div className="checkout-new">
                                            <AddressFields value={newBilling} onChange={setNewBilling} idPrefix="billing"/>
                                            <p className="checkout-note">
                                                {saved.billing.length<MAX_SAVED?"This address will be saved to your account.":"You already have "+MAX_SAVED+" saved billing addresses, so this one will only be used for this order."}
                                            </p>
                                        </div>
                                    )}
                                </>
                            )}
                        </section>

                        {/* Payment */}
                        <section className="checkout-section" ref={paymentRef}>
                            <h2><span className="checkout-step">3</span> Payment</h2>
                            {declinedCard!==null&&declinedCard===cardChoice&&(
                                <p className="checkout-declined" role="alert">This card was declined. Choose a different card or enter a new one.</p>
                            )}
                            {saved.cards.length>0&&(
                                <div className="checkout-options" role="radiogroup">
                                    {saved.cards.map((card)=>(
                                        <label key={card.id} className={cardChoice===card.id?"checkout-option selected":"checkout-option"}>
                                            <input type="radio" name="card" checked={cardChoice===card.id} onChange={()=>setCardChoice(card.id)}/>
                                            <span className="checkout-option-body">
                                                <span className="checkout-option-title">
                                                    {CARD_TYPE_NAMES[card.cardType]||card.cardType} ending in {card.cardNo?.slice(-4)}
                                                    {card.isDefault&&<span className="checkout-badge">Default</span>}
                                                </span>
                                                <span className="checkout-option-detail">{card.nameOnCard} · Expires {card.expiryDate}</span>
                                            </span>
                                        </label>
                                    ))}
                                    <label className={cardChoice==="new"?"checkout-option selected":"checkout-option"}>
                                        <input type="radio" name="card" checked={cardChoice==="new"} onChange={()=>setCardChoice("new")}/>
                                        <span className="checkout-option-body">
                                            <span className="checkout-option-title">Use a new card</span>
                                        </span>
                                    </label>
                                </div>
                            )}
                            {cardChoice==="new"&&(
                                <div className="checkout-new">
                                    <div className="checkout-grid">
                                        <label className="checkout-field">
                                            <span>Card Type</span>
                                            <select value={newCard.cardType} onChange={(e)=>setNewCard({...newCard,cardType:e.target.value})}>
                                                <option value="">Select card type</option>
                                                <option value="VISA">Visa</option>
                                                <option value="MASTERCARD">Mastercard</option>
                                                <option value="AMERICAN_EXPRESS">American Express</option>
                                            </select>
                                        </label>
                                        <label className="checkout-field">
                                            <span>Card Number</span>
                                            <input type="text" inputMode="numeric" autoComplete="cc-number" value={newCard.cardNo} onChange={(e)=>setNewCard({...newCard,cardNo:e.target.value})}/>
                                        </label>
                                        <label className="checkout-field wide">
                                            <span>Name on Card</span>
                                            <input type="text" autoComplete="cc-name" value={newCard.nameOnCard} onChange={(e)=>setNewCard({...newCard,nameOnCard:e.target.value})}/>
                                        </label>
                                        <label className="checkout-field">
                                            <span>Expiry Month</span>
                                            <input type="text" inputMode="numeric" placeholder="MM" autoComplete="cc-exp-month" value={newCard.expiryMonth} onChange={(e)=>setNewCard({...newCard,expiryMonth:e.target.value})}/>
                                        </label>
                                        <label className="checkout-field">
                                            <span>Expiry Year</span>
                                            <input type="text" inputMode="numeric" placeholder="YYYY" autoComplete="cc-exp-year" value={newCard.expiryYear} onChange={(e)=>setNewCard({...newCard,expiryYear:e.target.value})}/>
                                        </label>
                                        <label className="checkout-field">
                                            <span>Security Code</span>
                                            <input type="password" inputMode="numeric" autoComplete="cc-csc" value={newCard.securityCode} onChange={(e)=>setNewCard({...newCard,securityCode:e.target.value})}/>
                                        </label>
                                    </div>
                                    <p className="checkout-note">
                                        {saved.cards.length<MAX_SAVED?"This card will be saved to your wallet.":"You already have "+MAX_SAVED+" saved cards, so this one will only be used for this order."}
                                    </p>
                                </div>
                            )}
                        </section>
                    </div>

                    {/* Order summary */}
                    <aside className="checkout-summary" aria-label="Order summary">
                        <h2>Order Summary</h2>
                        <ul className="checkout-items">
                            {cart.map((game)=>{
                                const cover=igdbImage(game.imageUrl,"t_cover_big");
                                return (
                                    <li key={game.id}>
                                        {cover?<img src={cover} alt=""/>:<span className="checkout-item-nocover"/>}
                                        <span className="checkout-item-info">
                                            <span className="checkout-item-name">{game.name}</span>
                                            <span className="checkout-item-qty">Qty {game.quantity} × {money(game.price)}</span>
                                        </span>
                                        <span className="checkout-item-total">{money(game.price*game.quantity)}</span>
                                    </li>
                                );
                            })}
                        </ul>
                        <dl>
                            <dt>Subtotal ({itemCount} {itemCount===1?"item":"items"})</dt>
                            <dd>{money(subtotal)}</dd>
                            <dt>Tax{taxRate!==null?" ("+taxPercent+"%)":""}</dt>
                            <dd>{money(tax)}</dd>
                            <dt className="checkout-total">Total</dt>
                            <dd className="checkout-total">{money(total)}</dd>
                        </dl>
                        <button type="submit" className="checkout-primary" disabled={placing}>
                            {placing?"Placing order...":"Place Order"}
                        </button>
                    </aside>
                </form>
            )}
        </>
    );
}

export default Checkout;
