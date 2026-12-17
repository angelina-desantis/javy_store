/* Read a ?redirect=/somewhere value and return it only if it is a page of this site
   (starts with a single "/"), so a link can't send customers to another website after logging in. */
export function safeRedirect(value){
    if(typeof value!=="string"||!value.startsWith("/")||value.startsWith("//")||value.startsWith("/\\")){
        return null;
    }
    return value;
}
