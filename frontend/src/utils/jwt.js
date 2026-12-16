/* Decode the payload of a JWT without verifying its signature.
   Returns null if the token is not a well-formed JWT. */
export function decodeJwtPayload(token){
    if(typeof token!=="string"){
        return null;
    }
    const parts=token.split(".");
    if(parts.length!==3){
        return null;
    }
    try{
        // JWTs use base64url; convert to standard base64 before decoding.
        const base64=parts[1].replace(/-/g,"+").replace(/_/g,"/");
        const padded=base64.padEnd(base64.length+(4-base64.length%4)%4,"=");
        return JSON.parse(atob(padded));
    }catch{
        return null;
    }
}

/* True if the token is missing, malformed, or past its "exp" time.
   The backend still verifies the signature; this only avoids sending a token we know is dead. */
export function isTokenExpired(token){
    const payload=decodeJwtPayload(token);
    if(!payload||typeof payload.exp!=="number"){
        return true;
    }
    return payload.exp*1000<=Date.now();
}
