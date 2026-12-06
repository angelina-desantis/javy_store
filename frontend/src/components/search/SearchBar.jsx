//Added a search input for filtering games.
function SearchBar({query,setQuery}){
    return (
        <div>
            <input type="text" placeholder="Search games..." value={query} onChange={(e)=>setQuery(e.target.value)}/>
        </div>
    );
}

export default SearchBar;