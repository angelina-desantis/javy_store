import ReactDOM from "react-dom/client";
import AdminApp from "./AdminApp.jsx";
import AdminAuthGuard from "../components/admin/AdminAuthGuard.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <AdminAuthGuard>
    <AdminApp/>
  </AdminAuthGuard>
);
