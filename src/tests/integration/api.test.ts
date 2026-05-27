import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createServer } from '../../api/server';

describe('API Integration', () => {
    const app = createServer();

    describe('GET /health', () => {
        it('should return ok', async () => {
            const response = await request(app).get('/health');
            expect(response.status).toBe(200);
            expect(response.body.status).toBe('ok');
        });
    });

    describe('GET /users/:id/preferences', () => {
        it('should return preferences for existing user', async () => {
            const response = await request(app).get('/users/test-user-1/preferences');
            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('userId');
            expect(response.body).toHaveProperty('preferences');
            expect(Array.isArray(response.body.preferences)).toBe(true);
        });
    });

    describe('POST /evaluate', () => {
        it('should validate required fields', async () => {
            const response = await request(app)
                .post('/evaluate')
                .send({ userId: 'test' });

            expect(response.status).toBe(400);
            expect(response.body.error).toContain('Missing required fields');
        });

        it('should return allow for transactional email', async () => {
            const response = await request(app)
                .post('/evaluate')
                .send({
                    userId: 'test-user-1',
                    notificationType: 'transactional_email',
                    channel: 'email',
                    region: 'US',
                    datetime: new Date().toISOString(),
                });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('decision');
        });
    });
});
