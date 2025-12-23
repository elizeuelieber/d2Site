"use server"

import prisma from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { revalidatePath } from "next/cache"

export async function createUser(formData: FormData) {
    const name = formData.get("name") as string
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const role = formData.get("role") as string || "USER"
    const clientId = formData.get("clientId") ? parseInt(formData.get("clientId") as string) : null
    const departmentIds = formData.getAll("departmentIds").map(id => parseInt(id as string))

    if (!email || !password) {
        return { error: "Email and password are required" }
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10)
        await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role,
                clientId,
                departments: {
                    connect: departmentIds.map(id => ({ id }))
                }
            },
        })
        revalidatePath("/admin")
        return { success: true }
    } catch (error) {
        console.error(error)
        return { error: "Failed to create user. Email might already exist." }
    }
}

export async function updateUser(userId: number, formData: FormData) {
    const name = formData.get("name") as string
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const role = formData.get("role") as string
    const clientId = formData.get("clientId") ? parseInt(formData.get("clientId") as string) : null
    const departmentIds = formData.getAll("departmentIds").map(id => parseInt(id as string))

    try {
        const data: any = {
            name,
            email,
            role,
            clientId,
            departments: {
                set: departmentIds.map(id => ({ id }))
            }
        }

        if (password && password.trim() !== "") {
            data.password = await bcrypt.hash(password, 10)
        }

        await prisma.user.update({
            where: { id: userId },
            data
        })

        revalidatePath("/admin")
        return { success: true }
    } catch (error) {
        console.error(error)
        return { error: "Failed to update user." }
    }
}

export async function createDashboard(formData: FormData) {
    const title = formData.get("title") as string
    const reportId = formData.get("reportId") as string
    const groupId = formData.get("groupId") as string
    const description = formData.get("description") as string
    const clientId = formData.get("clientId") ? parseInt(formData.get("clientId") as string) : null
    const powerBiAccountId = formData.get("powerBiAccountId") ? parseInt(formData.get("powerBiAccountId") as string) : null
    const departmentIds = formData.getAll("departmentIds").map(id => parseInt(id as string))

    if (!title || !reportId || !groupId) {
        return { error: "Title, Report ID and Workspace ID are required" }
    }

    try {
        await prisma.dashboard.create({
            data: {
                title,
                reportId,
                groupId,
                description,
                clientId,
                powerBiAccountId,
                departments: {
                    connect: departmentIds.map(id => ({ id }))
                }
            },
        })
        revalidatePath("/admin")
        return { success: true }
    } catch (error) {
        console.error(error)
        return { error: "Failed to create dashboard" }
    }
}

export async function updateDashboard(dashboardId: number, formData: FormData) {
    const title = formData.get("title") as string
    const reportId = formData.get("reportId") as string
    const groupId = formData.get("groupId") as string
    const description = formData.get("description") as string
    const clientId = formData.get("clientId") ? parseInt(formData.get("clientId") as string) : null
    const powerBiAccountId = formData.get("powerBiAccountId") ? parseInt(formData.get("powerBiAccountId") as string) : null
    const departmentIds = formData.getAll("departmentIds").map(id => parseInt(id as string))

    if (!title || !reportId || !groupId) {
        return { error: "Title, Report ID and Workspace ID are required" }
    }

    try {
        await prisma.dashboard.update({
            where: { id: dashboardId },
            data: {
                title,
                reportId,
                groupId,
                description,
                clientId,
                powerBiAccountId,
                departments: {
                    set: departmentIds.map(id => ({ id }))
                }
            },
        })
        revalidatePath("/admin")
        return { success: true }
    } catch (error) {
        console.error(error)
        return { error: "Failed to update dashboard" }
    }
}

export async function createClient(formData: FormData) {
    const name = formData.get("name") as string
    if (!name) return { error: "Name is required" }
    try {
        await prisma.client.create({ data: { name } })
        revalidatePath("/admin")
        return { success: true }
    } catch (e) { return { error: "Failed to create client" } }
}

export async function updateClient(id: number, formData: FormData) {
    const name = formData.get("name") as string
    if (!name) return { error: "Name is required" }
    try {
        await prisma.client.update({
            where: { id },
            data: { name }
        })
        revalidatePath("/admin")
        return { success: true }
    } catch (e) { return { error: "Failed to update client" } }
}


export async function createPowerBIAccount(formData: FormData) {
    const name = formData.get("name") as string
    const clientId = formData.get("clientId") as string
    const clientSecret = formData.get("clientSecret") as string
    const tenantId = formData.get("tenantId") as string

    if (!name || !clientId || !clientSecret) return { error: "Missing fields" }

    try {
        await prisma.powerBIAccount.create({
            data: { name, clientId, clientSecret, tenantId }
        })
        revalidatePath("/admin")
        return { success: true }
    } catch (e) { return { error: "Failed to create PowerBI Account" } }
}

