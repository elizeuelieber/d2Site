"use client"

import { useState } from "react"
import { LucideUsers, LucideLayoutDashboard, Plus, LogOut, Check, X, Pencil, Trash2, Building, Database } from "lucide-react"
import { createUser, createDashboard, deleteUser, deleteDashboard, toggleAssignment, createClient, deleteClient, createPowerBIAccount, deletePowerBIAccount } from "../../actions"
import Link from "next/link"

type User = {
    id: number
    name: string | null
    email: string
    role: string
    clientId: number | null
    client?: { id: number, name: string } | null
    access: { dashboardId: number }[]
    _count: { access: number }
}

type Dashboard = {
    id: number
    title: string
    url: string
    description: string | null
    clientId: number | null
    client?: { id: number, name: string } | null
    powerBiAccountId: number | null
    powerBiAccount?: { name: string } | null
    _count: { users: number }
}

type Client = {
    id: number
    name: string
    _count: { users: number, dashboards: number }
}

type PowerBIAccount = {
    id: number
    name: string
    clientId: string
    _count: { dashboards: number }
}

export default function AdminClient({
    users,
    dashboards,
    clients,
    pbiAccounts,
    currentUserEmail
}: {
    users: User[],
    dashboards: Dashboard[],
    clients: Client[],
    pbiAccounts: PowerBIAccount[],
    currentUserEmail: string
}) {
    const [activeTab, setActiveTab] = useState<'users' | 'dashboards' | 'clients' | 'pbi'>('users')

    // Modals
    const [isUserModalOpen, setIsUserModalOpen] = useState(false)
    const [isDashModalOpen, setIsDashModalOpen] = useState(false)
    const [isClientModalOpen, setIsClientModalOpen] = useState(false)
    const [isPBIModalOpen, setIsPBIModalOpen] = useState(false)
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false)

    const [selectedUser, setSelectedUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(false)

    // Handlers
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

    async function handleCreateClient(formData: FormData) {
        setLoading(true)
        await createClient(formData)
        setLoading(false)
        setIsClientModalOpen(false)
    }

    async function handleCreatePBI(formData: FormData) {
        setLoading(true)
        await createPowerBIAccount(formData)
        setLoading(false)
        setIsPBIModalOpen(false)
    }

    async function handleDeleteUser(id: number) {
        if (confirm("Delete this user?")) {
            const res = await deleteUser(id)
            if (res?.error) alert(res.error)
            else window.location.reload()
        }
    }

    async function handleDeleteDashboard(id: number) {
        if (confirm("Delete this dashboard?")) {
            const res = await deleteDashboard(id)
            if (res?.error) alert(res.error)
            else window.location.reload()
        }
    }

    async function handleDeleteClient(id: number) {
        if (confirm("Delete this client? Users/Dashboards will be unlinked (orphaned).")) {
            const res = await deleteClient(id)
            if (res?.error) alert(res.error)
            else window.location.reload()
        }
    }

    async function handleDeletePBI(id: number) {
        if (confirm("Delete this PowerBI Account?")) {
            const res = await deletePowerBIAccount(id)
            if (res?.error) alert(res.error)
            else window.location.reload()
        }
    }

    async function handleToggleAssignment(userId: number, dashboardId: number, currentStatus: boolean) {
        await toggleAssignment(userId, dashboardId, !currentStatus)
    }

    const openAssignModal = (user: User) => {
        setSelectedUser(user)
        setIsAssignModalOpen(true)
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
            <div className="max-w-7xl mx-auto">
                <header className="mb-8 ">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Management</h1>
                    <p className="text-gray-500">System configuration and access control</p>
                </header>

                {/* Tabs */}
                <div className="flex space-x-4 mb-6 border-b border-gray-200 dark:border-gray-700">
                    <button onClick={() => setActiveTab('users')} className={`pb-3 px-2 flex items-center gap-2 border-b-2 transition-colors ${activeTab === 'users' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                        <LucideUsers className="w-4 h-4" /> Users
                    </button>
                    <button onClick={() => setActiveTab('dashboards')} className={`pb-3 px-2 flex items-center gap-2 border-b-2 transition-colors ${activeTab === 'dashboards' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                        <LucideLayoutDashboard className="w-4 h-4" /> Dashboards
                    </button>
                    <button onClick={() => setActiveTab('clients')} className={`pb-3 px-2 flex items-center gap-2 border-b-2 transition-colors ${activeTab === 'clients' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                        <Building className="w-4 h-4" /> Clients
                    </button>
                    <button onClick={() => setActiveTab('pbi')} className={`pb-3 px-2 flex items-center gap-2 border-b-2 transition-colors ${activeTab === 'pbi' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                        <Database className="w-4 h-4" /> PowerBI Accounts
                    </button>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 min-h-[500px]">

                    {/* USERS TAB */}
                    {activeTab === 'users' && (
                        <div>
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-semibold">Users ({users.length})</h2>
                                <button onClick={() => setIsUserModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-1">
                                    <Plus className="w-4 h-4" /> Add User
                                </button>
                            </div>
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-4 py-3">Name</th>
                                        <th className="px-4 py-3">Email</th>
                                        <th className="px-4 py-3">Client</th>
                                        <th className="px-4 py-3">Role</th>
                                        <th className="px-4 py-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map(user => (
                                        <tr key={user.id} className="border-b dark:border-gray-700">
                                            <td className="px-4 py-3 font-medium">{user.name}</td>
                                            <td className="px-4 py-3">{user.email}</td>
                                            <td className="px-4 py-3">{user.client?.name || "-"}</td>
                                            <td className="px-4 py-3"><span className="bg-gray-100 px-2 py-1 rounded text-xs">{user.role}</span></td>
                                            <td className="px-4 py-3 flex gap-2">
                                                <button onClick={() => openAssignModal(user)} className="text-blue-600"><Pencil className="w-4 h-4" /></button>
                                                {user.email !== currentUserEmail && <button onClick={() => handleDeleteUser(user.id)} className="text-red-600"><Trash2 className="w-4 h-4" /></button>}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* DASHBOARDS TAB */}
                    {activeTab === 'dashboards' && (
                        <div>
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-semibold">Dashboards ({dashboards.length})</h2>
                                <button onClick={() => setIsDashModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-1">
                                    <Plus className="w-4 h-4" /> Add Dashboard
                                </button>
                            </div>
                            <div className="space-y-4">
                                {dashboards.map(dash => (
                                    <div key={dash.id} className="border dark:border-gray-700 rounded p-4 flex justify-between items-center">
                                        <div>
                                            <h3 className="font-medium">{dash.title}</h3>
                                            <div className="flex gap-4 text-xs text-gray-500 mt-1">
                                                <span>Client: {dash.client?.name || "All"}</span>
                                                <span>PBI: {dash.powerBiAccount?.name || "-"}</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <span className="text-xs">{dash._count.users} users</span>
                                            <button onClick={() => handleDeleteDashboard(dash.id)} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* CLIENTS TAB */}
                    {activeTab === 'clients' && (
                        <div>
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-semibold">Clients ({clients.length})</h2>
                                <button onClick={() => setIsClientModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-1">
                                    <Plus className="w-4 h-4" /> Add Client
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {clients.map(client => (
                                    <div key={client.id} className="border dark:border-gray-700 rounded p-4">
                                        <div className="flex justify-between items-start">
                                            <h3 className="font-bold text-lg">{client.name}</h3>
                                            <button onClick={() => handleDeleteClient(client.id)} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
                                        </div>
                                        <div className="mt-4 text-sm text-gray-500 flex justify-between">
                                            <span>Users: {client._count.users}</span>
                                            <span>Dashboards: {client._count.dashboards}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* PBI TAB */}
                    {activeTab === 'pbi' && (
                        <div>
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-semibold">PowerBI Accounts ({pbiAccounts.length})</h2>
                                <button onClick={() => setIsPBIModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md text-sm font-medium flex items-center gap-1">
                                    <Plus className="w-4 h-4" /> Add Account
                                </button>
                            </div>
                            <div className="space-y-3">
                                {pbiAccounts.map(acc => (
                                    <div key={acc.id} className="border dark:border-gray-700 rounded p-4 flex justify-between items-center">
                                        <div>
                                            <h3 className="font-medium">{acc.name}</h3>
                                            <p className="text-xs text-gray-500">Client ID: {acc.clientId}</p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <span className="text-xs">{acc._count.dashboards} linked dashboards</span>
                                            <button onClick={() => handleDeletePBI(acc.id)} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                </div>

                {/* MODALS */}
                {isUserModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
                            <h3 className="font-bold mb-4">Add User</h3>
                            <form action={handleCreateUser} className="space-y-4">
                                <input name="name" placeholder="Name" className="w-full border rounded p-2" />
                                <input name="email" type="email" placeholder="Email" required className="w-full border rounded p-2" />
                                <input name="password" type="password" placeholder="Password" required className="w-full border rounded p-2" />
                                <select name="role" className="w-full border rounded p-2">
                                    <option value="USER">User</option>
                                    <option value="ADMIN">Admin</option>
                                </select>
                                <select name="clientId" className="w-full border rounded p-2">
                                    <option value="">Select Client (Optional)</option>
                                    {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                                <div className="flex gap-2 justify-end">
                                    <button type="button" onClick={() => setIsUserModalOpen(false)} className="px-4 py-2">Cancel</button>
                                    <button className="bg-blue-600 text-white px-4 py-2 rounded">Create</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {isDashModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
                            <h3 className="font-bold mb-4">Add Dashboard</h3>
                            <form action={handleCreateDashboard} className="space-y-4">
                                <input name="title" placeholder="Title" required className="w-full border rounded p-2" />
                                <input name="url" placeholder="Embed URL" required className="w-full border rounded p-2" />
                                <textarea name="description" placeholder="Description" className="w-full border rounded p-2"></textarea>
                                <select name="clientId" className="w-full border rounded p-2">
                                    <option value="">Select Client (Optional)</option>
                                    {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                                <select name="powerBiAccountId" className="w-full border rounded p-2">
                                    <option value="">Select PowerBI Account (Optional)</option>
                                    {pbiAccounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                                </select>
                                <div className="flex gap-2 justify-end">
                                    <button type="button" onClick={() => setIsDashModalOpen(false)} className="px-4 py-2">Cancel</button>
                                    <button className="bg-blue-600 text-white px-4 py-2 rounded">Create</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {isClientModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
                            <h3 className="font-bold mb-4">Add Client</h3>
                            <form action={handleCreateClient} className="space-y-4">
                                <input name="name" placeholder="Client Name" required className="w-full border rounded p-2" />
                                <div className="flex gap-2 justify-end">
                                    <button type="button" onClick={() => setIsClientModalOpen(false)} className="px-4 py-2">Cancel</button>
                                    <button className="bg-blue-600 text-white px-4 py-2 rounded">Create</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {isPBIModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
                            <h3 className="font-bold mb-4">Add PowerBI Account</h3>
                            <form action={handleCreatePBI} className="space-y-4">
                                <input name="name" placeholder="Account Name (e.g. Finance PBI)" required className="w-full border rounded p-2" />
                                <input name="clientId" placeholder="Azure Client ID" required className="w-full border rounded p-2" />
                                <input name="clientSecret" type="password" placeholder="Client Secret" required className="w-full border rounded p-2" />
                                <input name="tenantId" placeholder="Tenant ID (Optional)" className="w-full border rounded p-2" />
                                <div className="flex gap-2 justify-end">
                                    <button type="button" onClick={() => setIsPBIModalOpen(false)} className="px-4 py-2">Cancel</button>
                                    <button className="bg-blue-600 text-white px-4 py-2 rounded">Create</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Assign Modal (Simplified to just dashboards for now) */}
                {isAssignModalOpen && selectedUser && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold">Assignments: {selectedUser.name}</h3>
                                <button onClick={() => setIsAssignModalOpen(false)}><X className="w-5 h-5" /></button>
                            </div>
                            <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                                <p className="text-sm font-medium text-gray-500 mb-2">
                                    Client: {selectedUser.client?.name || "No Client Assigned"}
                                </p>
                                {dashboards.filter(d => !d.clientId || !selectedUser.client || d.clientId === selectedUser.client.id).map(dash => {
                                    const hasAccess = selectedUser.access.some(a => a.dashboardId === dash.id)
                                    return (
                                        <div key={dash.id} className="flex items-center justify-between p-3 border rounded dark:border-gray-700">
                                            <div>
                                                <p className="font-medium">{dash.title}</p>
                                                <p className="text-xs text-gray-500">{dash.client?.name ? `(${dash.client.name})` : "(Global)"}</p>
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
                                {dashboards.length === 0 && <p className="text-gray-500">No dashboards available.</p>}
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    )
}
