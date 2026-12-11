
import ProtectedRoutes from "../../components/ProtectedRoutes";
import DashboardHome from "../../components/DashboardHome";

export default function SellerDashboard() {
    return (
        <ProtectedRoutes allowedRoles={[2]}>
            <DashboardHome role={2} />
        </ProtectedRoutes>
    );
}
