import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "../api/auth/[...nextauth]/route"
import prisma from "@/lib/prisma"
import { LucideBarChart3, LucideUsers, LucideLayoutDashboard, LucideBuilding } from "lucide-react"

async function getStats() {
  const totalUsers = await prisma.user.count()
  const totalClients = await prisma.client.count()
  const totalDashboards = await prisma.dashboard.count()
  const recentLogs = await prisma.accessLog.findMany({
    take: 5,
    orderBy: { timestamp: 'desc' },
    include: {
      user: { include: { client: true } },
      dashboard: true
    }
  })

  // Simple aggregations
  const usersByClient = await prisma.client.findMany({
    select: {
      name: true,
      _count: { select: { users: true } }
    }
  })

  return { totalUsers, totalClients, totalDashboards, recentLogs, usersByClient }
}

export default async function Home() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/login")
  }

  if (session.user.role !== 'ADMIN') {
    redirect("/dashboard")
  }

  const stats = await getStats()

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8 text-gray-900 dark:text-white">Overview</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Total Clients" value={stats.totalClients} icon={<LucideBuilding className="text-blue-500" />} />
        <StatCard title="Total Users" value={stats.totalUsers} icon={<LucideUsers className="text-green-500" />} />
        <StatCard title="Active Dashboards" value={stats.totalDashboards} icon={<LucideLayoutDashboard className="text-purple-500" />} />
        <StatCard title="Total Views" value={await prisma.accessLog.count()} icon={<LucideBarChart3 className="text-orange-500" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-lg font-semibold mb-4">Users per Client</h2>
          <div className="space-y-4">
            {stats.usersByClient.map(client => (
              <div key={client.name} className="flex items-center justify-between">
                <span className="text-gray-600 dark:text-gray-300">{client.name}</span>
                <span className="font-semibold">{client._count.users}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-lg font-semibold mb-4">Recent Access Activity</h2>
          <div className="space-y-4">
            {stats.recentLogs.map(log => (
              <div key={log.id} className="flex flex-col border-b border-gray-100 dark:border-gray-700 pb-2 last:border-0">
                <div className="flex justify-between items-start">
                  <span className="font-medium text-sm text-gray-900 dark:text-white">
                    {log.user.name || log.user.email}
                  </span>
                  <span className="text-xs text-gray-500">
                    {log.timestamp.toLocaleTimeString()}
                  </span>
                </div>
                <span className="text-xs text-blue-600 dark:text-blue-400">
                  Viewed: {log.dashboard.title}
                </span>
                <span className="text-xs text-gray-400">
                  Client: {log.user.client?.name || "N/A"}
                </span>
              </div>
            ))}
            {stats.recentLogs.length === 0 && <p className="text-gray-500 text-sm">No activity recorded yet.</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, icon }: { title: string, value: number, icon: React.ReactNode }) {
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</h3>
      </div>
      <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
        {icon}
      </div>
    </div>
  )
}
