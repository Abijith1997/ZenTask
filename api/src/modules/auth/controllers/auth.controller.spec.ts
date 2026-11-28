import { Test, TestingModule } from '@nestjs/testing';
import type { Request, Response } from 'express';
import { AuthController } from './auth.controller.js';
import { AuthService } from '../services/auth.service.js';
import { AuthGuard } from '../../../common/guards/auth.guard.js';

describe('AuthController', () => {
  let controller: AuthController;

  const cookieSpy = vi.fn();
  const clearCookieSpy = vi.fn();

  const mockResponse = () =>
    ({
      cookie: cookieSpy,
      clearCookie: clearCookieSpy,
    }) as unknown as Response;

  const mockAuthService = {
    createOrRestoreAnonymousSession: vi.fn().mockReturnValue({
      user: { id: 'anon-1', is_anonymous: true, role: 'anonymous' },
      session: { access_token: 'anon-jwt-1', refresh_token: '' },
      profile: null,
      hasProfile: false,
      isAnonymous: true,
      canSync: false,
    }),
    signIn: vi.fn().mockResolvedValue({
      user: { id: 'user-1', email: 'test@example.com' },
      session: { access_token: 'token-1', refresh_token: 'refresh-1' },
      profile: null,
      hasProfile: false,
      isAnonymous: false,
      canSync: true,
    }),
    signUp: vi.fn().mockResolvedValue({
      user: { id: 'user-1', email: 'test@example.com' },
      session: null,
      requiresEmailConfirmation: true,
    }),
    getGoogleOAuthUrl: vi.fn().mockResolvedValue({
      url: 'https://example.supabase.co/auth/v1/authorize?provider=google',
    }),
    verifyGoogleSession: vi.fn().mockResolvedValue({
      user: { id: 'user-1', email: 'test@example.com' },
      session: { access_token: 'token-1', refresh_token: 'refresh-1' },
      profile: null,
      hasProfile: false,
      isAnonymous: false,
      canSync: true,
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('issues an anonymous user token and sets cookie', () => {
    const res = mockResponse();
    const req = { headers: {} } as Request;
    const result = controller.createAnonymousSession(req, res);
    expect(result.isAnonymous).toBe(true);
    expect(result.canSync).toBe(false);
    expect(result.session.access_token).toBe('anon-jwt-1');
    expect(cookieSpy).toHaveBeenCalled();
  });

  it('signs in with email and password via AuthService', async () => {
    const res = mockResponse();
    const result = await controller.signIn(
      { email: 'test@example.com', password: 'secret' },
      res,
    );
    expect(result.session?.access_token).toBe('token-1');
    expect(result.canSync).toBe(true);
  });

  it('returns Google OAuth authorize URL', async () => {
    const result = await controller.getGoogleUrl(
      'http://localhost:5173/auth/callback',
    );
    expect(result.url).toContain('provider=google');
  });
});
