import { getServerSession } from "next-auth"
import { redirect, notFound } from "next/navigation"
import { authOptions } from "../../../api/auth/[...nextauth]/route"
import prisma from "@/lib/prisma"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Dashboard } from "@prisma/client"

interface Props {
    params: { id: string }
}

export default async function DashboardViewer({ params }: Props) {
    const session = await getServerSession(authOptions)

    if (!session) {
        redirect("/login")
    }

    const dashboardId = parseInt(params.id)
    if (isNaN(dashboardId)) notFound()

    // Check access
    const assignment = await prisma.userDashboard.findUnique({
        where: {
            userId_dashboardId: {
                userId: parseInt(session.user.id),
                dashboardId: dashboardId
            }
        },
        include: {
            dashboard: true
        }
    })

    // Admins can view any dashboard? Optional logic.
    let dashboard: Dashboard | null | undefined = assignment?.dashboard

    if (!dashboard && session.user.role === 'ADMIN') {
        dashboard = await prisma.dashboard.findUnique({ where: { id: dashboardId } })
    }

    if (!dashboard) {
        // Access Denied or Not Found
        return (
            <div className="min-h-screen flex items-center justify-center flex-col gap-4">
                <h1 className="text-2xl font-bold">Access Denied</h1>
                <p>You do not have permission to view this dashboard.</p>
                <Link href="/dashboard" className="text-blue-600 hover:underline">Back to Dashboard</Link>
            </div>
        )
    }

    // 3. Log Access
    await prisma.accessLog.create({
        data: {
            userId: parseInt(session.user.id),
            dashboardId: dashboardId
        }
    })

    return (
        <div className="flex flex-col h-[calc(100vh-64px)] bg-gray-100 dark:bg-gray-900">
            <header className="bg-white dark:bg-gray-800 shadow-sm shrink-0 h-16 flex items-center px-6 justify-between">
                <div className="flex items-center gap-4">
                    <Link href={session.user.role === 'ADMIN' ? '/admin' : '/dashboard'} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors text-gray-500">
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <h1 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                        {dashboard.title}
                    </h1>
                </div>
            </header>
            <main className="flex-1 overflow-hidden relative">
                <iframe
                    src={dashboard.url}
                    className="w-full h-full border-0"
                    allowFullScreen
                />
            </main>
        </div>
    )
}
