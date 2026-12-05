import { NextRequest } from 'next/server';
import { rateLimit } from '@/lib/security';

describe('rate-limit client identification', () => {
  const originalTrustedProxy = process.env.TRUSTED_PROXY;

  afterEach(() => {
    if (originalTrustedProxy === undefined) delete process.env.TRUSTED_PROXY;
    else process.env.TRUSTED_PROXY = originalTrustedProxy;
  });

  it('does not let an untrusted forwarding header split the anonymous bucket', async () => {
    delete process.env.TRUSTED_PROXY;
    const limiter = rateLimit({ windowMs: 60_000, maxRequests: 1, keyPrefix: 'test-untrusted-ip' });
    const first = new NextRequest('http://localhost/', {
      headers: { 'x-forwarded-for': '198.51.100.10' },
    });
    const spoofed = new NextRequest('http://localhost/', {
      headers: { 'x-forwarded-for': '203.0.113.20' },
    });

    expect((await limiter(first)).allowed).toBe(true);
    expect((await limiter(spoofed)).allowed).toBe(false);
  });

  it('uses a valid x-real-ip only when the trusted proxy contract is enabled', async () => {
    process.env.TRUSTED_PROXY = 'true';
    const limiter = rateLimit({ windowMs: 60_000, maxRequests: 1, keyPrefix: 'test-trusted-ip' });
    const requestFor = (ip: string) => new NextRequest('http://localhost/', {
      headers: { 'x-real-ip': ip },
    });

    expect((await limiter(requestFor('198.51.100.10'))).allowed).toBe(true);
    expect((await limiter(requestFor('203.0.113.20'))).allowed).toBe(true);
    expect((await limiter(requestFor('198.51.100.10'))).allowed).toBe(false);
  });

  it('falls back to the shared anonymous bucket for an invalid trusted address', async () => {
    process.env.TRUSTED_PROXY = 'true';
    const limiter = rateLimit({ windowMs: 60_000, maxRequests: 1, keyPrefix: 'test-invalid-ip' });

    expect((await limiter(new NextRequest('http://localhost/', {
      headers: { 'x-real-ip': 'not-an-ip' },
    }))).allowed).toBe(true);
    expect((await limiter(new NextRequest('http://localhost/'))).allowed).toBe(false);
  });
});
