
"use client";

import { useEffect, useState } from "react";
import RoleGuard from "../../components/RoleGuard";
import { getAllUsers, updateUser, deleteUser } from "../../lib/userApi";

const ADMIN_ROLES = [1];

const roleNames = {
    0: "Customer",
    1: "Admin",
    2: "Seller"
};

export default function AdminUsersPage() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busyId, setBusyId] = useState("");

    const loadUsers = async () => {
        try {
            setLoading(true);
            const data = await getAllUsers();
            setUsers(Array.isArray(data) ? data : []);
            setError("");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

useEffect(() => {
    let isMounted = true;

    const fetchUsers = async () => {
        try {
            const data = await getAllUsers();

            if (isMounted) {
                setUsers(Array.isArray(data) ? data : []);
                setError("");
            }
        } catch (err) {
            if (isMounted) {
                setError(err.message);
            }
        } finally {
            if (isMounted) {
                setLoading(false);
            }
        }
    };

    fetchUsers();

    return () => {
        isMounted = false;
    };
}, []);
    const changeRole = async (user, role) => {
        try {
            setBusyId(user._id);
            await updateUser(user._id, { role: Number(role) });
            await loadUsers();
        } catch (err) {
            setError(err.message);
        } finally {
            setBusyId("");
        }
    };

    const changeVerification = async (user, verify) => {
        try {
            setBusyId(user._id);
            await updateUser(user._id, { verify });
            await loadUsers();
        } catch (err) {
            setError(err.message);
        } finally {
            setBusyId("");
        }
    };

    const removeUser = async (user) => {
        if (!window.confirm(`Delete ${user.username}?`)) return;

        try {
            setBusyId(user._id);
            await deleteUser(user._id);
            setUsers(previous =>
                previous.filter(item => item._id !== user._id)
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
                        <h1>User Management</h1>
                        <p>View and manage registered Sasto Pasal users.</p>
                    </div>
                    <button onClick={loadUsers} className="secondary-button">
                        Refresh
                    </button>
                </div>

                {error && <p className="error-message">{error}</p>}

                {loading ? (
                    <p>Loading users...</p>
                ) : users.length === 0 ? (
                    <p>No users found.</p>
                ) : (
                    <div className="table-wrapper">
                        <table className="management-table">
                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Verified</th>
                                    <th>Seller Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(user => (
                                    <tr key={user._id}>
                                        <td>{user.username}</td>
                                        <td>{user.email}</td>
                                        <td>
                                            <select
                                                value={user.role}
                                                disabled={busyId === user._id}
                                                onChange={e =>
                                                    changeRole(user, e.target.value)
                                                }
                                            >
                                                <option value={0}>Customer</option>
                                                <option value={1}>Admin</option>
                                                <option value={2}>Seller</option>
                                            </select>
                                        </td>
                                        <td>
                                            <select
                                                value={String(user.isVerified)}
                                                disabled={busyId === user._id}
                                                onChange={e =>
                                                    changeVerification(
                                                        user,
                                                        e.target.value === "true"
                                                    )
                                                }
                                            >
                                                <option value="true">Verified</option>
                                                <option value="false">Unverified</option>
                                            </select>
                                        </td>
                                        <td>
                                            {user.sellerStatus || "N/A"}
                                        </td>
                                        <td>
                                            <button
                                                className="danger-button"
                                                disabled={busyId === user._id}
                                                onClick={() => removeUser(user)}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
        </RoleGuard>
    );
}
