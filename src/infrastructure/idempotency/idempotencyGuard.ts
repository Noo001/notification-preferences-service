import { prisma } from '../db/prismaClient';

const IDEMPOTENCY_TTL_SECONDS = 24 * 60 * 60; // 24 часа

export interface IdempotencyResult<T> {
    wasCached: boolean;
    result: T;
}

export async function withIdempotency<T>(
    key: string,
    operation: () => Promise<T>
): Promise<IdempotencyResult<T>> {
    // Пытаемся найти существующую запись
    const existing = await prisma.idempotencyRecord.findUnique({
        where: { key },
    });

    if (existing) {
        // Проверяем, не истек ли срок
        if (existing.expiresAt > new Date()) {
            return {
                wasCached: true,
                result: existing.response as T,
            };
        }
        // Если истек, удаляем
        await prisma.idempotencyRecord.delete({ where: { key } });
    }

    // Выполняем операцию
    const result = await operation();

    // Сохраняем результат
    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + IDEMPOTENCY_TTL_SECONDS);

    await prisma.idempotencyRecord.create({
        data: {
            key,
            response: result as any,
            expiresAt,
        },
    });

    return {
        wasCached: false,
        result,
    };
}
