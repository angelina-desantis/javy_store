import {useState,useEffect} from "react";
import "./AdminGames.css";
import authClient from "../../../api/auth/authClient.js";
import {useLocalStorage} from "../../../hooks/useLocalStorage.js";
import {releaseYear,formatRating} from "../../../utils/games.js";
import {CatalogFilters,FilterChips} from "../../../components/catalog-filters/CatalogFilters.jsx";
import {EMPTY_FILTERS,ADMIN_SORTS,filterParams,filterChips} from "../../../utils/catalogFilters.js";

//Games per page
const GAMES_PER_PAGE=15;

//Wait before searching
const SEARCH_DELAY_MS=300;

/* Convert a catalog item for the admin pages */
function toGame(item){
  return {
    id:item.catalogId,
    gameId:item.gameId,
    name:item.gameName,
    price:Number(item.price),
    stock:item.quantity,
    description:item.summary,
    isActive:item.isActive,
    imageUrl:item.imageUrl,
    firstReleaseDate:item.firstReleaseDate,
    averageRating:item.averageRating
  };
}

//Catalog list with search and stock totals
function AdminGames({onAddGame,onEditGame}){
  const [token]=useLocalStorage("token",null);
  const [search,setSearch]=useState("");
  const [query,setQuery]=useState("");
  const [page,setPage]=useState(0);
  const [games,setGames]=useState([]);
  const [totalPages,setTotalPages]=useState(0);
  const [totalMatches,setTotalMatches]=useState(0);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [stats,setStats]=useState(null);
  const [filters,setFilters]=useState(EMPTY_FILTERS);
  const [sortKey,setSortKey]=useState("name");
  const [options,setOptions]=useState({genres:[],platforms:[],themes:[],minPrice:null,maxPrice:null});

  //Change filters and go back to page 1
  function updateFilters(changes){
    //The search chip clears the search box
    if("query" in changes){
      setSearch("");
    }
    const rest={...changes};
    delete rest.query;
    setFilters((prev)=>({...prev,...rest}));
    setPage(0);
  }

  function clearFilters(){
    setFilters(EMPTY_FILTERS);
    setPage(0);
  }

  //Load the filter options (includes inactive games)
  useEffect(()=>{
    if(!token){
      return;
    }
    authClient.get("admin/catalog/filter-options",{headers:{Authorization:`Bearer ${token}`}})
      .then((res)=>{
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
  },[token]);

  //Search after typing stops
  useEffect(()=>{
    const timer=setTimeout(()=>{
      setQuery(search.trim());
      setPage(0);
    },SEARCH_DELAY_MS);
    return ()=>clearTimeout(timer);
  },[search]);

  //Load one page of games
  useEffect(()=>{
    //Ignore old responses
    let ignore=false;

    async function loadGames(){
      if(!token){
        setError("Please log in with an admin account.");
        setLoading(false);
        return;
      }
      setLoading(true);

      const sort=(ADMIN_SORTS.find((s)=>s.key===sortKey)||ADMIN_SORTS[0]).sort;
      const params={...filterParams(filters),sort:sort,page:page,size:GAMES_PER_PAGE};
      if(query!==""){
        params.gameName=query;
      }

      try{
        const res=await authClient.get("admin/catalog/filter",{
          params:params,
          headers:{Authorization:`Bearer ${token}`}
        });
        if(ignore){
          return;
        }
        const data=res.data.data;
        setGames(data.content.map(toGame));
        setTotalPages(data.totalPages);
        setTotalMatches(data.totalElements);
        setError("");
      }catch(err){
        if(ignore){
          return;
        }
        console.log(err);
        setGames([]);
        setTotalPages(0);
        setTotalMatches(0);
        setError(err.response?.data?.message||"Failed to load games.");
      }
      setLoading(false);
    }
    loadGames();

    return ()=>{
      ignore=true;
    };
  },[token,query,page,filters,sortKey]);

  //Load the stock totals
  useEffect(()=>{
    let ignore=false;

    async function loadStats(){
      if(!token){
        return;
      }
      const count=async(filters)=>{
        const res=await authClient.get("admin/catalog/filter",{
          params:{...filters,page:0,size:1},
          headers:{Authorization:`Bearer ${token}`}
        });
        return res.data.data.totalElements;
      };
      try{
        const [total,inStock,outOfStock]=await Promise.all([
          count({}),
          count({minQuantity:1}),
          count({maxQuantity:0})
        ]);
        if(!ignore){
          setStats({total,inStock,outOfStock});
        }
      }catch(err){
        console.log(err);
      }
    }
    loadStats();

    return ()=>{
      ignore=true;
    };
  },[token]);

  const firstShown=page*GAMES_PER_PAGE+1;
  const lastShown=page*GAMES_PER_PAGE+games.length;

  return (
    <main className="admin-games">
      <div className="games-header">
        <div>
          <h1>Game Inventory</h1>
          <p>Manage your games, prices and stock.</p>
        </div>
        <button className="add-game-btn" onClick={onAddGame}>
          + Add Game
        </button>
      </div>

      <div className="games-stats">
        <div className="games-stat-card">
          <p>Total Games</p>
          <h2>{stats?stats.total:"..."}</h2>
        </div>
        <div className="games-stat-card">
          <p>In Stock</p>
          <h2>{stats?stats.inStock:"..."}</h2>
        </div>
        <div className="games-stat-card">
          <p>Out of Stock</p>
          <h2>{stats?stats.outOfStock:"..."}</h2>
        </div>
      </div>

      <div className="games-table-box">
        <h2>All Games</h2>

        <div className="games-filters">
          <input type="text" placeholder="Search games..." value={search} onChange={(e)=>setSearch(e.target.value)}/>
          <label className="games-sort">
            <span>Sort by</span>
            <select value={sortKey} onChange={(e)=>{setSortKey(e.target.value);setPage(0);}}>
              {ADMIN_SORTS.map((s)=><option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
          </label>
        </div>

        <CatalogFilters filters={filters} options={options} onChange={updateFilters} onClear={clearFilters} admin layout="bar"/>
        <FilterChips chips={filterChips(filters,query)} onRemove={updateFilters}/>

        {!loading&&error===""&&<p className="games-count">{totalMatches} {totalMatches===1?"game":"games"} found</p>}

        {error!==""&&<p>{error}</p>}

        {error===""&&(
          <>
            <table className="games-table">
              <thead>
                <tr>
                  <th>Game</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              {/* Show the current page of games */}
              <tbody>
                {games.map((game)=>(
                  <tr key={game.id}>
                    <td>
                      <div className="game-cell">
                        {game.imageUrl?<img src={game.imageUrl} alt=""/>:<span className="game-cell-noimage"/>}
                        <div className="game-cell-info">
                          <span className="game-cell-name">{game.name}</span>
                          {releaseYear(game.firstReleaseDate)!==""&&<span className="game-cell-meta">{releaseYear(game.firstReleaseDate)}</span>}
                        </div>
                      </div>
                    </td>
                    <td>${game.price.toFixed(2)}</td>
                    <td className={game.stock===0 ? "out-stock" :"in-stock"}>
                      {game.stock}
                    </td>
                    <td>{formatRating(game.averageRating)?<>★ {formatRating(game.averageRating)}</>:<span className="game-cell-meta">No reviews</span>}</td>
                    <td>
                      <span className={game.isActive?"game-status active":"game-status inactive"}>
                        {game.isActive?"Active":"Inactive"}
                      </span>
                    </td>
                    <td><button type="button" className="edit-game" onClick={()=>onEditGame(game)}>
                      Edit
                    </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {loading&&games.length===0&&<p>Loading games...</p>}
            {!loading&&games.length===0&&<p>No games found.</p>}
          </>
        )}

        {error===""&&totalPages>1&&(
          <div className="games-pagination">
            <button type="button" onClick={()=>setPage(page-1)} disabled={loading||page===0}>
              Previous
            </button>
            <span>
              Page {page+1} of {totalPages}
              {games.length>0&&<> · showing {firstShown}–{lastShown} of {totalMatches}</>}
            </span>
            <button type="button" onClick={()=>setPage(page+1)} disabled={loading||page>=totalPages-1}>
              Next
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

export default AdminGames;
