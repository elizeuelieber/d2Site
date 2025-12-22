import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "../../api/auth/[...nextauth]/route"
import prisma from "@/lib/prisma"
import AdminClient from "./admin-view"

export default async function AdminDashboard() {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "ADMIN") {
        redirect("/")
    }

    const users = await prisma.user.findMany({
        include: {
            client: true,
            departments: true,
            access: {
                select: { dashboardId: true }
            },
            _count: {
                select: { access: true }
            }
        },
        orderBy: { createdAt: 'desc' }
    })

    const dashboards = await prisma.dashboard.findMany({
        include: {
            client: true,
            powerBiAccount: true,
            departments: true,
            _count: {
                select: { users: true }
            }
        },
        orderBy: { createdAt: 'desc' }
    })

    const clients = await prisma.client.findMany({
        include: {
            _count: { select: { users: true, dashboards: true } }
        },
        orderBy: { name: 'asc' }
    })

    const pbiAccounts = await prisma.powerBIAccount.findMany({
        include: {
            _count: { select: { dashboards: true } }
        },
        orderBy: { name: 'asc' }
    })

    const departments = await prisma.department.findMany({
        include: {
            _count: { select: { users: true, dashboards: true } }
        },
        orderBy: { name: 'asc' }
    })

    return <AdminClient
        users={users}
        dashboards={dashboards}
        clients={clients}
        pbiAccounts={pbiAccounts}
        departments={departments}
        currentUserEmail={session.user.email || ""}
    />
}

