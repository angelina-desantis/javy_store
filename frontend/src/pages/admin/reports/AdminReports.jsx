import {useState,useEffect} from "react";
import "./AdminReports.css";
import authClient from "../../../api/auth/authClient.js";
import {useLocalStorage} from "../../../hooks/useLocalStorage.js";
import {formatStoreDate} from "../../../utils/storeTime.js";
import {formatMoney,formatMoneyCompact,formatCount} from "../../../utils/format.js";
import {igdbImage} from "../../../utils/games.js";
import AreaChart from "../../../components/charts/AreaChart.jsx";
import BarList from "../../../components/charts/BarList.jsx";

// Quick date ranges, ending today (store time).
const PRESETS=[
  {key:"7",label:"Last 7 days",days:7},
  {key:"30",label:"Last 30 days",days:30},
  {key:"90",label:"Last 90 days",days:90},
  {key:"365",label:"Last 12 months",days:365}
];

// Limits enforced by the backend's report service.
const MAX_RANGE_DAYS=731;
const MAX_DAILY_RANGE_DAYS=366;

// How many top products and genres to list.
const TOP_PRODUCTS=10;
const GENRES_SHOWN=10;

// Shipping statuses in the order an order moves through them.
const STATUSES=[
  {key:"ORDER_PLACED",label:"Order placed"},
  {key:"IN_TRANSIT",label:"In transit"},
  {key:"DELIVERED",label:"Delivered"}
];

/* "2026-12-05" plus n days, as YYYY-MM-DD */
function addDays(date,n){
  const [y,m,d]=date.split("-").map(Number);
  return new Date(Date.UTC(y,m-1,d+n)).toISOString().slice(0,10);
}

/* Number of days from one YYYY-MM-DD date to another, counting both ends */
function daysInRange(from,to){
  const toTime=(s)=>{const [y,m,d]=s.split("-").map(Number); return Date.UTC(y,m-1,d);};
  return Math.round((toTime(to)-toTime(from))/86400000)+1;
}

/* A sensible grouping for a range: days up to a month, weeks up to ~6 months, then months */
function defaultInterval(days){
  if(days<=31){
    return "DAY";
  }
  return days<=182?"WEEK":"MONTH";
}

// Period dates from the backend are calendar dates, so format them in UTC to avoid shifting a day.
const shortDay=new Intl.DateTimeFormat("en-CA",{month:"short",day:"numeric",timeZone:"UTC"});
const fullDay=new Intl.DateTimeFormat("en-CA",{month:"short",day:"numeric",year:"numeric",timeZone:"UTC"});
const monthYear=new Intl.DateTimeFormat("en-CA",{month:"short",year:"numeric",timeZone:"UTC"});

function periodDate(s){
  const [y,m,d]=s.split("-").map(Number);
  return new Date(Date.UTC(y,m-1,d));
}

/* Axis label and tooltip title for a period */
function periodLabels(periodStart,interval){
  const date=periodDate(periodStart);
  if(interval==="MONTH"){
    return {axis:monthYear.format(date),title:monthYear.format(date)};
  }
  if(interval==="WEEK"){
    return {axis:shortDay.format(date),title:"Week of "+fullDay.format(date)};
  }
  return {axis:shortDay.format(date),title:fullDay.format(date)};
}

/* "1 order" / "3 orders", "1 copy" / "3 copies" */
function plural(n,singular,pluralWord=singular+"s"){
  return formatCount(n)+" "+(Number(n)===1?singular:pluralWord);
}

