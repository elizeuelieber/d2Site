import { getServerSession } from "next-auth"
import { redirect, notFound } from "next/navigation"
import { authOptions } from "../../../api/auth/[...nextauth]/route"
import prisma from "@/lib/prisma"
import Link from "next/link"
import { ArrowLeft, AlertCircle } from "lucide-react"
import { getReportConfig } from "@/app/actions"
import PowerBIReport from "@/components/PowerBIEmbed"

export default async function DashboardViewer({ params }: { params: { id: string } }) {
    const session = await getServerSession(authOptions)
    if (!session) redirect("/login")

    const { id } = await params
    const dashboardId = parseInt(id)
    if (isNaN(dashboardId)) notFound()

    // 1. Check permissions and get dashboard
    const dashboard = await prisma.dashboard.findUnique({
        where: { id: dashboardId },
        include: {
            departments: true
        }
    })

    if (!dashboard) notFound()

    // 2. Access Rule Logic
    let hasAccess = false

    if (session.user.role === 'ADMIN') {
        hasAccess = true
    } else {
        const user = await prisma.user.findUnique({
            where: { id: parseInt(session.user.id) },
            include: { departments: true }
        })

        if (user && user.clientId === dashboard.clientId) {
            // Check department intersection (AND rule)
            const userDeptIds = user.departments.map(d => d.id)
            const dashDeptIds = dashboard.departments.map(d => d.id)

            // If dashboard has no departments, maybe it's global for the client?
            // The user said "classificar... Comercial, Financeiro...". 
            // If the dashboard has NO departments, let's assume it's private/admin-only for now or keep it strict.
            // Following the "AND" rule: must have at least one department in common.
            hasAccess = dashDeptIds.some(id => userDeptIds.includes(id))
        }
    }

    if (!hasAccess) {
        return (
            <div className="flex flex-col items-center justify-center h-screen p-4 text-center">
                <AlertCircle className="w-16 h-16 text-yellow-500 mb-4" />
                <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
                <p className="text-gray-500 mb-6">You don't have permission to view this dashboard area or client.</p>
                <Link href="/dashboard" className="bg-blue-600 text-white px-6 py-2 rounded-lg">Back to Dashboards</Link>
            </div>
        )
    }

    // 2. Log Access
    await prisma.accessLog.create({
        data: {
            userId: parseInt(session.user.id),
            dashboardId: dashboardId
        }
    })

    // 3. Get Embed Config
    const configResult = await getReportConfig(dashboardId)

    return (
        <div className="flex flex-col h-full bg-gray-100 dark:bg-gray-900 overflow-hidden">
            <header className="bg-white dark:bg-gray-800 shadow-sm shrink-0 h-14 flex items-center px-6 justify-between z-10">
                <div className="flex items-center gap-4">
                    <Link href={session.user.role === 'ADMIN' ? '/admin' : '/dashboard'} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors text-gray-500">
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <div>
                        <h1 className="font-bold text-gray-900 dark:text-white leading-tight">{dashboard.title}</h1>
                        <p className="text-xs text-gray-500">{dashboard.description}</p>
                    </div>
                </div>
                <div className="text-xs text-gray-400">
                    Secure Embed Mode
                </div>
            </header>

            <main className="flex-1 relative bg-white dark:bg-gray-900">
                {configResult.success && configResult.config ? (
                    <div className="absolute inset-0">
                        <PowerBIReport
                            accessToken={configResult.config.accessToken}
                            embedUrl={configResult.config.embedUrl}
                            reportId={configResult.config.reportId}
                        />
                    </div>
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center p-8 text-center bg-gray-50">
                        <div className="max-w-md">
                            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                            <h2 className="text-lg font-bold mb-2">Embedding Error</h2>
                            <p className="text-sm text-gray-500 mb-4">
                                {configResult.error || "Failed to load report. Please check your PowerBI Account credentials."}
                            </p>
                            <div className="text-xs text-left bg-gray-100 p-4 rounded border font-mono break-all whitespace-pre-wrap">
                                Ensure your PowerBI URL in the database contains "reportId" and "groupId" parameters.
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    )
}
