/* Get the release year */
export function releaseYear(firstReleaseDate){
    if(!firstReleaseDate){
        return "";
    }
    const date=new Date(firstReleaseDate);
    return Number.isNaN(date.getTime())?"":date.getUTCFullYear();
}

/* Round the rating */
export function formatRating(averageRating){
    if(averageRating===null||averageRating===undefined){
        return null;
    }
    return Number(averageRating).toFixed(1);
}

/* Change the size of an IGDB image */
export function igdbImage(url,size){
    if(!url||!url.includes("images.igdb.com")){
        return url;
    }
    return url.replace(/\/t_[a-z0-9_]+\//,"/"+size+"/");
}

/* Low stock amount */
export const LOW_STOCK_THRESHOLD=15;

/* Get the stock level and label */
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
