import dns from 'node:dns/promises';
import net from 'node:net';
import type { NextFunction, Request, Response } from 'express';

const PRIVATE_HOST_SUFFIXES = ['.local', '.internal', '.localhost', '.arpa'];

export function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

export function isPrivateOrReservedIp(ipRaw: string): boolean {
  const ip = ipRaw.trim().toLowerCase();
  if (!ip) return true;

  // Unwrap IPv4-mapped IPv6 addresses like ::ffff:127.0.0.1
  if (ip.startsWith('::ffff:')) {
    const mapped = ip.slice(7);
    if (net.isIPv4(mapped)) {
      return isPrivateOrReservedIp(mapped);
    }
  }

  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
      return true;
    }
    const [a, b] = parts;
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
    if (a >= 224) return true; // multicast/reserved
    return false;
  }

  if (net.isIPv6(ip)) {
    if (ip === '::' || ip === '::1') return true;
    if (ip.startsWith('fc') || ip.startsWith('fd')) return true; // fc00::/7 ULA
    if (ip.startsWith('fe8') || ip.startsWith('fe9') || ip.startsWith('fea') || ip.startsWith('feb')) {
      return true; // fe80::/10 link-local
    }
    return false;
  }

  return true;
}

export async function validateSafeRemoteUrl(
  rawUrl: string,
  options: { allowedHosts?: string[]; allowHttp?: boolean } = {},
): Promise<{ ok: true; url: URL } | { ok: false; reason: string }> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { ok: false, reason: 'Malformed URL.' };
  }

  const proto = parsed.protocol.toLowerCase();
  if (proto !== 'https:' && !(options.allowHttp && proto === 'http:')) {
    return { ok: false, reason: 'Only HTTPS URLs are permitted.' };
  }

  if (parsed.username || parsed.password) {
    return { ok: false, reason: 'URLs with embedded credentials are not allowed.' };
  }

  if (parsed.port && parsed.port !== '443' && !(options.allowHttp && parsed.port === '80')) {
    return { ok: false, reason: 'Non-standard remote ports are blocked.' };
  }

  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === 'localhost' ||
    PRIVATE_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix))
  ) {
    return { ok: false, reason: 'Local or internal hostnames are blocked.' };
  }

  if (net.isIP(host) && isPrivateOrReservedIp(host)) {
    return { ok: false, reason: 'Private or loopback IP targets are blocked.' };
  }

  if (options.allowedHosts && options.allowedHosts.length > 0) {
    const hostAllowed = options.allowedHosts.some((allowed) => {
      const clean = allowed.trim().toLowerCase();
      return clean && (host === clean || host.endsWith(`.${clean}`));
    });
    if (!hostAllowed) {
      return { ok: false, reason: 'Remote host is not on the trusted asset allowlist.' };
    }
  }

  if (!net.isIP(host)) {
    try {
      const addresses = await dns.lookup(host, { all: true, verbatim: true });
      if (!addresses || addresses.length === 0) {
        return { ok: false, reason: 'Unable to resolve remote hostname.' };
      }
      if (addresses.some((entry) => isPrivateOrReservedIp(entry.address))) {
        return { ok: false, reason: 'Resolved address points to a restricted network range.' };
      }
    } catch {
      return { ok: false, reason: 'Hostname DNS resolution failed.' };
    }
  }

  return { ok: true, url: parsed };
}

export function createIpRateLimiter(options: {
  windowMs: number;
  max: number;
  message: string;
}) {
  const buckets = new Map<string, number[]>();

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const ip = getClientIp(req);
    const existing = buckets.get(ip) ?? [];
    const active = existing.filter((ts) => now - ts < options.windowMs);

    if (active.length >= options.max) {
      const retryAfterSec = Math.max(1, Math.ceil((options.windowMs - (now - active[0])) / 1000));
      buckets.set(ip, active);
      return res
        .status(429)
        .set('Retry-After', String(retryAfterSec))
        .json({ error: options.message });
    }

    active.push(now);
    buckets.set(ip, active);

    // Opportunistic cleanup so map stays bounded
    if (buckets.size > 5000) {
      for (const [key, list] of buckets.entries()) {
        if (list.every((ts) => now - ts >= options.windowMs)) {
          buckets.delete(key);
        }
      }
    }

    return next();
  };
}

export function securityHeadersMiddleware(req: Request, res: Response, next: NextFunction): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-DNS-Prefetch-Control', 'off');

  const proto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  if (process.env.NODE_ENV === 'production' && (req.secure || proto.includes('https'))) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  next();
}
