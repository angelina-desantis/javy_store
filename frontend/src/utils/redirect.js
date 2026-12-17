/* Only allow redirects to our own pages */
export function safeRedirect(value){
    if(typeof value!=="string"||!value.startsWith("/")||value.startsWith("//")||value.startsWith("/\\")){
        return null;
    }
    return value;
}
