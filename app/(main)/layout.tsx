import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "../api/auth/[...nextauth]/route"
import Link from "next/link"
import {
    LucideLayoutDashboard,
    LucideHome,
    LucideSettings,
    LogOut,
    Menu
} from "lucide-react"

export default async function MainLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const session = await getServerSession(authOptions)

    if (!session) {
        redirect("/login")
    }

    const role = session.user.role

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
            {/* Sidebar */}
            <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 hidden md:flex flex-col">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center gap-2">
                    {/* Logo placeholder */}
                    <div className="bg-blue-600 rounded-lg p-1.5">
                        <LucideLayoutDashboard className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xl font-bold text-gray-900 dark:text-white">Det2ilBoard</span>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    {role === 'ADMIN' && (
                        <Link href="/" className="flex items-center gap-3 px-3 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                            <LucideHome className="w-5 h-5" />
                            Home
                        </Link>
                    )}

                    <Link href="/dashboard" className="flex items-center gap-3 px-3 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                        <LucideLayoutDashboard className="w-5 h-5" />
                        Dashboards
                    </Link>

                    {role === 'ADMIN' && (
                        <Link href="/admin" className="flex items-center gap-3 px-3 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                            <LucideSettings className="w-5 h-5" />
                            Admin
                        </Link>
                    )}
                </nav>

                <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-3 px-3 py-2 mb-2">
                        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-700 dark:text-blue-300 font-bold text-xs">
                            {session.user.name?.[0] || (session.user.email && session.user.email[0].toUpperCase()) || "U"}
                        </div>
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                            {session.user.name || "User"}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                            {session.user.email || ""}
                        </p>
                    </div>
                </div>
                <Link href="/api/auth/signout" className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 px-3 py-2 rounded-lg transition-colors w-full">
                    <LogOut className="w-4 h-4" /> Sign Out
                </Link>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Mobile Header */}
                <header className="md:hidden bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex justify-between items-center">
                    <span className="font-bold">Det2ilBoard</span>
                    <button className="p-1"><Menu className="w-6 h-6" /></button>
                </header>

                <main className="flex-1 overflow-auto p-0 scroll-smooth">
                    {children}
                </main>
            </div>
        </div>
    )
}
