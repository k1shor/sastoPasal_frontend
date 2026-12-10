
import ProtectedRoutes from "../../components/ProtectedRoutes";
import DashboardHome from "../../components/DashboardHome";

export default function AdminDashboard() {
    return (
        <ProtectedRoutes allowedRoles={[1]}>
            <DashboardHome role={1} />
        </ProtectedRoutes>
    );
}
