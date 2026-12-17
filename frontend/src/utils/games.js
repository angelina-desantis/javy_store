/* The year a game was first released (from the backend's firstReleaseDate timestamp),
   or "" if it is unknown. */
export function releaseYear(firstReleaseDate){
    if(!firstReleaseDate){
        return "";
    }
    const date=new Date(firstReleaseDate);
    return Number.isNaN(date.getTime())?"":date.getUTCFullYear();
}

/* An average rating rounded to one decimal place, or null when the game has no reviews */
export function formatRating(averageRating){
    if(averageRating===null||averageRating===undefined){
        return null;
    }
    return Number(averageRating).toFixed(1);
}

/* IGDB image URLs contain a size name, e.g. https://images.igdb.com/igdb/image/upload/t_thumb/abc.jpg.
   The backend stores the small default (t_thumb, 90x90), so ask IGDB for a bigger size where needed:
   "t_cover_big" (264x374) for covers, "t_screenshot_med" (569x320) or "t_1080p" for screenshots.
   URLs that are not IGDB images are returned unchanged. */
export function igdbImage(url,size){
    if(!url||!url.includes("images.igdb.com")){
        return url;
    }
    return url.replace(/\/t_[a-z0-9_]+\//,"/"+size+"/");
}

/* Fewer copies than this counts as low stock. */
export const LOW_STOCK_THRESHOLD=15;

/* How much stock is left, for badges and labels:
   {level:"out", label:"Out of stock"}, {level:"low", label:"Only 4 left"} or {level:"in", label:"In stock"} */
export function stockStatus(quantity){
    const q=Number(quantity)||0;
    if(q<=0){
        return {level:"out",label:"Out of stock"};
    }
    if(q<LOW_STOCK_THRESHOLD){
        return {level:"low",label:"Only "+q+" left"};
    }
    return {level:"in",label:"In stock"};
}
