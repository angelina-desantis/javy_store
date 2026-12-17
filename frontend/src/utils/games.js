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
