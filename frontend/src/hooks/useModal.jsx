import {useCallback,useRef,useState} from "react";
import Modal from "../components/modal/Modal.jsx";

/* Use our modal instead of alert() and confirm() */
export function useModal(){
    const [dialog,setDialog]=useState(null);
    //Resolve function for the open popup
    const resolverRef=useRef(null);

    const close=useCallback((result)=>{
        const resolve=resolverRef.current;
        resolverRef.current=null;
        setDialog(null);
        resolve?.(result);
    },[]);

    const open=useCallback((options)=>{
        //Close the open popup first
        resolverRef.current?.(false);
        return new Promise((resolve)=>{
            resolverRef.current=resolve;
            setDialog(options);
        });
    },[]);

    const showMessage=useCallback((title,message,buttonLabel="OK")=>{
        return open({title,message,actions:[{label:buttonLabel,result:true,variant:"primary"}]});
    },[open]);

    const confirm=useCallback(({title,message,confirmLabel="Confirm",cancelLabel="Cancel"})=>{
        return open({title,message,actions:[
            {label:cancelLabel,result:false},
            {label:confirmLabel,result:true,variant:"primary"}
        ]});
    },[open]);

    const closeAsCancelled=useCallback(()=>close(false),[close]);

    const modal=(
        <Modal
            open={dialog!==null}
            title={dialog?.title}
            onClose={closeAsCancelled}
            actions={(dialog?.actions||[]).map((action)=>({
                label:action.label,
                variant:action.variant,
                onClick:()=>close(action.result)
            }))}
        >
            {typeof dialog?.message==="string"?<p>{dialog.message}</p>:dialog?.message}
        </Modal>
    );

    return {modal,showMessage,confirm};
}
