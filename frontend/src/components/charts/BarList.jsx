import {useState} from "react";
import "./charts.css";

/* Horizontal bar chart */
export default function BarList({rows,formatValue,ariaLabel}){
    const [active,setActive]=useState(null);
    const max=Math.max(0,...rows.map((r)=>r.value));

    return (
        <ul className="bar-list chart" aria-label={ariaLabel}>
            {rows.map((row)=>(
                <li
                    key={row.key}
                    className="bar-list-row"
                    tabIndex={0}
                    onPointerEnter={()=>setActive(row.key)}
                    onPointerLeave={()=>setActive(null)}
                    onFocus={()=>setActive(row.key)}
                    onBlur={()=>setActive(null)}
                >
                    <span className="bar-list-name" title={row.name}>{row.name}</span>
                    <span className="bar-list-track" aria-hidden="true">
                        {row.value>0&&<span className="bar-list-bar" style={{display:"block",width:(row.value/max*100)+"%"}}/>}
                    </span>
                    <span className="bar-list-value">{formatValue(row.value)}</span>

                    {active===row.key&&row.details&&row.details.length>0&&(
                        <div className="chart-tooltip" role="tooltip">
                            <div className="chart-tooltip-title">{row.name}</div>
                            <div className="chart-tooltip-value">
                                <span className="chart-tooltip-key"/>
                                {formatValue(row.value)}
                            </div>
                            {row.details.map((d)=><div key={d} className="chart-tooltip-detail">{d}</div>)}
                        </div>
                    )}
                </li>
            ))}
        </ul>
    );
}
