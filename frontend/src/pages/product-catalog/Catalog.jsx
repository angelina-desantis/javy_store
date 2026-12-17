import {useState,useEffect} from "react";
import {useSearchParams} from "react-router-dom";
import authClient from "../../api/auth/authClient.js";
import CustTopbar from "../../components/topbar/CustTopbar";
import GameCard from "../../components/game-card/GameCard.jsx";
import "./Catalog.css";

// How many games to show per page.
const GAMES_PER_PAGE=12;

// Sort choices, sent to the backend as Spring's sort parameter.
const SORTS=[
    {key:"name",label:"Name: A to Z",sort:"game.name,asc"},
    {key:"name-desc",label:"Name: Z to A",sort:"game.name,desc"},
    {key:"price",label:"Price: low to high",sort:"price,asc"},
    {key:"price-desc",label:"Price: high to low",sort:"price,desc"},
    {key:"newest",label:"Newest releases",sort:"game.firstReleaseDate,desc"}
];

// Filters kept in the address bar (so Back, refresh and shared links keep them).
const FILTER_KEYS=["query","genre","platform","theme","minPrice","maxPrice","inStock"];

/* Turn a catalog item from the backend into what a GameCard shows */
function toGame(item){
    return {
        id:item.catalogId,
        name:item.gameName,
        imageUrl:item.imageUrl,
        firstReleaseDate:item.firstReleaseDate,
        averageRating:item.averageRating,
        price:Number(item.price),
        quantity:item.quantity
    };
}

