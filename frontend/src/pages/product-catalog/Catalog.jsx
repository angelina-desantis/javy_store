import {useState,useEffect} from "react";
import {useSearchParams} from "react-router-dom";
import authClient from "../../api/auth/authClient.js";
import CustTopbar from "../../components/topbar/CustTopbar";
import GameCard from "../../components/game-card/GameCard.jsx";
import {CatalogFilters,FilterChips} from "../../components/catalog-filters/CatalogFilters.jsx";
import {SORTS,filterParams,countFilters,filterChips} from "../../utils/catalogFilters.js";
import "./Catalog.css";

//Games per page
const GAMES_PER_PAGE=12;

//Filters saved in the url
const FILTER_KEYS=["query","genre","platform","theme","minPrice","maxPrice","stock"];

/* Convert a catalog item for the game card */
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

    //Get the filters from the url
    const query=searchParams.get("query")||"";
    const genre=searchParams.get("genre")||"";
    const platform=searchParams.get("platform")||"";
    const theme=searchParams.get("theme")||"";
    const minPrice=searchParams.get("minPrice")||"";
    const maxPrice=searchParams.get("maxPrice")||"";
    const stock=searchParams.get("stock")==="in"?"in":"";
    const filters={genre,platform,theme,minPrice,maxPrice,stock,status:""};
    const sortKey=searchParams.get("sort")||"name";
    const page=Math.max(0,Number(searchParams.get("page"))||0);

    //Search box text
    const [searchText,setSearchText]=useState(query);
    const [searchedQuery,setSearchedQuery]=useState(query);

    const [options,setOptions]=useState({genres:[],platforms:[],themes:[],minPrice:null,maxPrice:null});
    const [result,setResult]=useState(null);
    const [loading,setLoading]=useState(true);
    const [error,setError]=useState("");
    //Filters open on small screens
    const [filtersOpen,setFiltersOpen]=useState(false);

    //Update the inputs when the url changes
    if(query!==searchedQuery){
        setSearchedQuery(query);
        setSearchText(query);
    }

    /* Change filters and go back to page 1 */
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

    //Search after typing stops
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

    //Load the filter options
    useEffect(()=>{
        authClient.get("catalog/filter-options")
            .then((res)=>{
                //Use empty lists if something is missing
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

    //Load the games
    useEffect(()=>{
        let ignore=false;
        const sort=(SORTS.find((s)=>s.key===sortKey)||SORTS[0]).sort;

        async function loadGames(){
            setLoading(true);
            try{
                const res=await authClient.get("catalog/filter",{
                    params:{
                        ...filterParams({genre,platform,theme,minPrice,maxPrice,stock}),
                        gameName:query||undefined,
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
    },[query,genre,platform,theme,minPrice,maxPrice,stock,sortKey,page]);

    const games=(result?.content||[]).map(toGame);
    const total=result?.totalElements||0;
    const totalPages=result?.totalPages||0;
    const activeCount=countFilters(filters);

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
                    <CatalogFilters filters={filters} options={options} onChange={updateFilters} onClear={clearFilters} open={filtersOpen}/>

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

                        <FilterChips chips={filterChips(filters,query)} onRemove={updateFilters}/>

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
