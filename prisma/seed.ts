import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcryptjs'
import dotenv from 'dotenv'

dotenv.config()

const prisma = new PrismaClient()

async function main() {
    // 1. Create Default Client
    const defaultClient = await prisma.client.upsert({
        where: { id: 1 },
        update: {},
        create: {
            name: "Det2il Internal",
        }
    })
    console.log({ defaultClient })

    // 2. Create Default PowerBI Account
    const pbiAccount = await prisma.powerBIAccount.upsert({
        where: { id: 1 },
        update: {},
        create: {
            name: "Default PowerBI",
            clientId: "placeholder-client-id",
            clientSecret: "placeholder-secret",
            tenantId: "placeholder-tenant-id"
        }
    })
    console.log({ pbiAccount })

    // 3. Create Admin User
    const password = await bcrypt.hash('@Teste123', 10)
    const user = await prisma.user.upsert({
        where: { email: 'admin@d2site.com' },
        update: {
            role: 'ADMIN',
            clientId: defaultClient.id
        },
        create: {
            email: 'admin@d2site.com',
            name: 'Admin User',
            password,
            role: 'ADMIN',
            clientId: defaultClient.id
        },
    })
    console.log({ user })
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })
