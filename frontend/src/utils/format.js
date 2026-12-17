/* Number formatting */

const moneyFormat=new Intl.NumberFormat("en-CA",{style:"currency",currency:"CAD",currencyDisplay:"narrowSymbol"});
const compactMoneyFormat=new Intl.NumberFormat("en-CA",{style:"currency",currency:"CAD",currencyDisplay:"narrowSymbol",notation:"compact",maximumFractionDigits:1});
const countFormat=new Intl.NumberFormat("en-CA");

/* Money */
export function formatMoney(value){
    return moneyFormat.format(Number(value)||0);
}

/* Short money for charts */
export function formatMoneyCompact(value){
    const n=Number(value)||0;
    return Math.abs(n)<10000?moneyFormat.format(n).replace(/\.00$/,""):compactMoneyFormat.format(n);
}

/* Numbers */
export function formatCount(value){
    return countFormat.format(Number(value)||0);
}
