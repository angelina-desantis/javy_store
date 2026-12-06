import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { gameSearch } from "../../hooks/games/gameSearch";
import SearchBar from "../../components/search/SearchBar";
import SearchResult from "../../components/search/SearchResult";
import CustTopbar from "../../components/topbar/CustTopbar";

import "./Catalog.css";
const mockGames=[
    {id:1,name:"Minecraft",genre:"Sandbox",price:29.99},
    {id:2,name:"Stardew Valley",genre:"Simulation",price:14.99},
    {id:3,name:"Hollow Knight",genre:"Adventure",price:14.99},
    {id:4,name:"Celeste",genre:"Platformer",price:19.99},
    {id:5,name:"Terraria",genre:"Sandbox",price:9.99}
];
export function Catalog({games,addToCart}){
    const [searchParams] = useSearchParams();
    const initialQuery = searchParams.get("query") || "";
    const [query, setQuery] = useState(initialQuery);
    const results=games.filter((game)=>game.name.toLowerCase().includes(query.toLowerCase()));

    //we will use this later after we connect backedn. 
    // const { results, loading, error } = useBookSearch(query, "all");

    useEffect(() => {
        setQuery(initialQuery);
    }, [initialQuery]);

    /* Display results from game search */
    return (
        <div className="cust-layout">
            <CustTopbar/>
            <main className="catalog-page">
            <h1>Game Catalog</h1>
            <SearchBar query={query} setQuery={setQuery}/>
            <SearchResult results={results} addToCart={addToCart}/>
            </main>
        </div>
    );

}