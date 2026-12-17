import {useMemo} from "react";
import {useModal} from "../../hooks/useModal.jsx";
import {ModalContext} from "./ModalContext.js";

/* One modal for the whole customer app */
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
