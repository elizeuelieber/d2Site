import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "../../api/auth/[...nextauth]/route"
import prisma from "@/lib/prisma"
import Link from "next/link"
import { LucideLayoutDashboard, ArrowRight, LogOut } from "lucide-react"

export default async function ClientDashboard() {
    const session = await getServerSession(authOptions)

    if (!session) {
        redirect("/login")
    }

    let dashboards: any[] = []

    if (session.user.role === "ADMIN") {
        dashboards = await prisma.dashboard.findMany({
            include: { client: true, departments: true }
        })
    } else {
        const user = await prisma.user.findUnique({
            where: { id: parseInt(session.user.id) },
            include: { departments: true }
        })

        if (user && user.clientId) {
            const deptIds = user.departments.map(d => d.id)
            dashboards = await prisma.dashboard.findMany({
                where: {
                    clientId: user.clientId,
                    departments: {
                        some: { id: { in: deptIds } }
                    }
                },
                include: { client: true, departments: true }
            })
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <header className="bg-white dark:bg-gray-800 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
                    <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <LucideLayoutDashboard className="h-6 w-6 text-blue-600" />
                        My Dashboards
                    </h1>
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                            {session.user.name || session.user.email}
                        </span>
                        <Link href="/api/auth/signout" className="text-sm text-red-600 hover:text-red-700 font-medium">
                            Sign out
                        </Link>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
                {dashboards.length === 0 ? (
                    <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                        <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-full w-16 h-16 mx-auto flex items-center justify-center mb-4">
                            <LucideLayoutDashboard className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">No dashboards assigned</h3>
                        <p className="mt-1 text-gray-500 max-w-sm mx-auto">
                            You don't have access to any dashboards yet. Please contact your administrator.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {dashboards.map((dash) => (
                            <Link href={`/dashboard/${dash.id}`} key={dash.id} className="group block bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-100 dark:border-gray-700 overflow-hidden">
                                <div className="h-32 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-700 dark:to-gray-800 flex items-center justify-center">
                                    {/* Placeholder for icon or thumbnail */}
                                    <LucideLayoutDashboard className="w-12 h-12 text-blue-200 dark:text-gray-600 group-hover:text-blue-400 transition-colors" />
                                </div>
                                <div className="p-5">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors">
                                            {dash.title}
                                        </h3>
                                        {session.user.role === 'ADMIN' && dash.client && (
                                            <span className="bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase">
                                                {dash.client.name}
                                            </span>
                                        )}
                                    </div>
                                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
                                        {dash.description || "View detailed analytics and reports."}
                                    </p>
                                    <div className="mt-4 flex items-center text-sm font-medium text-blue-600 dark:text-blue-400 group-hover:underline">
                                        Open Dashboard <ArrowRight className="ml-1 w-4 h-4" />
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </main>
        </div>
    )
}
