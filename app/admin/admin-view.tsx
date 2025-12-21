"use client"

import { useState } from "react"
import { LucideUsers, LucideLayoutDashboard, Plus, LogOut, Check, X, Pencil, Trash2 } from "lucide-react"
import { createUser, createDashboard, deleteUser, deleteDashboard, toggleAssignment } from "../actions"
import Link from "next/link"

type User = {
    id: number
    name: string | null
    email: string
    role: string
    access: { dashboardId: number }[]
    _count: { access: number }
}

type Dashboard = {
    id: number
    title: string
    url: string
    description: string | null
    _count: { users: number }
}

export default function AdminClient({
    users,
    dashboards,
    currentUserEmail
}: {
    users: User[],
    dashboards: Dashboard[],
    currentUserEmail: string
}) {
    const [isUserModalOpen, setIsUserModalOpen] = useState(false)
    const [isDashModalOpen, setIsDashModalOpen] = useState(false)
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false)
    const [selectedUser, setSelectedUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(false)

    async function handleCreateUser(formData: FormData) {
        setLoading(true)
        await createUser(formData)
        setLoading(false)
        setIsUserModalOpen(false)
    }

    async function handleCreateDashboard(formData: FormData) {
        setLoading(true)
        await createDashboard(formData)
        setLoading(false)
        setIsDashModalOpen(false)
    }

    async function handleDeleteUser(id: number) {
        if (confirm("Are you sure? This will delete the user and their assignments.")) {
            await deleteUser(id)
        }
    }

    async function handleDeleteDashboard(id: number) {
        if (confirm("Are you sure? This will delete the dashboard and assignments.")) {
            await deleteDashboard(id)
        }
    }

    async function handleToggleAssignment(userId: number, dashboardId: number, currentStatus: boolean) {
        // Optimistic update locally could be done here, but for simplicity we rely on revalidatePath in action
        await toggleAssignment(userId, dashboardId, !currentStatus)
    }

    const openAssignModal = (user: User) => {
        setSelectedUser(user)
        setIsAssignModalOpen(true)
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
            <div className="max-w-7xl mx-auto">
                <header className="mb-8 flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
                        <p className="text-gray-500">Manage users and dashboards</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-400">
                            Logged in as {currentUserEmail}
                        </span>
                        <Link href="/api/auth/signout" className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700 bg-white dark:bg-gray-800 px-3 py-2 rounded-md shadow-sm border border-gray-200 dark:border-gray-700">
                            <LogOut className="w-4 h-4" /> Sign Out
                        </Link>
                    </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Users Section */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-semibold flex items-center gap-2 text-gray-800 dark:text-white">
                                <LucideUsers className="w-5 h-5" />
                                Users ({users.length})
                            </h2>
                            <button
                                onClick={() => setIsUserModalOpen(true)}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-1 transition-colors"
                            >
                                <Plus className="w-4 h-4" /> Add User
                            </button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                    <tr>
                                        <th className="px-4 py-3">Name</th>
                                        <th className="px-4 py-3">Email</th>
                                        <th className="px-4 py-3">Role</th>
                                        <th className="px-4 py-3">Dashboards</th>
                                        <th className="px-4 py-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((user) => (
                                        <tr key={user.id} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                            <td className="px-4 py-3 font-medium">{user.name || "N/A"}</td>
                                            <td className="px-4 py-3">{user.email}</td>
                                            <td className="px-4 py-3">
                                                <span className={`px-2 py-1 rounded-full text-xs ${user.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'}`}>
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">{user._count.access}</td>
                                            <td className="px-4 py-3 flex gap-2">
                                                <button onClick={() => openAssignModal(user)} className="text-blue-600 hover:text-blue-800" title="Edit Assignments">
                                                    <Pencil className="w-4 h-4" />
                                                </button>
                                                {user.email !== currentUserEmail && (
                                                    <button onClick={() => handleDeleteUser(user.id)} className="text-red-600 hover:text-red-800" title="Delete User">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Dashboards Section */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-semibold flex items-center gap-2 text-gray-800 dark:text-white">
                                <LucideLayoutDashboard className="w-5 h-5" />
                                Dashboards ({dashboards.length})
                            </h2>
                            <button
                                onClick={() => setIsDashModalOpen(true)}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-1 transition-colors"
                            >
                                <Plus className="w-4 h-4" /> Add Dashboard
                            </button>
                        </div>
                        <div className="space-y-4">
                            {dashboards.length === 0 ? (
                                <p className="text-gray-500 text-center py-4">No dashboards found.</p>
                            ) : (
                                dashboards.map((dash) => (
                                    <div key={dash.id} className="border dark:border-gray-700 rounded-lg p-4 flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                        <div>
                                            <h3 className="font-medium text-gray-900 dark:text-white">{dash.title}</h3>
                                            <p className="text-xs text-gray-500 truncate max-w-[200px]">{dash.url}</p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <span className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-gray-600 dark:text-gray-300">
                                                {dash._count.users} users
                                            </span>
                                            <button onClick={() => handleDeleteDashboard(dash.id)} className="text-red-500 hover:text-red-700">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Create User Modal */}
                {isUserModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold">Add New User</h3>
                                <button onClick={() => setIsUserModalOpen(false)}><X className="w-5 h-5" /></button>
                            </div>
                            <form action={handleCreateUser} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Name</label>
                                    <input name="name" className="w-full border rounded p-2 dark:bg-gray-700 dark:border-gray-600" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Email</label>
                                    <input name="email" type="email" required className="w-full border rounded p-2 dark:bg-gray-700 dark:border-gray-600" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Password</label>
                                    <input name="password" type="password" required className="w-full border rounded p-2 dark:bg-gray-700 dark:border-gray-600" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Role</label>
                                    <select name="role" className="w-full border rounded p-2 dark:bg-gray-700 dark:border-gray-600">
                                        <option value="USER">User</option>
                                        <option value="ADMIN">Admin</option>
                                    </select>
                                </div>
                                <button disabled={loading} className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
                                    {loading ? 'Creating...' : 'Create User'}
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* Create Dashboard Modal */}
                {isDashModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold">Add Dashboard</h3>
                                <button onClick={() => setIsDashModalOpen(false)}><X className="w-5 h-5" /></button>
                            </div>
                            <form action={handleCreateDashboard} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Title</label>
                                    <input name="title" required className="w-full border rounded p-2 dark:bg-gray-700 dark:border-gray-600" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">PowerBI URL</label>
                                    <input name="url" required className="w-full border rounded p-2 dark:bg-gray-700 dark:border-gray-600" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Description</label>
                                    <textarea name="description" className="w-full border rounded p-2 dark:bg-gray-700 dark:border-gray-600"></textarea>
                                </div>
                                <button disabled={loading} className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
                                    {loading ? 'Creating...' : 'Create Dashboard'}
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* Assign Modal */}
                {isAssignModalOpen && selectedUser && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold">Manage Access: {selectedUser.name || selectedUser.email}</h3>
                                <button onClick={() => setIsAssignModalOpen(false)}><X className="w-5 h-5" /></button>
                            </div>
                            <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                                {dashboards.map(dash => {
                                    const hasAccess = selectedUser.access.some(a => a.dashboardId === dash.id)
                                    return (
                                        <div key={dash.id} className="flex items-center justify-between p-3 border rounded dark:border-gray-700">
                                            <div>
                                                <p className="font-medium">{dash.title}</p>
                                                <p className="text-xs text-gray-500">{dash.url}</p>
                                            </div>
                                            <button
                                                onClick={() => handleToggleAssignment(selectedUser.id, dash.id, hasAccess)}
                                                className={`px-3 py-1 rounded text-sm ${hasAccess ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}
                                            >
                                                {hasAccess ? 'Revoke' : 'Assign'}
                                            </button>
                                        </div>
                                    )
                                })}
                                {dashboards.length === 0 && <p className="text-gray-500">No dashboards available to assign.</p>}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
