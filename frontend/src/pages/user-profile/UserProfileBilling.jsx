import {useState,useEffect} from "react";
import {useAuth} from "../../hooks/auth/useAuth.js";
import {getCards,addCard,removeCard} from "../../api/cards/cardService.js";

import "../../index.css";
import "../../UserLayout.css";
import "./UserProfile.css";
import ProfileSideBar from "../../components/profile_sidebar/ProfileSidebar";
import CustTopbar from "../../components/topbar/CustTopbar";
import {useDialog} from "../../hooks/useDialog.js";

function UserProfileBilling(){
    const {showMessage}=useDialog();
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
            showMessage("Couldn't save your card","Failed to add card.");
        }
    }

    //Remove a saved card
    async function deleteCard(id){
        try{
            await removeCard(id,token);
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
                    <div className="form">
                        <h1>Billing Card Information</h1>
                        <h2>Saved Cards</h2>

                        {cards.length===0 ? (
                            <p>No saved cards.</p>
                        ):(
                            cards.map((card)=>(
                                <div key={card.id}>
                                    <p>{card.cardType} ****{card.cardNo?.slice(-4)}</p>
                                    <p>{card.nameOnCard}</p>
                                    <p>Expiry: {card.expiryDate}</p>
                                    {card.isDefault && <p>Default Card</p>}
                                    <button type="button" onClick={()=>deleteCard(card.id)}>
                                        Remove
                                    </button>
                                </div>
                            ))
                        )}
                        <h2>Add New Card</h2>
                        <label>Card Number</label>
                        <input type="text" value={cardNum} onChange={(e)=>setCardNum(e.target.value)}/>
                        <label>Card Type</label>
                        <select value={cardType} onChange={(e)=>setCardType(e.target.value)}>
                            <option value="">Select Card Type</option>
                            <option value="VISA">Visa</option>
                            <option value="MASTERCARD">Mastercard</option>
                            <option value="AMERICAN_EXPRESS">American Express</option>
                        </select>
                        <label>Expiry Month (MM)</label>
                        <input type="text" value={cardExpiryM} onChange={(e)=>setCardExpiryM(e.target.value)}/>
                        <label>Expiry Year (YYYY)</label>
                        <input type="text" value={cardExpiryY} onChange={(e)=>setCardExpiryY(e.target.value)}/>
                        <label>Name on Card</label>
                        <input type="text" value={cardName} onChange={(e)=>setCardName(e.target.value)}/>
                        <label>Security Code</label>
                        <input type="password" value={cardCode} onChange={(e)=>setCardCode(e.target.value)}/>
                        <button type="button" onClick={processForm}>
                            Add Card
                        </button>
                    </div>
                </section>
            </main>
        </div>
    );
}
export default UserProfileBilling;