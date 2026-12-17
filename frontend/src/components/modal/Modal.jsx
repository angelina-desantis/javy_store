import {useEffect,useId,useRef} from "react";
import "./Modal.css";

/* Popup used instead of alert() and confirm() */
export default function Modal({open,title,children,actions=[],onClose}){
    const titleId=useId();
    const dialogRef=useRef(null);

    useEffect(()=>{
        if(!open){
            return;
        }
        //Focus the main button
        const buttons=dialogRef.current?.querySelectorAll(".modal-actions button");
        const primary=dialogRef.current?.querySelector(".modal-actions .modal-button-primary");
        (primary||buttons?.[0])?.focus();

        //Escape closes the popup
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
            //Close when clicking the background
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