// Sales reports for admins: totals, sales over time, orders by status, sales by genre and top products.
function AdminReports(){
  const [token]=useLocalStorage("token",null);
  const today=formatStoreDate(new Date());

  const [preset,setPreset]=useState("30");
  const [from,setFrom]=useState(addDays(today,-29));
  const [to,setTo]=useState(today);
  const [groupBy,setGroupBy]=useState("DAY");
  const [sortBy,setSortBy]=useState("REVENUE");
  const [showAllGenres,setShowAllGenres]=useState(false);

  const [report,setReport]=useState(null);
  const [topProducts,setTopProducts]=useState(null);
  const [loading,setLoading]=useState(true);
  const [loadingTop,setLoadingTop]=useState(true);
  const [error,setError]=useState("");

  // Check the range before asking the backend, using the same limits it enforces.
  const days=from&&to?daysInRange(from,to):0;
  let rangeError="";
  if(!from||!to){
    rangeError="Choose a start and end date.";
  }else if(days<1){
    rangeError="The start date must be on or before the end date.";
  }else if(days>MAX_RANGE_DAYS){
    rangeError="A report can cover at most "+MAX_RANGE_DAYS+" days.";
  }
  const dailyAllowed=days<=MAX_DAILY_RANGE_DAYS;

  function choosePreset(p){
    setPreset(p.key);
    setFrom(addDays(today,-(p.days-1)));
    setTo(today);
    setGroupBy(defaultInterval(p.days));
  }

  function changeFrom(value){
    setPreset("custom");
    setFrom(value);
    if(value&&to&&daysInRange(value,to)>MAX_DAILY_RANGE_DAYS&&groupBy==="DAY"){
      setGroupBy("WEEK");
    }
  }

  function changeTo(value){
    setPreset("custom");
    setTo(value);
    if(from&&value&&daysInRange(from,value)>MAX_DAILY_RANGE_DAYS&&groupBy==="DAY"){
      setGroupBy("WEEK");
    }
  }

  //Load the totals, sales over time and sales by genre for the chosen range.
  useEffect(()=>{
    if(rangeError!==""||!token){
      return;
    }
    // Ignore a response that arrives after the filters have changed again.
    let ignore=false;

    async function loadReport(){
      setLoading(true);
      const config={params:{from,to},headers:{Authorization:`Bearer ${token}`}};
      try{
        const [summary,overTime,genres]=await Promise.all([
          authClient.get("admin/reports/summary",config),
          authClient.get("admin/reports/sales-over-time",{...config,params:{from,to,interval:groupBy}}),
          authClient.get("admin/reports/sales-by-genre",config)
        ]);
        if(ignore){
          return;
        }
        setReport({
          summary:summary.data.data,
          overTime:overTime.data.data,
          genres:genres.data.data
        });
        setError("");
      }catch(err){
        if(ignore){
          return;
        }
        console.log(err);
        setError(err.response?.data?.message||"Failed to load reports.");
      }
      setLoading(false);
    }
    loadReport();

    return ()=>{
      ignore=true;
    };
  },[token,from,to,groupBy,rangeError]);

  //Load the best-selling games separately, so switching revenue/copies only reloads this list.
  useEffect(()=>{
    if(rangeError!==""||!token){
      return;
    }
    let ignore=false;

    async function loadTopProducts(){
      setLoadingTop(true);
      try{
        const res=await authClient.get("admin/reports/top-products",{
          params:{from,to,sortBy,limit:TOP_PRODUCTS},
          headers:{Authorization:`Bearer ${token}`}
        });
        if(!ignore){
          setTopProducts(res.data.data);
        }
      }catch(err){
        if(!ignore){
          console.log(err);
          setError(err.response?.data?.message||"Failed to load top products.");
        }
      }
      if(!ignore){
        setLoadingTop(false);
      }
    }
    loadTopProducts();

    return ()=>{
      ignore=true;
    };
  },[token,from,to,sortBy,rangeError]);

  const summary=report?.summary;
  const reportInterval=report?.overTime?.interval||groupBy;

  // Chart data, oldest period first.
  const salesPoints=(report?.overTime?.points||[]).map((p)=>{
    const labels=periodLabels(p.periodStart,reportInterval);
    return {
      label:labels.axis,
      title:labels.title,
      value:Number(p.grossSales),
      orders:p.orderCount,
      units:p.unitsSold
    };
  });
  const chartPoints=salesPoints.map((p)=>({
    label:p.label,
    title:p.title,
    value:p.value,
    details:[plural(p.orders,"order")+" · "+plural(p.units,"copy","copies")]
  }));

  const statusRows=STATUSES.map((s)=>({
    key:s.key,
    name:s.label,
    value:Number(summary?.ordersByStatus?.[s.key]||0)
  }));

  const allGenres=(report?.genres||[]).slice().sort((a,b)=>Number(b.revenue)-Number(a.revenue));
  const genres=showAllGenres?allGenres:allGenres.slice(0,GENRES_SHOWN);
  const genreRows=genres.map((g)=>({
    key:g.genre,
    name:g.genre,
    value:Number(g.revenue),
    details:[plural(g.unitsSold,"copy","copies")+" sold"]
  }));

  const tiles=summary?[
    {label:"Sales",value:formatMoney(summary.grossSales),note:"before tax · "+formatMoney(summary.totalCollected)+" with tax"},
    {label:"Orders",value:formatCount(summary.orderCount)},
    {label:"Copies sold",value:formatCount(summary.unitsSold)},
    {label:"Average order",value:formatMoney(summary.averageOrderValue),note:"before tax"},
    {label:"Customers",value:formatCount(summary.uniqueCustomers),note:"who placed an order"},
    {label:"Tax collected",value:formatMoney(summary.taxCollected)}
  ]:[];

  const rangeText=from&&to&&rangeError===""?fullDay.format(periodDate(from))+" – "+fullDay.format(periodDate(to)):"";

  return (
    <main className="admin-reports">
      <div className="reports-header">
        <h1>Reports</h1>
        <p>Sales performance for the selected dates (store time, Toronto).</p>
      </div>

      {/* One filter row above everything it applies to */}
      <div className="reports-filters">
        <div className="reports-presets" role="group" aria-label="Date range">
          {PRESETS.map((p)=>(
            <button key={p.key} type="button" className={preset===p.key?"active":""} aria-pressed={preset===p.key} onClick={()=>choosePreset(p)}>
              {p.label}
            </button>
          ))}
        </div>

        <label className="reports-field">
          <span>From</span>
          <input type="date" value={from} max={to||undefined} onChange={(e)=>changeFrom(e.target.value)}/>
        </label>
        <label className="reports-field">
          <span>To</span>
          <input type="date" value={to} min={from||undefined} onChange={(e)=>changeTo(e.target.value)}/>
        </label>

        <label className="reports-field">
          <span>Group by</span>
          <select value={groupBy} onChange={(e)=>setGroupBy(e.target.value)}>
            <option value="DAY" disabled={!dailyAllowed}>Day{dailyAllowed?"":" (up to 366 days)"}</option>
            <option value="WEEK">Week</option>
            <option value="MONTH">Month</option>
          </select>
        </label>
      </div>

      {rangeError!==""&&<p className="reports-message">{rangeError}</p>}
      {rangeError===""&&error!==""&&<p className="reports-message">{error}</p>}
      {rangeError===""&&!report&&loading&&error===""&&<p className="reports-message">Loading reports...</p>}

      {report&&rangeError===""&&(
        <div className={loading?"reports-body refreshing":"reports-body"}>
          <p className="reports-range">{rangeText}</p>

          {/* Totals for the range */}
          <div className="reports-tiles">
            {tiles.map((t)=>(
              <div key={t.label} className="reports-tile">
                <p className="reports-tile-label">{t.label}</p>
                <p className="reports-tile-value">{t.value}</p>
                {t.note&&<p className="reports-tile-note">{t.note}</p>}
              </div>
            ))}
          </div>

          {/* Sales over time */}
          <section className="reports-card">
            <div className="reports-card-header">
              <h2>Sales over time</h2>
              <p>Sales before tax, per {reportInterval.toLowerCase()}</p>
            </div>
            {salesPoints.length>0?(
              <AreaChart
                points={chartPoints}
                formatValue={formatMoney}
                formatTick={formatMoneyCompact}
                valueLabel="in sales"
                ariaLabel={"Sales before tax per "+reportInterval.toLowerCase()+", "+rangeText+". Total "+formatMoney(summary.grossSales)+"."}
              />
            ):<p className="reports-empty">No sales in this range.</p>}
            <details className="chart-table-toggle">
              <summary>View as table</summary>
              <table className="chart-table">
                <thead>
                  <tr><th>{reportInterval==="WEEK"?"Week of":reportInterval==="MONTH"?"Month":"Day"}</th><th className="num">Orders</th><th className="num">Copies sold</th><th className="num">Sales</th></tr>
                </thead>
                <tbody>
                  {salesPoints.map((p)=>(
                    <tr key={p.title}><td>{p.title.replace("Week of ","")}</td><td className="num">{formatCount(p.orders)}</td><td className="num">{formatCount(p.units)}</td><td className="num">{formatMoney(p.value)}</td></tr>
                  ))}
                </tbody>
              </table>
            </details>
          </section>

          <div className="reports-grid">
            {/* Orders by shipping status, in the order orders move through them */}
            <section className="reports-card">
              <div className="reports-card-header">
                <h2>Orders by status</h2>
                <p>Orders placed in this range, by where they are now</p>
              </div>
              <BarList rows={statusRows} formatValue={formatCount} ariaLabel="Orders by shipping status"/>
              <details className="chart-table-toggle">
                <summary>View as table</summary>
                <table className="chart-table">
                  <thead><tr><th>Status</th><th className="num">Orders</th></tr></thead>
                  <tbody>
                    {statusRows.map((r)=><tr key={r.key}><td>{r.name}</td><td className="num">{formatCount(r.value)}</td></tr>)}
                  </tbody>
                </table>
              </details>
            </section>

            {/* Sales by genre, largest first */}
            <section className="reports-card">
              <div className="reports-card-header">
                <h2>Sales by genre</h2>
                <p>A game with several genres counts toward each, so these don't add up to total sales</p>
              </div>
              {genreRows.length>0?(
                <BarList rows={genreRows} formatValue={formatMoneyCompact} ariaLabel="Sales before tax by genre, largest first"/>
              ):<p className="reports-empty">No sales in this range.</p>}
              {allGenres.length>GENRES_SHOWN&&(
                <button type="button" className="reports-link" onClick={()=>setShowAllGenres(!showAllGenres)}>
                  {showAllGenres?"Show top "+GENRES_SHOWN:"Show all "+allGenres.length+" genres"}
                </button>
              )}
              <details className="chart-table-toggle">
                <summary>View as table</summary>
                <table className="chart-table">
                  <thead><tr><th>Genre</th><th className="num">Copies sold</th><th className="num">Sales</th></tr></thead>
                  <tbody>
                    {allGenres.map((g)=><tr key={g.genre}><td>{g.genre}</td><td className="num">{formatCount(g.unitsSold)}</td><td className="num">{formatMoney(g.revenue)}</td></tr>)}
                  </tbody>
                </table>
              </details>
            </section>
          </div>

          {/* Best-selling games */}
          <section className={loadingTop?"reports-card refreshing":"reports-card"}>
            <div className="reports-card-header reports-card-header-row">
              <div>
                <h2>Top products</h2>
                <p>The {TOP_PRODUCTS} best-selling games in this range</p>
              </div>
              <div className="reports-toggle" role="group" aria-label="Rank by">
                <button type="button" className={sortBy==="REVENUE"?"active":""} aria-pressed={sortBy==="REVENUE"} onClick={()=>setSortBy("REVENUE")}>Revenue</button>
                <button type="button" className={sortBy==="UNITS"?"active":""} aria-pressed={sortBy==="UNITS"} onClick={()=>setSortBy("UNITS")}>Copies sold</button>
              </div>
            </div>

            {topProducts&&topProducts.length>0&&(
              <table className="reports-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Game</th>
                    <th className="num">Copies sold</th>
                    <th className="num">Sales</th>
                    <th className="num">Orders</th>
                  </tr>
                </thead>
                <tbody>
                  {topProducts.map((p,i)=>(
                    <tr key={p.catalogId}>
                      <td className="reports-rank">{i+1}</td>
                      <td>
                        <div className="reports-game">
                          {p.imageUrl?<img src={igdbImage(p.imageUrl,"t_thumb")} alt=""/>:<span className="reports-game-noimage"/>}
                          <span>{p.gameName}</span>
                        </div>
                      </td>
                      <td className="num">{formatCount(p.unitsSold)}</td>
                      <td className="num">{formatMoney(p.revenue)}</td>
                      <td className="num">{formatCount(p.orderCount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {topProducts&&topProducts.length===0&&<p className="reports-empty">No sales in this range.</p>}
          </section>
        </div>
      )}
    </main>
  );
}

export default AdminReports;
