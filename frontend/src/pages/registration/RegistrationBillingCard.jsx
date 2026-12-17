import {useState} from "react";
import {useNavigate} from "react-router-dom";
import {useAuth} from "../../hooks/auth/useAuth.js";
import {addCard} from "../../api/cards/cardService.js";

import "../../index.css";
import "../../UserLayout.css";
import "./Registration.css";
import AuthCard from "../../components/auth-card/AuthCard.jsx";
import {useDialog} from "../../hooks/useDialog.js";

function RegistrationBillingCard(){
    const {showMessage}=useDialog();
    const navigate=useNavigate();
    const {token}=useAuth();

    const [cardNum,setCardNum]=useState("");
    const [cardExpiryM,setCardExpiryM]=useState("");
    const [cardExpiryY,setCardExpiryY]=useState("");
    const [cardName,setCardName]=useState("");
    const [cardCode,setCardCode]=useState("");
    const [cardType,setCardType]=useState("");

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

    async function processForm(){
        if(cardNum==="" || cardExpiryM==="" || cardExpiryY==="" ||
            cardName.trim()==="" || cardCode==="" || cardType===""){
            showMessage("Missing information","One or more fields are missing. Please try again.");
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

            if(cardNum.length!==16 || !onlyDigits(cardNum)||
                !((firstTwo>=51 && firstTwo<=55) ||
                (prefix>=2221 && prefix<=2720))){
                showMessage("Check your card details","Invalid Mastercard number.");
                return;
            }
        }else if(cardType==="AMERICAN_EXPRESS"){
            if(cardNum.length!==15 || !onlyDigits(cardNum)||
            !(cardNum.slice(0,2)==="34" || cardNum.slice(0,2)==="37")){
                showMessage("Check your card details","Invalid American Express card number.");
                return;
            }
        }

        if(!onlyDigits(cardExpiryM)||cardExpiryM.length>2||
            Number(cardExpiryM)<1||Number(cardExpiryM)>12){
            showMessage("Check your card details","Invalid expiry month.");
            return;
        }

        if(!onlyDigits(cardExpiryY) || cardExpiryY.length!==4 ||
            Number(cardExpiryY)<2000 || Number(cardExpiryY)>2035){
            showMessage("Check your card details","Invalid expiry year.");
            return;
        }

        //Reject expired cards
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

        if(!token){
            showMessage("Please log in","Please log in before saving your card.");
            return;
        }

        const data={
            cardNo:cardNum,
            nameOnCard:cardName.trim(),
            cardType:cardType,
            expiryDate:cardExpiryM.padStart(2,"0")+"/"+cardExpiryY,
            securityCode:cardCode,
            isDefault:true
        };

        try{
            await addCard(data,token);
            navigate("/registration/billing");
        }catch(err){
            console.log(err.response?.status);
            showMessage("Couldn't save your card",err.response?.data?.message || "Failed to save card.");
        }
    }

    return (
        <AuthCard
            title="Add a payment card"
            subtitle="Save a card to check out faster. You can manage cards later in your Wallet."
            step={2}
            totalSteps={4}
            wide
        >
            <form className="auth-form" onSubmit={(e)=>{e.preventDefault();processForm();}} noValidate>
                <div className="auth-grid">
                    <label className="auth-field">
                        <span>Card Type</span>
                        <select value={cardType} onChange={(e)=>setCardType(e.target.value)}>
                            <option value="">Select card type</option>
                            <option value="VISA">Visa</option>
                            <option value="MASTERCARD">Mastercard</option>
                            <option value="AMERICAN_EXPRESS">American Express</option>
                        </select>
                    </label>
                    <label className="auth-field">
                        <span>Card Number</span>
                        <input type="text" inputMode="numeric" autoComplete="cc-number" value={cardNum} onChange={(e)=>setCardNum(e.target.value)}/>
                    </label>
                    <label className="auth-field wide">
                        <span>Name on Card</span>
                        <input type="text" autoComplete="cc-name" value={cardName} onChange={(e)=>setCardName(e.target.value)}/>
                    </label>
                    <label className="auth-field">
                        <span>Expiry Month</span>
                        <input type="text" inputMode="numeric" placeholder="MM" autoComplete="cc-exp-month" value={cardExpiryM} onChange={(e)=>setCardExpiryM(e.target.value)}/>
                    </label>
                    <label className="auth-field">
                        <span>Expiry Year</span>
                        <input type="text" inputMode="numeric" placeholder="YYYY" autoComplete="cc-exp-year" value={cardExpiryY} onChange={(e)=>setCardExpiryY(e.target.value)}/>
                    </label>
                    <label className="auth-field">
                        <span>Security Code</span>
                        <input type="password" inputMode="numeric" autoComplete="cc-csc" value={cardCode} onChange={(e)=>setCardCode(e.target.value)}/>
                    </label>
                </div>

                <button type="submit" className="auth-submit">Save Card and Continue</button>
                <button type="button" className="auth-skip" onClick={()=>navigate("/registration/billing")}>Skip for now</button>
            </form>
        </AuthCard>
    );
}
export default RegistrationBillingCard;