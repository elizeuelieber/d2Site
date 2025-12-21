"use server"

import prisma from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { revalidatePath } from "next/cache"

export async function createUser(formData: FormData) {
    const name = formData.get("name") as string
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const role = formData.get("role") as string || "USER"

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
            },
        })
        revalidatePath("/admin")
        return { success: true }
    } catch (error) {
        return { error: "Failed to create user. Email might already exist." }
    }
}

export async function createDashboard(formData: FormData) {
    const title = formData.get("title") as string
    const url = formData.get("url") as string
    const description = formData.get("description") as string

    if (!title || !url) {
        return { error: "Title and URL are required" }
    }

    try {
        await prisma.dashboard.create({
            data: {
                title,
                url,
                description,
            },
        })
        revalidatePath("/admin")
        return { success: true }
    } catch (error) {
        return { error: "Failed to create dashboard" }
    }
}

export async function deleteUser(userId: number) {
    try {
        // Delete assignments first (cascade usually handles this but Prisma needs explicit delete sometimes if relation not configured with onDelete: Cascade)
        // Our schema didn't specify onDelete cascade explicitly on relation fields, but let's try direct deletion. 
        // Actually, UserDashboard is a separate model.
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
        await prisma.userDashboard.deleteMany({ where: { dashboardId } })
        await prisma.dashboard.delete({ where: { id: dashboardId } })
        revalidatePath("/admin")
        return { success: true }
    } catch (e) {
        return { error: "Failed to delete dashboard" }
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
