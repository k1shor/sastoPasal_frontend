
"use client";

import { useEffect, useState } from "react";
import RoleGuard from "../../components/RoleGuard";
import {
    getPendingSellerApplications,
    updateSellerApplicationStatus
} from "../../lib/userApi";

const ADMIN_ROLES = [1];

export default function SellerVerificationsPage() {
    const [sellers, setSellers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busyId, setBusyId] = useState("");

    const loadSellers = async () => {
        try {
            setLoading(true);
            const data = await getPendingSellerApplications();
            setSellers(data.sellers || []);
            setError("");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSellers();
    }, []);

    const handleDecision = async (id, status) => {
        const action = status === "approved" ? "approve" : "reject";

        if (!window.confirm(`Are you sure you want to ${action} this seller?`)) {
            return;
        }

        try {
            setBusyId(id);
            await updateSellerApplicationStatus(id, status);

            setSellers(previous =>
                previous.filter(seller => seller._id !== id)
            );
        } catch (err) {
            setError(err.message);
        } finally {
            setBusyId("");
        }
    };

    return (
        <RoleGuard allowedRoles={ADMIN_ROLES}>
            <main className="management-page">
                <div className="management-header">
                    <div>
                        <h1>Seller Applications</h1>
                        <p>Review and manage pending seller registrations.</p>
                    </div>
                    <button className="secondary-button" onClick={loadSellers}>
                        Refresh
                    </button>
                </div>

                {error && <p className="error-message">{error}</p>}

                {loading ? (
                    <p>Loading applications...</p>
                ) : sellers.length === 0 ? (
                    <div className="empty-state">
                        <h3>No pending applications</h3>
                        <p>There are currently no seller applications to review.</p>
                    </div>
                ) : (
                    <div className="table-wrapper">
                        <table className="management-table">
                            <thead>
                                <tr>
                                    <th>Seller</th>
                                    <th>Email</th>
                                    <th>Email Verification</th>
                                    <th>Application Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sellers.map(seller => (
                                    <tr key={seller._id}>
                                        <td>{seller.username}</td>
                                        <td>{seller.email}</td>
                                        <td>
                                            {seller.isVerified ? "Verified" : "Not verified"}
                                        </td>
                                        <td>{seller.sellerStatus}</td>
                                        <td className="action-buttons">
                                            <button
                                                className="success-button"
                                                disabled={
                                                    busyId === seller._id ||
                                                    !seller.isVerified
                                                }
                                                onClick={() =>
                                                    handleDecision(seller._id, "approved")
                                                }
                                            >
                                                Approve
                                            </button>

                                            <button
                                                className="danger-button"
                                                disabled={busyId === seller._id}
                                                onClick={() =>
                                                    handleDecision(seller._id, "rejected")
                                                }
                                            >
                                                Reject
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <p className="helper-text">
                    Sellers must verify their email before their applications can be approved.
                </p>
            </main>
        </RoleGuard>
    );
}