export function Catalog({addToCart}){
    const [searchParams,setSearchParams]=useSearchParams();

    // Current filters, read from the address bar.
    const query=searchParams.get("query")||"";
    const genre=searchParams.get("genre")||"";
    const platform=searchParams.get("platform")||"";
    const theme=searchParams.get("theme")||"";
    const minPrice=searchParams.get("minPrice")||"";
    const maxPrice=searchParams.get("maxPrice")||"";
    const inStock=searchParams.get("inStock")==="true";
    const sortKey=searchParams.get("sort")||"name";
    const page=Math.max(0,Number(searchParams.get("page"))||0);

    // What's typed in the search box; it updates the address bar after a short pause.
    const [searchText,setSearchText]=useState(query);
    const [searchedQuery,setSearchedQuery]=useState(query);
    // Prices are applied when the field loses focus or Enter is pressed, not on every keystroke.
    const [minPriceText,setMinPriceText]=useState(minPrice);
    const [maxPriceText,setMaxPriceText]=useState(maxPrice);
    const [shownPrices,setShownPrices]=useState({minPrice,maxPrice});

    const [options,setOptions]=useState({genres:[],platforms:[],themes:[],minPrice:null,maxPrice:null});
    const [result,setResult]=useState(null);
    const [loading,setLoading]=useState(true);
    const [error,setError]=useState("");
    // Filters panel open on small screens.
    const [filtersOpen,setFiltersOpen]=useState(false);

    // When the address bar changes from outside the box (Back button, Clear all), show that in the inputs.
    if(query!==searchedQuery){
        setSearchedQuery(query);
        setSearchText(query);
    }
    if(minPrice!==shownPrices.minPrice||maxPrice!==shownPrices.maxPrice){
        setShownPrices({minPrice,maxPrice});
        setMinPriceText(minPrice);
        setMaxPriceText(maxPrice);
    }

    /* Change some filters, going back to the first page; empty values are removed from the address bar */
    function updateFilters(changes,{keepPage=false}={}){
        setSearchParams((prev)=>{
            const next=new URLSearchParams(prev);
            Object.entries(changes).forEach(([key,value])=>{
                if(value===""||value===null||value===undefined||value===false){
                    next.delete(key);
                }else{
                    next.set(key,String(value));
                }
            });
            if(!keepPage){
                next.delete("page");
            }
            return next;
        });
    }

    function goToPage(p){
        updateFilters({page:p>0?p:""},{keepPage:true});
        window.scrollTo({top:0,behavior:"smooth"});
    }

    function clearFilters(){
        setSearchParams((prev)=>{
            const next=new URLSearchParams(prev);
            FILTER_KEYS.forEach((key)=>next.delete(key));
            next.delete("page");
            return next;
        });
    }

    function applyPrices(){
        updateFilters({minPrice:minPriceText.trim(),maxPrice:maxPriceText.trim()});
    }

    // Search after the customer stops typing for a moment.
    useEffect(()=>{
        if(searchText.trim()===query){
            return;
        }
        const timer=setTimeout(()=>{
            setSearchedQuery(searchText.trim());
            updateFilters({query:searchText.trim()});
        },350);
        return ()=>clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    },[searchText]);

    // Load the genres, platforms, themes and price range to choose from.
    useEffect(()=>{
        authClient.get("catalog/filter-options")
            .then((res)=>{
                // Keep empty lists if the response is missing any of them, so the dropdowns never break the page.
                const data=res.data?.data||{};
                setOptions({
                    genres:Array.isArray(data.genres)?data.genres:[],
                    platforms:Array.isArray(data.platforms)?data.platforms:[],
                    themes:Array.isArray(data.themes)?data.themes:[],
                    minPrice:data.minPrice??null,
                    maxPrice:data.maxPrice??null
                });
            })
            .catch((err)=>console.log(err));
    },[]);

    // Load the games matching the filters.
    useEffect(()=>{
        let ignore=false;
        const sort=(SORTS.find((s)=>s.key===sortKey)||SORTS[0]).sort;

        async function loadGames(){
            setLoading(true);
            try{
                const res=await authClient.get("catalog/filter",{
                    params:{
                        gameName:query||undefined,
                        genre:genre||undefined,
                        platform:platform||undefined,
                        theme:theme||undefined,
                        minPrice:minPrice||undefined,
                        maxPrice:maxPrice||undefined,
                        minQuantity:inStock?1:undefined,
                        sort,
                        page,
                        size:GAMES_PER_PAGE
                    }
                });
                if(!ignore){
                    setResult(res.data.data);
                    setError("");
                }
            }catch(err){
                if(!ignore){
                    console.log(err);
                    setError(err.response?.data?.message||"Couldn't load the catalog. Please try again.");
                }
            }
            if(!ignore){
                setLoading(false);
            }
        }
        loadGames();

        return ()=>{
            ignore=true;
        };
    },[query,genre,platform,theme,minPrice,maxPrice,inStock,sortKey,page]);

    const games=(result?.content||[]).map(toGame);
    const total=result?.totalElements||0;
    const totalPages=result?.totalPages||0;
    const activeCount=[genre,platform,theme,minPrice||maxPrice,inStock].filter(Boolean).length;

    // Chips for the filters in use, each with a button to remove it.
    const chips=[
        query&&{key:"query",label:"“"+query+"”",clear:{query:""}},
        genre&&{key:"genre",label:genre,clear:{genre:""}},
        platform&&{key:"platform",label:platform,clear:{platform:""}},
        theme&&{key:"theme",label:theme,clear:{theme:""}},
        (minPrice||maxPrice)&&{key:"price",label:minPrice&&maxPrice?"$"+minPrice+" – $"+maxPrice:minPrice?"From $"+minPrice:"Up to $"+maxPrice,clear:{minPrice:"",maxPrice:""}},
        inStock&&{key:"inStock",label:"In stock",clear:{inStock:""}}
    ].filter(Boolean);

    const firstShown=page*GAMES_PER_PAGE+1;
    const lastShown=page*GAMES_PER_PAGE+games.length;

    return (
        <div className="cust-layout">
            <CustTopbar/>
            <main className="catalog-page">
                <div className="catalog-header">
                    <h1>Game Catalog</h1>
                    <input
                        type="search"
                        className="catalog-search"
                        placeholder="Search games..."
                        value={searchText}
                        onChange={(e)=>setSearchText(e.target.value)}
                        aria-label="Search games"
                    />
                </div>

                <div className="catalog-body">
                    {/* Filters */}
                    <aside className={filtersOpen?"catalog-filters open":"catalog-filters"} aria-label="Filters">
                        <div className="catalog-filters-header">
                            <h2>Filters</h2>
                            {(activeCount>0||query)&&(
                                <button type="button" className="catalog-link" onClick={clearFilters}>Clear all</button>
                            )}
                        </div>

                        <label className="catalog-filter">
                            <span>Genre</span>
                            <select value={genre} onChange={(e)=>updateFilters({genre:e.target.value})}>
                                <option value="">All genres</option>
                                {options.genres.map((name)=><option key={name} value={name}>{name}</option>)}
                            </select>
                        </label>

                        <label className="catalog-filter">
                            <span>Platform</span>
                            <select value={platform} onChange={(e)=>updateFilters({platform:e.target.value})}>
                                <option value="">All platforms</option>
                                {options.platforms.map((name)=><option key={name} value={name}>{name}</option>)}
                            </select>
                        </label>

                        <label className="catalog-filter">
                            <span>Theme</span>
                            <select value={theme} onChange={(e)=>updateFilters({theme:e.target.value})}>
                                <option value="">All themes</option>
                                {options.themes.map((name)=><option key={name} value={name}>{name}</option>)}
                            </select>
                        </label>

                        <fieldset className="catalog-filter">
                            <legend>Price</legend>
                            <div className="catalog-price">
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

                        <label className="catalog-check">
                            <input type="checkbox" checked={inStock} onChange={(e)=>updateFilters({inStock:e.target.checked})}/>
                            <span>In stock only</span>
                        </label>
                    </aside>

                    {/* Results */}
                    <section className="catalog-results" aria-label="Games">
                        <div className="catalog-toolbar">
                            <button type="button" className="catalog-filters-toggle" onClick={()=>setFiltersOpen(!filtersOpen)} aria-expanded={filtersOpen}>
                                Filters{activeCount>0?" ("+activeCount+")":""}
                            </button>
                            <p className="catalog-count" aria-live="polite">
                                {result&&total>0?"Showing "+firstShown+"–"+lastShown+" of "+total+" games":""}
                            </p>
                            <label className="catalog-sort">
                                <span>Sort by</span>
                                <select value={sortKey} onChange={(e)=>updateFilters({sort:e.target.value==="name"?"":e.target.value})}>
                                    {SORTS.map((s)=><option key={s.key} value={s.key}>{s.label}</option>)}
                                </select>
                            </label>
                        </div>

                        {chips.length>0&&(
                            <div className="catalog-chips">
                                {chips.map((chip)=>(
                                    <button key={chip.key} type="button" className="catalog-chip" onClick={()=>updateFilters(chip.clear)} aria-label={"Remove filter "+chip.label}>
                                        {chip.label} <span aria-hidden="true">×</span>
                                    </button>
                                ))}
                            </div>
                        )}

                        {error!==""&&<p className="catalog-message">{error}</p>}
                        {error===""&&!result&&loading&&<p className="catalog-message">Loading games...</p>}

                        {result&&error===""&&(games.length===0?(
                            <div className="catalog-empty">
                                <p>No games match your filters.</p>
                                {(activeCount>0||query)&&<button type="button" onClick={clearFilters}>Clear all filters</button>}
                            </div>
                        ):(
                            <div className={loading?"game-grid refreshing":"game-grid"}>
                                {games.map((game)=><GameCard key={game.id} game={game} addToCart={addToCart}/>)}
                            </div>
                        ))}

                        {totalPages>1&&(
                            <nav className="catalog-pagination" aria-label="Pages">
                                <button type="button" onClick={()=>goToPage(page-1)} disabled={page===0}>← Previous</button>
                                <span>Page {page+1} of {totalPages}</span>
                                <button type="button" onClick={()=>goToPage(page+1)} disabled={page>=totalPages-1}>Next →</button>
                            </nav>
                        )}
                    </section>
                </div>
            </main>
        </div>
    );
}
