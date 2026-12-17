import {useState} from "react";
import "./AdminCustomers.css";

// Number of customers shown per page in the table.
const CUSTOMERS_PER_PAGE=15;

// Displays the customer list and allows admins to search and view customers.
// All customers are already loaded (the search and other admin pages need the full list), so paging happens here.
function AdminCustomers({customers,onViewCustomer}){
  const [search,setSearch]=useState("");
  const [currentPage,setCurrentPage]=useState(0);

  // Filter customers by name or email.
  const filtered=customers.filter((customer)=>{
    return customer.name.toLowerCase().includes(search.toLowerCase())||customer.email.toLowerCase().includes(search.toLowerCase());
  });

  // Split the filtered customers into pages and show the current one.
  const totalPages=Math.max(1,Math.ceil(filtered.length/CUSTOMERS_PER_PAGE));
  const page=Math.min(currentPage,totalPages-1);
  const pageStart=page*CUSTOMERS_PER_PAGE;
  const pageCustomers=filtered.slice(pageStart,pageStart+CUSTOMERS_PER_PAGE);

  // A new search starts again from the first page.
  function changeSearch(value){
    setSearch(value);
    setCurrentPage(0);
  }

  return (
    <main className="admin-customers">
      <div className="customers-header">
        <h1>Customers</h1>
        <p>Manage customer accounts and view purchase history.</p>
      </div>

      <div className="customers-table-box">
        <h2>All Customers</h2>

        <input type="text" placeholder="Search customers..." value={search} onChange={(e)=>changeSearch(e.target.value)}/>

        <table className="customers-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {/*map to display the current page of filtered customers as rows in the table */}
            {pageCustomers.map((customer)=>(
                <tr key={customer.id}>
                <td>{customer.name}</td>
                <td>{customer.email}</td>
                <td>
                  <button type="button" className="view-customer" onClick={()=>onViewCustomer(customer)}>
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length===0&&<p>No customers found.</p>}

        {filtered.length>CUSTOMERS_PER_PAGE&&(
          <div className="customers-pagination">
            <button type="button" onClick={()=>setCurrentPage(page-1)} disabled={page===0}>
              Previous
            </button>
            <span>
              Page {page+1} of {totalPages} · showing {pageStart+1}–{pageStart+pageCustomers.length} of {filtered.length}
            </span>
            <button type="button" onClick={()=>setCurrentPage(page+1)} disabled={page>=totalPages-1}>
              Next
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

export default AdminCustomers;
