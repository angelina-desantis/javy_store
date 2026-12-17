import {useState,useEffect,useRef} from "react";
import {createPortal} from "react-dom";
import "./ImageCarousel.css";

/* Full screen slideshow for screenshots */
export default function ImageCarousel({images,startIndex=0,onClose}){
    const [index,setIndex]=useState(startIndex);
    const closeRef=useRef(null);
    const count=images.length;

    //Keep the latest onClose
    const onCloseRef=useRef(onClose);
    useEffect(()=>{
        onCloseRef.current=onClose;
    },[onClose]);

    function showPrevious(){
        setIndex((i)=>(i-1+count)%count);
    }

    function showNext(){
        setIndex((i)=>(i+1)%count);
    }

    useEffect(()=>{
        //Remember what was focused before opening
        const previouslyFocused=document.activeElement;
        closeRef.current?.focus();

        //Stop the page from scrolling
        const previousOverflow=document.body.style.overflow;
        document.body.style.overflow="hidden";

        function handleKey(e){
            if(e.key==="Escape"){
                onCloseRef.current();
            }else if(e.key==="ArrowLeft"){
                setIndex((i)=>(i-1+count)%count);
            }else if(e.key==="ArrowRight"){
                setIndex((i)=>(i+1)%count);
            }
        }
        document.addEventListener("keydown",handleKey);

        return ()=>{
            document.removeEventListener("keydown",handleKey);
            document.body.style.overflow=previousOverflow;
            previouslyFocused?.focus?.();
        };
    },[count]);

    if(count===0){
        return null;
    }

    const image=images[index];

    //Put the slideshow at the end of body so it's on top
    return createPortal(
        <div
            className="carousel-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="Image slideshow"
            onMouseDown={(e)=>{
                //Close when clicking the background
                if(e.target===e.currentTarget){
                    onClose();
                }
            }}
        >
            <button type="button" className="carousel-close" onClick={onClose} aria-label="Close slideshow" ref={closeRef}>
                ×
            </button>

            {count>1&&(
                <button type="button" className="carousel-nav carousel-prev" onClick={showPrevious} aria-label="Previous image">
                    ‹
                </button>
            )}

            <figure className="carousel-figure">
                <img className="carousel-image" src={image.src} alt={image.alt||""}/>
                {count>1&&(
                    <figcaption className="carousel-counter" aria-live="polite">
                        {index+1} / {count}
                    </figcaption>
                )}
            </figure>

            {count>1&&(
                <button type="button" className="carousel-nav carousel-next" onClick={showNext} aria-label="Next image">
                    ›
                </button>
            )}

            {count>1&&(
                <div className="carousel-dots">
                    {images.map((img,i)=>(
                        <button
                            key={img.src}
                            type="button"
                            className={i===index?"carousel-dot active":"carousel-dot"}
                            onClick={()=>setIndex(i)}
                            aria-label={"Show image "+(i+1)}
                            aria-current={i===index?"true":undefined}
                        />
                    ))}
                </div>
            )}
        </div>,
        document.body
    );
}
