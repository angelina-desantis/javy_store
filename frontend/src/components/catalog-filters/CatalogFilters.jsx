import {useState} from "react";
import {STOCK_OPTIONS,STATUS_OPTIONS,countFilters} from "../../utils/catalogFilters.js";
import "./CatalogFilters.css";

/* Filter panel for the catalog, used by the customer catalog and the admin Games page */
export function CatalogFilters({filters,options,onChange,onClear,admin=false,layout="sidebar",open=false}){
    //Prices update when you leave the box or press Enter
    const [minPriceText,setMinPriceText]=useState(filters.minPrice);
    const [maxPriceText,setMaxPriceText]=useState(filters.maxPrice);
    const [shownPrices,setShownPrices]=useState({minPrice:filters.minPrice,maxPrice:filters.maxPrice});

    //Update the price boxes when the filters change from outside
    if(filters.minPrice!==shownPrices.minPrice||filters.maxPrice!==shownPrices.maxPrice){
        setShownPrices({minPrice:filters.minPrice,maxPrice:filters.maxPrice});
        setMinPriceText(filters.minPrice);
        setMaxPriceText(filters.maxPrice);
    }

    function applyPrices(){
        if(minPriceText.trim()!==filters.minPrice||maxPriceText.trim()!==filters.maxPrice){
            onChange({minPrice:minPriceText.trim(),maxPrice:maxPriceText.trim()});
        }
    }

    const classes=["filters",layout];
    if(open){
        classes.push("open");
    }

    return (
        <aside className={classes.join(" ")} aria-label="Filters">
            {layout==="sidebar"&&(
                <div className="filters-header">
                    <h2>Filters</h2>
                    {countFilters(filters)>0&&<button type="button" className="filters-link" onClick={onClear}>Clear all</button>}
                </div>
            )}

            <label className="filters-field">
                <span>Genre</span>
                <select value={filters.genre} onChange={(e)=>onChange({genre:e.target.value})}>
                    <option value="">All genres</option>
                    {options.genres.map((name)=><option key={name} value={name}>{name}</option>)}
                </select>
            </label>

            <label className="filters-field">
                <span>Platform</span>
                <select value={filters.platform} onChange={(e)=>onChange({platform:e.target.value})}>
                    <option value="">All platforms</option>
                    {options.platforms.map((name)=><option key={name} value={name}>{name}</option>)}
                </select>
            </label>

            <label className="filters-field">
                <span>Theme</span>
                <select value={filters.theme} onChange={(e)=>onChange({theme:e.target.value})}>
                    <option value="">All themes</option>
                    {options.themes.map((name)=><option key={name} value={name}>{name}</option>)}
                </select>
            </label>

            <fieldset className="filters-field">
                <legend>Price</legend>
                <div className="filters-price">
                    <input
                        type="number"
                        min="0"
                        step="0.01"
                        inputMode="decimal"
                        placeholder={options.minPrice!=null?"$"+Math.floor(options.minPrice):"Min"}
                        value={minPriceText}
                        onChange={(e)=>setMinPriceText(e.target.value)}
                        onBlur={applyPrices}
                        onKeyDown={(e)=>e.key==="Enter"&&applyPrices()}
                        aria-label="Minimum price"
                    />
                    <span aria-hidden="true">–</span>
                    <input
                        type="number"
                        min="0"
                        step="0.01"
                        inputMode="decimal"
                        placeholder={options.maxPrice!=null?"$"+Math.ceil(options.maxPrice):"Max"}
                        value={maxPriceText}
                        onChange={(e)=>setMaxPriceText(e.target.value)}
                        onBlur={applyPrices}
                        onKeyDown={(e)=>e.key==="Enter"&&applyPrices()}
                        aria-label="Maximum price"
                    />
                </div>
            </fieldset>

            {admin?(
                <>
                    <label className="filters-field">
                        <span>Stock</span>
                        <select value={filters.stock} onChange={(e)=>onChange({stock:e.target.value})}>
                            <option value="">All stock levels</option>
                            {STOCK_OPTIONS.map((o)=><option key={o.value} value={o.value}>{o.label}</option>)}
                        </select>
                    </label>
                    <label className="filters-field">
                        <span>Status</span>
                        <select value={filters.status} onChange={(e)=>onChange({status:e.target.value})}>
                            <option value="">Active and inactive</option>
                            {STATUS_OPTIONS.map((o)=><option key={o.value} value={o.value}>{o.label}</option>)}
                        </select>
                    </label>
                </>
            ):(
                <label className="filters-check">
                    <input type="checkbox" checked={filters.stock==="in"} onChange={(e)=>onChange({stock:e.target.checked?"in":""})}/>
                    <span>In stock only</span>
                </label>
            )}

            {layout==="bar"&&countFilters(filters)>0&&(
                <button type="button" className="filters-link" onClick={onClear}>Clear all</button>
            )}
        </aside>
    );
}

/* Removable chips for the filters being used */
export function FilterChips({chips,onRemove}){
    if(chips.length===0){
        return null;
    }
    return (
        <div className="filter-chips">
            {chips.map((chip)=>(
                <button key={chip.key} type="button" className="filter-chip" onClick={()=>onRemove(chip.clear)} aria-label={"Remove filter "+chip.label}>
                    {chip.label} <span aria-hidden="true">×</span>
                </button>
            ))}
        </div>
    );
}
