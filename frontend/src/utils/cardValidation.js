/* Payment card checks used at checkout (same rules as the original checkout billing step). */

export const CARD_TYPE_NAMES={VISA:"Visa",MASTERCARD:"Mastercard",AMERICAN_EXPRESS:"American Express"};

function onlyDigits(value){
    return value.length>0&&/^\d+$/.test(value);
}

/* Check a new card's details.
   card: {cardType, cardNo, nameOnCard, expiryMonth, expiryYear, securityCode} (strings)
   Returns an error message, or null when the card is valid. */
export function validateCard(card){
    const cardType=card.cardType;
    const cardNo=(card.cardNo||"").replace(/\s+/g,"");
    const month=(card.expiryMonth||"").trim();
    const year=(card.expiryYear||"").trim();
    const code=(card.securityCode||"").trim();

    if(!cardType||cardNo===""||(card.nameOnCard||"").trim()===""||month===""||year===""||code===""){
        return "Please fill in every card field.";
    }

    if(cardType==="VISA"){
        if(cardNo.length!==16||cardNo[0]!=="4"||!onlyDigits(cardNo)){
            return "Invalid Visa card number.";
        }
    }else if(cardType==="MASTERCARD"){
        const prefix=Number(cardNo.slice(0,4));
        const firstTwo=Number(cardNo.slice(0,2));
        if(cardNo.length!==16||!onlyDigits(cardNo)||!((firstTwo>=51&&firstTwo<=55)||(prefix>=2221&&prefix<=2720))){
            return "Invalid Mastercard number.";
        }
    }else if(cardType==="AMERICAN_EXPRESS"){
        if(cardNo.length!==15||!onlyDigits(cardNo)||!(cardNo.startsWith("34")||cardNo.startsWith("37"))){
            return "Invalid American Express card number.";
        }
    }

    if(!onlyDigits(month)||month.length>2||Number(month)<1||Number(month)>12){
        return "The month entered is invalid.";
    }
    if(!onlyDigits(year)||year.length!==4||Number(year)<2000||Number(year)>2035){
        return "The expiry year must be between 2000 and 2035.";
    }

    const now=new Date();
    if(Number(year)<now.getFullYear()||(Number(year)===now.getFullYear()&&Number(month)<now.getMonth()+1)){
        return "This card has expired.";
    }

    if(cardType==="AMERICAN_EXPRESS"){
        if(code.length!==4||!onlyDigits(code)){
            return "American Express security code must be 4 digits.";
        }
    }else if(code.length!==3||!onlyDigits(code)){
        return "Security code must be 3 digits.";
    }

    return null;
}
