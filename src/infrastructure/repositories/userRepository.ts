import { prisma } from '../db/prismaClient';

export class UserRepository {
    async findById(userId: string) {
        return prisma.user.findUnique({
            where: { id: userId },
        });
    }

    async create(email: string): Promise<{ id: string; email: string }> {
        return prisma.user.create({
            data: { email },
        });
    }

    async upsert(email: string): Promise<{ id: string; email: string }> {
        return prisma.user.upsert({
            where: { email },
            update: {},
            create: { email },
        });
    }
}