export async function updatePowerBIAccount(id: number, formData: FormData) {
    const name = formData.get("name") as string
    const clientId = formData.get("clientId") as string
    const clientSecret = formData.get("clientSecret") as string
    const tenantId = formData.get("tenantId") as string

    if (!name || !clientId) return { error: "Missing fields" }

    try {
        const data: any = { name, clientId, tenantId }
        if (clientSecret && clientSecret.trim() !== "") {
            data.clientSecret = clientSecret
        }

        await prisma.powerBIAccount.update({
            where: { id },
            data
        })
        revalidatePath("/admin")
        return { success: true }
    } catch (e) { return { error: "Failed to update PowerBI Account" } }
}


export async function deleteUser(userId: number) {
    try {
        // Delete dependencies
        await prisma.accessLog.deleteMany({ where: { userId } })
        await prisma.userDashboard.deleteMany({ where: { userId } })

        await prisma.user.delete({ where: { id: userId } })
        revalidatePath("/admin")
        return { success: true }
    } catch (e) {
        return { error: "Failed to delete user" }
    }
}

export async function deleteDashboard(dashboardId: number) {
    try {
        // Delete dependencies
        await prisma.accessLog.deleteMany({ where: { dashboardId } })
        await prisma.userDashboard.deleteMany({ where: { dashboardId } })

        await prisma.dashboard.delete({ where: { id: dashboardId } })
        revalidatePath("/admin")
        return { success: true }
    } catch (e) {
        return { error: "Failed to delete dashboard" }
    }
}

export async function deleteClient(id: number) {
    try {
        // Nullify client references in users and dashboards instead of cascading delete
        await prisma.user.updateMany({
            where: { clientId: id },
            data: { clientId: null }
        })
        await prisma.dashboard.updateMany({
            where: { clientId: id },
            data: { clientId: null }
        })

        await prisma.client.delete({ where: { id } })
        revalidatePath("/admin")
        return { success: true }
    } catch (e) { return { error: "Failed to delete client" } }
}

export async function deletePowerBIAccount(id: number) {
    try {
        await prisma.powerBIAccount.delete({ where: { id } })
        revalidatePath("/admin")
        return { success: true }
    } catch (e) { return { error: "Failed to delete PowerBI Account" } }
}

export async function createDepartment(formData: FormData) {
    const name = formData.get("name") as string
    if (!name) return { error: "Name is required" }
    try {
        await prisma.department.create({ data: { name } })
        revalidatePath("/admin")
        return { success: true }
    } catch (e) { return { error: "Failed to create department" } }
}

export async function updateDepartment(id: number, formData: FormData) {
    const name = formData.get("name") as string
    if (!name) return { error: "Name is required" }
    try {
        await prisma.department.update({
            where: { id },
            data: { name }
        })
        revalidatePath("/admin")
        return { success: true }
    } catch (e) { return { error: "Failed to update department" } }
}


export async function deleteDepartment(id: number) {
    try {
        await prisma.department.delete({ where: { id } })
        revalidatePath("/admin")
        return { success: true }
    } catch (e) { return { error: "Failed to delete department" } }
}

import { getEmbedConfig } from "@/lib/powerbi"

export async function getReportConfig(dashboardId: number) {
    try {
        const dashboard = await prisma.dashboard.findUnique({
            where: { id: dashboardId },
            include: { powerBiAccount: true }
        })

        if (!dashboard || !dashboard.powerBiAccount) {
            return { error: "Dashboard or PowerBI Account not found" }
        }

        const config = await getEmbedConfig(
            {
                clientId: dashboard.powerBiAccount.clientId,
                clientSecret: dashboard.powerBiAccount.clientSecret,
                tenantId: dashboard.powerBiAccount.tenantId
            },
            dashboard.reportId,
            dashboard.groupId
        )

        return { success: true, config }
    } catch (e: any) {
        return { error: e.message || "Failed to fetch PowerBI token" }
    }
}

export async function toggleAssignment(userId: number, dashboardId: number, assign: boolean) {
    try {
        if (assign) {
            await prisma.userDashboard.create({
                data: {
                    userId,
                    dashboardId
                }
            })
        } else {
            await prisma.userDashboard.delete({
                where: {
                    userId_dashboardId: {
                        userId,
                        dashboardId
                    }
                }
            })
        }
        revalidatePath("/admin")
        return { success: true }
    } catch (e) {
        return { error: "Failed to update assignment" }
    }
}
