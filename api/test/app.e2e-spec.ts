import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('/ (GET) returns Hello World!', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('/health (GET) verifies Supabase connection', async () => {
    const res = await request(app.getHttpServer()).get('/health').expect(200);
    expect(res.body.status).toBe('ok');
  });

  it('/auth/anonymous (POST) assigns a token & cookie and works with /auth/me without cloud sync', async () => {
    const anonRes = await request(app.getHttpServer())
      .post('/auth/anonymous')
      .expect(200);

    expect(anonRes.body.isAnonymous).toBe(true);
    expect(anonRes.body.canSync).toBe(false);
    expect(anonRes.body.session.access_token).toBeTruthy();
    expect(anonRes.headers['set-cookie']?.[0]).toContain('zentask_token=');

    const token = anonRes.body.session.access_token as string;
    const userId = anonRes.body.user.id as string;

    // Works as a signed-in user on /auth/me using Bearer token
    const meRes = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(meRes.body.user.id).toBe(userId);
    expect(meRes.body.isAnonymous).toBe(true);
    expect(meRes.body.canSync).toBe(false);

    // Also restores the same anonymous user when passing cookie back
    const restoredRes = await request(app.getHttpServer())
      .post('/auth/anonymous')
      .set('Cookie', [`zentask_token=${token}`])
      .expect(200);

    expect(restoredRes.body.user.id).toBe(userId);

    // Blocks cross-device cloud profile sync for anonymous token
    await request(app.getHttpServer())
      .post('/auth/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({
        firstName: 'Anon',
        lastName: 'User',
        displayName: 'Anon',
      })
      .expect(403);
  });

  it('/auth/google/url (GET) returns Google OAuth authorize URL', async () => {
    const res = await request(app.getHttpServer())
      .get('/auth/google/url')
      .query({ redirectTo: 'http://localhost:5173/auth/callback' })
      .expect(200);
    expect(res.body.url).toContain('provider=google');
  });

  it('/auth/google (GET) redirects 302 to Google OAuth flow', async () => {
    const res = await request(app.getHttpServer())
      .get('/auth/google')
      .query({ redirectTo: 'http://localhost:5173/auth/callback' })
      .expect(302);
    expect(res.headers.location).toContain('provider=google');
  });

  it('/auth/me (GET) rejects unauthenticated requests with 401', () => {
    return request(app.getHttpServer()).get('/auth/me').expect(401);
  });
});
