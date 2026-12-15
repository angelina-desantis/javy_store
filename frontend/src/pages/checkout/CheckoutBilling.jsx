import {useState} from "react";
import {useNavigate} from "react-router-dom";
import "../../index.css";
import "../../UserLayout.css";
import "./Checkout.css";
import "../registration/Registration.css";
import CustTopbar from "../../components/topbar/CustTopbar";

function CheckoutBilling(){
    const [cardNum,setCardNum]=useState("");
    const [cardExpiryM,setCardExpiryM]=useState("");
    const [cardExpiryY,setCardExpiryY]=useState("");
    const [cardName,setCardName]=useState("");
    const [cardCode,setCardCode]=useState("");
    const [cardType,setCardType]=useState("");

    const navigate=useNavigate();

    function processForm(){
        if(cardNum==="" || cardExpiryM==="" || cardExpiryY==="" ||
            cardName.trim()==="" || cardCode==="" || cardType===""){
            alert("One or more fields are missing. Please try again.");
            return;
        }

        //Check card number based on card type
        if(cardType==="VISA"){
            if(!/^4[0-9]{15}$/.test(cardNum)){
                alert("Invalid Visa card number.");
                return;
            }
        }else if(cardType==="MASTERCARD"){
            const prefix=Number(cardNum.slice(0,4));
            const firstTwo=Number(cardNum.slice(0,2));

            if(!/^[0-9]{16}$/.test(cardNum) ||
                !((firstTwo>=51 && firstTwo<=55) ||
                (prefix>=2221 && prefix<=2720))){
                alert("Invalid Mastercard number.");
                return;
            }
        }else if(cardType==="AMERICAN_EXPRESS"){
            if(!/^3[47][0-9]{13}$/.test(cardNum)){
                alert("Invalid American Express card number.");
                return;
            }
        }

        //Validate expiry month
        if(!/^[0-9]{1,2}$/.test(cardExpiryM) ||
            Number(cardExpiryM)<1 || Number(cardExpiryM)>12){
            alert("The month entered is invalid.");
            return;
        }

        //Validate expiry year
        if(!/^[0-9]{4}$/.test(cardExpiryY) ||
            Number(cardExpiryY)<2000 || Number(cardExpiryY)>2035){
            alert("The expiry year must be between 2000 and 2035.");
            return;
        }

        //Reject expired cards
        const now=new Date();
        const year=Number(cardExpiryY);
        const month=Number(cardExpiryM);

        if(year<now.getFullYear() ||
            (year===now.getFullYear() && month<now.getMonth()+1)){
            alert("This card has expired.");
            return;
        }

        //Validate CVV based on card type
        if(cardType==="AMERICAN_EXPRESS"){
            if(!/^[0-9]{4}$/.test(cardCode)){
                alert("American Express security code must be 4 digits.");
                return;
            }
        }else{
            if(!/^[0-9]{3}$/.test(cardCode)){
                alert("Security code must be 3 digits.");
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