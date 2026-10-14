import { DashboardSidebar } from "../../components/dashboard-sidebar";
import { DashboardTopbar } from "../../components/dashboard-topbar";

export default function DashboardLayout({ children }) {
  return (
    <div className="dashboard-shell">
      <DashboardSidebar />
      <div className="dashboard-main">
        <DashboardTopbar />
        <main className="page-content" style={{ paddingTop: "var(--ff-space-6)", paddingBottom: "var(--ff-space-8)" }}>
          {children}
        </main>
      </div>
    </div>
  );
}
