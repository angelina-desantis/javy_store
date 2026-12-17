import {useState,useLayoutEffect,useRef} from "react";
import "./charts.css";

const HEIGHT=280;
const MARGIN={top:16,right:16,bottom:30,left:60};
const MAX_X_LABELS=7;

/* Round the top of the y-axis up to a clean number and split it into about 4 ticks */
function niceTicks(max){
    if(max<=0){
        return {top:1,ticks:[0,1]};
    }
    const rough=max/4;
    const magnitude=Math.pow(10,Math.floor(Math.log10(rough)));
    const step=[1,2,2.5,5,10].map((m)=>m*magnitude).find((s)=>s>=rough);
    const top=Math.ceil(max/step)*step;
    const ticks=[];
    for(let v=0;v<=top+step/2;v+=step){
        ticks.push(v);
    }
    return {top,ticks};
}

/* Single-series area chart for a value over time, with a crosshair tooltip.

   Props:
   - points: [{label, title, value, details}] oldest first, evenly spaced
     (label: short axis text, e.g. "Dec 5"; title: tooltip heading, defaults to label; details: extra tooltip lines)
   - formatValue: formats a value for the tooltip (e.g. money)
   - formatTick: formats y-axis ticks (e.g. compact money)
   - valueLabel: what the value is, shown in the tooltip (e.g. "sales")
   - ariaLabel: description of the chart for screen readers

   Hover (or focus and use ← →) to read a period; the same numbers belong in a table view next to the chart. */
export default function AreaChart({points,formatValue,formatTick,valueLabel,ariaLabel}){
    const wrapRef=useRef(null);
    const [width,setWidth]=useState(0);
    const [active,setActive]=useState(null);

    // Follow the width of the card the chart sits in.
    useLayoutEffect(()=>{
        const el=wrapRef.current;
        if(!el){
            return;
        }
        // Measure once straight away, then again whenever the card changes size.
        const measure=()=>setWidth(el.getBoundingClientRect().width);
        measure();
        const observer=new ResizeObserver(measure);
        observer.observe(el);
        return ()=>observer.disconnect();
    },[]);

    const count=points.length;
    const plotW=Math.max(0,width-MARGIN.left-MARGIN.right);
    const plotH=HEIGHT-MARGIN.top-MARGIN.bottom;
    const {top,ticks}=niceTicks(Math.max(0,...points.map((p)=>p.value)));

    const x=(i)=>MARGIN.left+(count<=1?plotW/2:(i/(count-1))*plotW);
    const y=(v)=>MARGIN.top+plotH-(v/top)*plotH;
    const baseline=y(0);

    const line=points.map((p,i)=>(i===0?"M":"L")+x(i).toFixed(1)+","+y(p.value).toFixed(1)).join(" ");
    const area=count>1?line+" L"+x(count-1).toFixed(1)+","+baseline+" L"+x(0).toFixed(1)+","+baseline+" Z":"";

    // Show at most MAX_X_LABELS period labels, evenly spread, always including the last one.
    const labelEvery=Math.max(1,Math.ceil(count/MAX_X_LABELS));
    const xLabels=points.map((p,i)=>i).filter((i)=>(count-1-i)%labelEvery===0);

    // Snap the crosshair to the period nearest the pointer.
    function handlePointer(e){
        if(count===0){
            return;
        }
        const rect=e.currentTarget.getBoundingClientRect();
        const px=e.clientX-rect.left;
        const i=count<=1?0:Math.round(((px-MARGIN.left)/plotW)*(count-1));
        setActive(Math.min(count-1,Math.max(0,i)));
    }

    function handleKey(e){
        if(count===0){
            return;
        }
        if(e.key==="ArrowRight"){
            e.preventDefault();
            setActive((i)=>(i===null?count-1:Math.min(count-1,i+1)));
        }else if(e.key==="ArrowLeft"){
            e.preventDefault();
            setActive((i)=>(i===null?count-1:Math.max(0,i-1)));
        }else if(e.key==="Home"){
            setActive(0);
        }else if(e.key==="End"){
            setActive(count-1);
        }
    }

    const point=active!==null?points[active]:null;
    // Keep the tooltip inside the chart: flip it to the left of the crosshair on the right half.
    const tooltipLeft=point?(x(active)>width/2?x(active)-12:x(active)+12):0;

    return (
        <div className="chart" ref={wrapRef}>
            {width>0&&(
                <svg
                    width={width}
                    height={HEIGHT}
                    role="img"
                    aria-label={ariaLabel}
                    tabIndex={0}
                    onPointerMove={handlePointer}
                    onPointerLeave={()=>setActive(null)}
                    onFocus={()=>setActive((i)=>(i===null&&count>0?count-1:i))}
                    onBlur={()=>setActive(null)}
                    onKeyDown={handleKey}
                >
                    {/* Gridlines and y-axis values */}
                    {ticks.map((t)=>(
                        <g key={t}>
                            <line x1={MARGIN.left} x2={MARGIN.left+plotW} y1={y(t)} y2={y(t)} stroke={t===0?"var(--chart-axis)":"var(--chart-grid)"} strokeWidth="1"/>
                            <text className="chart-tick" x={MARGIN.left-10} y={y(t)} textAnchor="end" dominantBaseline="middle">{formatTick(t)}</text>
                        </g>
                    ))}

                    {/* Period labels along the bottom */}
                    {xLabels.map((i)=>(
                        <text key={i} className="chart-tick" x={x(i)} y={HEIGHT-8} textAnchor={count>1&&i===count-1?"end":count>1&&i===0?"start":"middle"}>
                            {points[i].label}
                        </text>
                    ))}

                    {/* The data: a light wash under a 2px line */}
                    {area&&<path d={area} fill="var(--chart-area)"/>}
                    {count>1&&<path d={line} fill="none" stroke="var(--chart-mark)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"/>}

                    {/* Last period marked with a dot (ringed in the card colour) */}
                    {count>0&&active===null&&(
                        <circle cx={x(count-1)} cy={y(points[count-1].value)} r="4" fill="var(--chart-mark)" stroke="var(--chart-surface)" strokeWidth="2"/>
                    )}

                    {/* Crosshair and the hovered period */}
                    {point&&(
                        <g>
                            <line x1={x(active)} x2={x(active)} y1={MARGIN.top} y2={baseline} stroke="var(--text)" strokeWidth="1" opacity="0.6"/>
                            <circle cx={x(active)} cy={y(point.value)} r="5" fill="var(--chart-mark)" stroke="var(--chart-surface)" strokeWidth="2"/>
                        </g>
                    )}

                    {/* Whole plot is the hover target */}
                    <rect x={MARGIN.left-8} y={MARGIN.top} width={plotW+16} height={plotH} fill="transparent"/>
                </svg>
            )}

            {point&&(
                <div
                    className="chart-tooltip"
                    style={{left:tooltipLeft,top:MARGIN.top,transform:x(active)>width/2?"translateX(-100%)":"none"}}
                    aria-live="polite"
                >
                    <div className="chart-tooltip-title">{point.title||point.label}</div>
                    <div className="chart-tooltip-value">
                        <span className="chart-tooltip-key"/>
                        {formatValue(point.value)} {valueLabel}
                    </div>
                    {(point.details||[]).map((d)=><div key={d} className="chart-tooltip-detail">{d}</div>)}
                </div>
            )}
        </div>
    );
}
