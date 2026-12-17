import {LOW_STOCK_THRESHOLD} from "./games.js";

//Empty filters
export const EMPTY_FILTERS={genre:"",platform:"",theme:"",minPrice:"",maxPrice:"",stock:"",status:""};

//Stock filter choices
export const STOCK_OPTIONS=[
    {value:"in",label:"In stock"},
    {value:"low",label:"Low stock"},
    {value:"out",label:"Out of stock"}
];

//Status filter choices (admin only)
export const STATUS_OPTIONS=[
    {value:"active",label:"Active"},
    {value:"inactive",label:"Inactive"}
];

//Sort options
export const SORTS=[
    {key:"name",label:"Name: A to Z",sort:"game.name,asc"},
    {key:"name-desc",label:"Name: Z to A",sort:"game.name,desc"},
    {key:"price",label:"Price: low to high",sort:"price,asc"},
    {key:"price-desc",label:"Price: high to low",sort:"price,desc"},
    {key:"newest",label:"Newest releases",sort:"game.firstReleaseDate,desc"}
];

//Extra sort options for admins
export const ADMIN_SORTS=[
    ...SORTS,
    {key:"stock",label:"Stock: low to high",sort:"quantity,asc"},
    {key:"stock-desc",label:"Stock: high to low",sort:"quantity,desc"}
];

/* Turn the filters into params for catalog/filter or admin/catalog/filter */
export function filterParams(filters){
    const params={
        genre:filters.genre||undefined,
        platform:filters.platform||undefined,
        theme:filters.theme||undefined,
        minPrice:filters.minPrice||undefined,
        maxPrice:filters.maxPrice||undefined
    };
    if(filters.stock==="in"){
        params.minQuantity=1;
    }else if(filters.stock==="low"){
        params.minQuantity=1;
        params.maxQuantity=LOW_STOCK_THRESHOLD-1;
    }else if(filters.stock==="out"){
        params.maxQuantity=0;
    }
    if(filters.status==="active"){
        params.isActive=true;
    }else if(filters.status==="inactive"){
        params.isActive=false;
    }
    return params;
}

/* Count the filters being used */
export function countFilters(filters){
    return [filters.genre,filters.platform,filters.theme,filters.minPrice||filters.maxPrice,filters.stock,filters.status].filter(Boolean).length;
}

/* Chips for the filters being used, each with what to clear */
export function filterChips(filters,query){
    const label=(list,value)=>(list.find((o)=>o.value===value)||{}).label;
    const {minPrice,maxPrice}=filters;
    return [
        query&&{key:"query",label:"“"+query+"”",clear:{query:""}},
        filters.genre&&{key:"genre",label:filters.genre,clear:{genre:""}},
        filters.platform&&{key:"platform",label:filters.platform,clear:{platform:""}},
        filters.theme&&{key:"theme",label:filters.theme,clear:{theme:""}},
        (minPrice||maxPrice)&&{key:"price",label:minPrice&&maxPrice?"$"+minPrice+" – $"+maxPrice:minPrice?"From $"+minPrice:"Up to $"+maxPrice,clear:{minPrice:"",maxPrice:""}},
        filters.stock&&{key:"stock",label:label(STOCK_OPTIONS,filters.stock),clear:{stock:""}},
        filters.status&&{key:"status",label:label(STATUS_OPTIONS,filters.status),clear:{status:""}}
    ].filter(Boolean);
}
