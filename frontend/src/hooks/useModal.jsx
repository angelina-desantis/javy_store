import {useCallback,useRef,useState} from "react";
import Modal from "../components/modal/Modal.jsx";

/* Show our own Modal in place of the browser's alert() and confirm().

   Usage in a component:
     const {modal,showMessage,confirm}=useModal();
     ...
     await showMessage("Address saved","The address was saved successfully.");
     if(await confirm({title:"Delete address?",message:"This cannot be undone.",confirmLabel:"Delete"})){ ... }
     ...
     return (<>...page...{modal}</>);   // render {modal} once, anywhere in the component

   showMessage resolves when the dialog is closed; confirm resolves to true (confirmed) or false. */
export function useModal(){
    const [dialog,setDialog]=useState(null);
    // The promise resolver for the dialog that is open now.
    const resolverRef=useRef(null);

    const close=useCallback((result)=>{
        const resolve=resolverRef.current;
        resolverRef.current=null;
        setDialog(null);
        resolve?.(result);
    },[]);

    const open=useCallback((options)=>{
        // If a dialog is already open, settle it first as cancelled.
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
