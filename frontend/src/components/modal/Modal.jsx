import {useEffect,useId,useRef} from "react";
import "./Modal.css";

/* Reusable dialog shown on top of the page, used instead of the browser's alert() and confirm().

   Props:
   - open: whether the dialog is shown
   - title: heading text
   - children: the message or any content
   - actions: buttons, e.g. [{label:"Cancel",onClick:...},{label:"Delete",onClick:...,variant:"primary"}]
     variant is "primary" (orange) or "secondary" (grey, the default)
   - onClose: called when the user presses Escape or clicks outside the dialog

   For alert/confirm-style use, the useModal hook (hooks/useModal.jsx) is easier. */
export default function Modal({open,title,children,actions=[],onClose}){
    const titleId=useId();
    const dialogRef=useRef(null);

    useEffect(()=>{
        if(!open){
            return;
        }
        // Put keyboard focus on the main button (or the first one) so Enter/Space works straight away.
        const buttons=dialogRef.current?.querySelectorAll(".modal-actions button");
        const primary=dialogRef.current?.querySelector(".modal-actions .modal-button-primary");
        (primary||buttons?.[0])?.focus();

        // Escape closes the dialog.
        function handleKey(e){
            if(e.key==="Escape"){
                onClose?.();
            }
        }
        document.addEventListener("keydown",handleKey);
        return ()=>document.removeEventListener("keydown",handleKey);
    },[open,onClose]);

    if(!open){
        return null;
    }

    return (
        <div className="modal-backdrop" onMouseDown={(e)=>{
            // Only a click on the dark backdrop itself closes the dialog, not clicks inside it.
            if(e.target===e.currentTarget){
                onClose?.();
            }
        }}>
            <div className="modal" role="dialog" aria-modal="true" aria-labelledby={titleId} ref={dialogRef}>
                <h2 id={titleId} className="modal-title">{title}</h2>
                <div className="modal-body">{children}</div>
                {actions.length>0&&(
                    <div className="modal-actions">
                        {actions.map((action)=>(
                            <button
                                key={action.label}
                                type="button"
                                className={action.variant==="primary"?"modal-button-primary":"modal-button-secondary"}
                                onClick={action.onClick}
                            >
                                {action.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
