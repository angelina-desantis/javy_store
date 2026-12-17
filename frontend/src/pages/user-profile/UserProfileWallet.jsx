import {useState,useEffect} from "react";
import {useAuth} from "../../hooks/auth/useAuth.js";
import {getCards,addCard,removeCard,setDefaultCard} from "../../api/cards/cardService.js";

import "../../index.css";
import "../../UserLayout.css";
import "./UserProfile.css";
import ProfileSideBar from "../../components/profile_sidebar/ProfileSidebar";
import CustTopbar from "../../components/topbar/CustTopbar";
import {useDialog} from "../../hooks/useDialog.js";

/* Format the card type name */
function cardTypeName(type){
    return {VISA:"Visa",MASTERCARD:"Mastercard",AMERICAN_EXPRESS:"American Express"}[type]||type||"Card";
}

//Max cards per customer
const MAX_CARDS=3;

/* Wallet page */
function UserProfileWallet(){
    const {showMessage,confirm}=useDialog();
    const {token}=useAuth();

    const [cards,setCards]=useState([]);
    const [cardNum,setCardNum]=useState("");
    const [cardExpiryM,setCardExpiryM]=useState("");
    const [cardExpiryY,setCardExpiryY]=useState("");
    const [cardName,setCardName]=useState("");
    const [cardCode,setCardCode]=useState("");
    const [cardType,setCardType]=useState("");

    // Load saved cards from backend.
    useEffect(()=>{async function loadCards(){
            if(!token){
                return;
            }

            try{
                const res=await getCards(token);
                setCards(res.data.data);
            }catch(err){
                console.log(err.response?.status);
            }
        }

        loadCards();
    },[token]);
    function onlyDigits(value){
        if(value.length===0){
            return false;
        }

        for(let i=0;i<value.length;i++){
            if(value[i]<"0"||value[i]>"9"){
                return false;
            }
        }

        return true;
    }
    // Add a new card to the account.
    async function processForm(){
        if(cards.length>=MAX_CARDS){
            showMessage("Card limit reached","You can save up to "+MAX_CARDS+" cards. Remove one to add another.");
            return;
        }
        if(cardNum==="" || cardExpiryM==="" || cardExpiryY==="" ||
            cardName.trim()==="" || cardCode==="" || cardType===""){
            showMessage("Missing information","One or more fields are missing.");
            return;
        }

        //Validate card number based on card type
        if(cardType==="VISA"){
            if(cardNum.length!==16||cardNum[0]!=="4"||!onlyDigits(cardNum)){
                showMessage("Check your card details","Invalid Visa card number.");
                return;
            }
        }else if(cardType==="MASTERCARD"){
            const prefix=Number(cardNum.slice(0,4));
            const firstTwo=Number(cardNum.slice(0,2));

            if(cardNum.length!==16||!onlyDigits(cardNum)||
                !((firstTwo>=51 && firstTwo<=55) ||
                (prefix>=2221 && prefix<=2720))){
                showMessage("Check your card details","Invalid Mastercard number.");
                return;
            }
        }else if(cardType==="AMERICAN_EXPRESS"){
            if(cardNum.length!==15||!onlyDigits(cardNum)||
            !(cardNum.slice(0,2)==="34"||cardNum.slice(0,2)==="37")){
                showMessage("Check your card details","Invalid American Express card number.");
                return;
            }
        }

        if(!onlyDigits(cardExpiryM)||cardExpiryM.length>2||
            Number(cardExpiryM)<1||Number(cardExpiryM)>12){
            showMessage("Check your card details","Invalid expiry month.");
            return;
        }

        if(!onlyDigits(cardExpiryY)||cardExpiryY.length!==4||
            Number(cardExpiryY)<2000 || Number(cardExpiryY)>2035){
            showMessage("Check your card details","Invalid expiry year.");
            return;
        }

        //Check if the card is expired
        const now=new Date();
        const year=Number(cardExpiryY);
        const month=Number(cardExpiryM);

        if(year<now.getFullYear() ||
            (year===now.getFullYear() && month<now.getMonth()+1)){
            showMessage("Check your card details","This card has expired.");
            return;
        }

        //Validate security code based on card type
        if(cardType==="AMERICAN_EXPRESS"){
            if(cardCode.length!==4||!onlyDigits(cardCode)){
                showMessage("Check your card details","American Express security code must be 4 digits.");
                return;
            }
        }else{
            if(cardCode.length!==3||!onlyDigits(cardCode)){
                showMessage("Check your card details","Security code must be 3 digits.");
                return;
            }
        }
        const data={
            cardNo:cardNum,
            nameOnCard:cardName.trim(),
            cardType:cardType,
            expiryDate:cardExpiryM.padStart(2,"0")+"/"+cardExpiryY,
            securityCode:cardCode,
            isDefault:false
        };
        try{
            await addCard(data,token);
            // Refresh saved cards
            const res=await getCards(token);
            setCards(res.data.data);
            setCardNum("");
            setCardExpiryM("");
            setCardExpiryY("");
            setCardName("");
            setCardCode("");
            setCardType("");
            showMessage("Card added","Card added successfully.");
        }catch(err){
            showMessage("Couldn't save your card",err.response?.data?.message||"Failed to add card.");
        }
    }

    //Make a card the default
    async function makeDefault(card){
        try{
            await setDefaultCard(card.id,token);
            const res=await getCards(token);
            setCards(res.data.data);
        }catch(err){
            showMessage("Couldn't update your card",err.response?.data?.message||"Failed to set the default card. Please try again.");
        }
    }

    //Remove a card
    async function deleteCard(card){
        const ok=await confirm({
            title:"Remove card?",
            message:"Your "+cardTypeName(card.cardType)+" ending in "+(card.cardNo?.slice(-4)||"")+" will be removed from your account.",
            confirmLabel:"Remove"
        });
        if(!ok){
            return;
        }
        try{
            await removeCard(card.id,token);
            const res=await getCards(token);
            setCards(res.data.data);
        }catch(err){
            showMessage("Couldn't remove your card",err.response?.data?.message || "Failed to remove card.");
        }
    }

    return (
        <div className="cust-layout">
            <CustTopbar/>
            <main className="profile-layout">
                <ProfileSideBar/>
                <section className="profile">
                    <div className="profile-header">
                        <h1>Wallet</h1>
                        <p>Manage the payment cards saved to your account.</p>
                    </div>

                    <div className="profile-card">
                        <div className="profile-card-header">
                            <h2>Saved Cards</h2>
                            <p className="profile-muted">{cards.length} of {MAX_CARDS} saved</p>
                        </div>

                        {cards.length===0 ? (
                            <p className="profile-muted">You have no saved cards yet. Add one below.</p>
                        ):(
                            <div className="saved-cards">
                                {cards.slice().sort((a,b)=>Number(b.isDefault)-Number(a.isDefault)).map((card)=>(
                                    <div className="saved-card" key={card.id}>
                                        <div className="saved-card-top">
                                            <span className="saved-card-type">{cardTypeName(card.cardType)}</span>
                                            {card.isDefault&&<span className="profile-badge accent">Default</span>}
                                        </div>
                                        <p className="saved-card-number">•••• •••• •••• {card.cardNo?.slice(-4)}</p>
                                        <div className="saved-card-bottom">
                                            <div>
                                                <p className="saved-card-label">Name on card</p>
                                                <p>{card.nameOnCard}</p>
                                            </div>
                                            <div>
                                                <p className="saved-card-label">Expires</p>
                                                <p>{card.expiryDate}</p>
                                            </div>
                                        </div>
                                        <div className="saved-card-actions">
                                            <button type="button" className="profile-btn danger small" onClick={()=>deleteCard(card)}>
                                                Remove
                                            </button>
                                            {!card.isDefault&&(
                                                <button type="button" className="profile-link saved-card-default" onClick={()=>makeDefault(card)}>Set as default</button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {cards.length>=MAX_CARDS?(
                        <p className="profile-card profile-muted">You can save up to {MAX_CARDS} cards. Remove one to add another.</p>
                    ):(
                    <form className="profile-card" onSubmit={(e)=>{e.preventDefault();processForm();}}>
                        <h2>Add a New Card</h2>
                        <div className="profile-form-grid">
                            <label className="profile-field">
                                <span>Card Type</span>
                                <select value={cardType} onChange={(e)=>setCardType(e.target.value)}>
                                    <option value="">Select card type</option>
                                    <option value="VISA">Visa</option>
                                    <option value="MASTERCARD">Mastercard</option>
                                    <option value="AMERICAN_EXPRESS">American Express</option>
                                </select>
                            </label>
                            <label className="profile-field">
                                <span>Card Number</span>
                                <input type="text" inputMode="numeric" autoComplete="cc-number" value={cardNum} onChange={(e)=>setCardNum(e.target.value)}/>
                            </label>
                            <label className="profile-field wide">
                                <span>Name on Card</span>
                                <input type="text" autoComplete="cc-name" value={cardName} onChange={(e)=>setCardName(e.target.value)}/>
                            </label>
                            <label className="profile-field">
                                <span>Expiry Month</span>
                                <input type="text" inputMode="numeric" placeholder="MM" autoComplete="cc-exp-month" value={cardExpiryM} onChange={(e)=>setCardExpiryM(e.target.value)}/>
                            </label>
                            <label className="profile-field">
                                <span>Expiry Year</span>
                                <input type="text" inputMode="numeric" placeholder="YYYY" autoComplete="cc-exp-year" value={cardExpiryY} onChange={(e)=>setCardExpiryY(e.target.value)}/>
                            </label>
                            <label className="profile-field">
                                <span>Security Code</span>
                                <input type="password" inputMode="numeric" autoComplete="cc-csc" value={cardCode} onChange={(e)=>setCardCode(e.target.value)}/>
                            </label>
                        </div>
                        <div className="profile-buttons">
                            <button type="submit" className="profile-btn primary">Add Card</button>
                        </div>
                    </form>
                    )}
                </section>
            </main>
        </div>
    );
}
export default UserProfileWallet;
