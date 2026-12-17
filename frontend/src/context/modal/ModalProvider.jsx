import {useMemo} from "react";
import {useModal} from "../../hooks/useModal.jsx";
import {ModalContext} from "./ModalContext.js";

/* Renders one shared Modal for the customer app, so any page can show a message or ask for
   confirmation with useDialog() instead of the browser's alert() and confirm(). */
export default function ModalProvider({children}){
    const {modal,showMessage,confirm}=useModal();
    const value=useMemo(()=>({showMessage,confirm}),[showMessage,confirm]);

    return (
        <ModalContext.Provider value={value}>
            {children}
            {modal}
        </ModalContext.Provider>
    );
}
