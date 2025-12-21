import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "../api/auth/[...nextauth]/route"
import prisma from "@/lib/prisma"
import AdminClient from "./admin-view"

export default async function AdminDashboard() {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "ADMIN") {
        redirect("/")
    }

    const users = await prisma.user.findMany({
        include: {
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
            _count: {
                select: { users: true }
            }
        },
        orderBy: { createdAt: 'desc' }
    })

    return <AdminClient users={users} dashboards={dashboards} currentUserEmail={session.user.email || ""} />
}

