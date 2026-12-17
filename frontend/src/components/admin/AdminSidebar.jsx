import "./AdminSidebar.css";

function AdminSidebar({page,setPage,user,onLogout}){
  //Show the admin's name, or email if there is no name
  const displayName=[user?.firstName,user?.lastName].map((part)=>(part||"").trim()).filter(Boolean).join(" ")||user?.email||"";

  return (
    <aside className="admin-sidebar">
      <h2 className="admin-logo">Javy Store</h2>

      <nav className="admin-nav">
        <button type="button" className={page==="dashboard" ? "active" : ""} onClick={()=>setPage("dashboard")}>
          Dashboard
        </button>

        <button type="button" className={page==="games" || page==="add" || page==="edit" ? "active" : ""} onClick={()=>setPage("games")}>
          Games
        </button>

        <button type="button" className={page==="customers" || page==="customer-details" || page==="customer-addresses" || page==="customer-order-details" ? "active" : ""} onClick={()=>setPage("customers")}>
          Customers
        </button>

        <button type="button" className={page==="sales" || page==="order-details" ? "active" : ""} onClick={()=>setPage("sales")}>
          Sales
        </button>

        <button type="button" className={page==="reports" ? "active" : ""} onClick={()=>setPage("reports")}>
          Reports
        </button>
      </nav>

      {/* Profile and logout buttons */}
      <div className="admin-sidebar-footer">
        <button type="button" className={page==="profile" ? "admin-profile-button active" : "admin-profile-button"} onClick={()=>setPage("profile")} title="Edit your profile">
          <span className="admin-profile-label">My Profile</span>
          {displayName!==""&&<span className="admin-profile-name">{displayName}</span>}
        </button>

        <button type="button" className="admin-logout-button" onClick={onLogout} aria-label="Log out" title="Log out">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        </button>
      </div>
    </aside>
  );
}

export default AdminSidebar;