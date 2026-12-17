import {useContext} from "react";
import {ModalContext} from "../context/modal/ModalContext.js";

/* Use the customer app's modal */
export function useDialog(){
    const context=useContext(ModalContext);
    if(!context){
        throw new Error("useDialog must be used inside ModalProvider");
    }
    return context;
}
