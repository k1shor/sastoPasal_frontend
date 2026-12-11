
import ProtectedRoutes from "../../components/ProtectedRoutes";
import DashboardHome from "../../components/DashboardHome";

export default function CustomerDashboard() {
    return (
        <ProtectedRoutes allowedRoles={[0]}>
            <DashboardHome role={0} />
        </ProtectedRoutes>
    );
}
