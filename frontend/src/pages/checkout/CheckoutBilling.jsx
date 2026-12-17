import {useState} from "react";
import {useNavigate} from "react-router-dom";
import "../../index.css";
import "../../UserLayout.css";
import "./Checkout.css";
import "../registration/Registration.css";
import CustTopbar from "../../components/topbar/CustTopbar";
import {useDialog} from "../../hooks/useDialog.js";

function CheckoutBilling(){
    const {showMessage}=useDialog();
    const [cardNum,setCardNum]=useState("");
    const [cardExpiryM,setCardExpiryM]=useState("");
    const [cardExpiryY,setCardExpiryY]=useState("");
    const [cardName,setCardName]=useState("");
    const [cardCode,setCardCode]=useState("");
    const [cardType,setCardType]=useState("");

    const navigate=useNavigate();

    function onlyDigits(value){
        if(value.length===0){
        return false;
    }
        for(let i=0;i<value.length;i++){
            if(value[i]<"0" || value[i]>"9"){
                return false;
        }
    }

    return true;
    }
    function processForm(){
        if(cardNum==="" || cardExpiryM==="" || cardExpiryY==="" ||
            cardName.trim()==="" || cardCode==="" || cardType===""){
            showMessage("Missing information","One or more fields are missing. Please try again.");
            return;
        }

        //Check card number based on card type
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

        //Validate expiry month
        if(!onlyDigits(cardExpiryM)||cardExpiryM.length>2 ||
            Number(cardExpiryM)<1 || Number(cardExpiryM)>12){
            showMessage("Check your card details","The month entered is invalid.");
            return;
        }

        //Validate expiry year
        if(!onlyDigits(cardExpiryY)||cardExpiryY.length!==4||
            Number(cardExpiryY)<2000 || Number(cardExpiryY)>2035){
            showMessage("Check your card details","The expiry year must be between 2000 and 2035.");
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

        //Validate CVV based on card type
        if(cardType==="AMERICAN_EXPRESS"){
            if(cardCode.length!==4 ||!onlyDigits(cardCode)){
                showMessage("Check your card details","American Express security code must be 4 digits.");
                return;
            }
        }else{
            if(cardCode.length!==3||!onlyDigits(cardCode)){
                showMessage("Check your card details","Security code must be 3 digits.");
                return;
            }
        }

        const cardRequest={
            cardNo:cardNum,
            nameOnCard:cardName.trim(),
            cardType:cardType,
            expiryDate:cardExpiryM.padStart(2,"0")+"/"+cardExpiryY,
            securityCode:cardCode,
            isDefault:false
        };
        navigate("/checkout/shipping",{state:{cardRequest}});
    }

    return (
        <main className="checkout">
            <div className="">
                <CustTopbar/>
                <div className="form figma-form">
                    <h1>Checkout - Billing Information</h1>

                    <div className="form-field">
                        <label>Card Number</label>
                        <input type="text" value={cardNum} onChange={(e)=>setCardNum(e.target.value)}/>
                    </div>

                    <div className="form-field">
                        <label>Card Type</label>
                        <select value={cardType} onChange={(e)=>setCardType(e.target.value)}>
                            <option value="">Select Card Type</option>
                            <option value="VISA">Visa</option>
                            <option value="MASTERCARD">Mastercard</option>
                            <option value="AMERICAN_EXPRESS">American Express</option>
                        </select>
                    </div>

                    <div className="form-field">
                        <label>Expiry Date (MM/YYYY)</label>
                        <div className="expiry-fields">
                            <input type="text" placeholder="MM" value={cardExpiryM} onChange={(e)=>setCardExpiryM(e.target.value)}/>
                            <input type="text" placeholder="YYYY" value={cardExpiryY} onChange={(e)=>setCardExpiryY(e.target.value)}/>
                        </div>
                    </div>

                    <div className="form-field">
                        <label>Name on Card</label>
                        <input type="text" value={cardName} onChange={(e)=>setCardName(e.target.value)}/>
                    </div>

                    <div className="form-field">
                        <label>Security Code</label>
                        <input type="password" value={cardCode} onChange={(e)=>setCardCode(e.target.value)}/>
                    </div>

                    <button type="button" onClick={processForm}>Next</button>
                </div>
            </div>
        </main>
    );
}

export default CheckoutBilling;