import {useContext} from "react";
import {ModalContext} from "../context/modal/ModalContext.js";

/* Show the customer app's shared modal (needs ModalProvider above, as set up in main.jsx).

   const {showMessage,confirm}=useDialog();
   await showMessage("Review posted","Thanks for your review!");
   if(await confirm({title:"Delete review?",message:"This can't be undone.",confirmLabel:"Delete"})){ ... }

   Same API as useModal(), without having to render {modal} on each page. */
export function useDialog(){
    const context=useContext(ModalContext);
    if(!context){
        throw new Error("useDialog must be used inside ModalProvider");
    }
    return context;
}
