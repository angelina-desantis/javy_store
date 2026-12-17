/* Decode the token */
export function decodeJwtPayload(token){
    if(typeof token!=="string"){
        return null;
    }
    const parts=token.split(".");
    if(parts.length!==3){
        return null;
    }
    try{
        //Convert base64url to base64
        const base64=parts[1].replace(/-/g,"+").replace(/_/g,"/");
        const padded=base64.padEnd(base64.length+(4-base64.length%4)%4,"=");
        return JSON.parse(atob(padded));
    }catch{
        return null;
    }
}

/* Check if the token is expired */
export function isTokenExpired(token){
    const payload=decodeJwtPayload(token);
    if(!payload||typeof payload.exp!=="number"){
        return true;
    }
    return payload.exp*1000<=Date.now();
}
