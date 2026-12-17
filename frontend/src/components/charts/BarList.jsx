import {useState} from "react";
import "./charts.css";

/* Horizontal bars, one per row: name, bar, value. All bars share one scale from zero.
   Use it ranked (largest first) to compare parts, or in a natural order (e.g. order statuses).

   Props:
   - rows: [{key, name, value, details}] in display order (details: extra tooltip lines)
   - formatValue: formats the value printed at the end of each bar
   - ariaLabel: description of the list for screen readers

   Hovering or focusing a row shows its details in a tooltip. */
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
