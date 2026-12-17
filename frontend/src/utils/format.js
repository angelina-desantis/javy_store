/* Number and money formatting shared by the admin pages. */

const moneyFormat=new Intl.NumberFormat("en-CA",{style:"currency",currency:"CAD",currencyDisplay:"narrowSymbol"});
const compactMoneyFormat=new Intl.NumberFormat("en-CA",{style:"currency",currency:"CAD",currencyDisplay:"narrowSymbol",notation:"compact",maximumFractionDigits:1});
const countFormat=new Intl.NumberFormat("en-CA");

/* $1,234.56 */
export function formatMoney(value){
    return moneyFormat.format(Number(value)||0);
}

/* $1.2K, $34K, $1.5M: for axis ticks and other tight spaces */
export function formatMoneyCompact(value){
    const n=Number(value)||0;
    return Math.abs(n)<10000?moneyFormat.format(n).replace(/\.00$/,""):compactMoneyFormat.format(n);
}

/* 1,234 */
export function formatCount(value){
    return countFormat.format(Number(value)||0);
}
