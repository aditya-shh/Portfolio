import crypto from 'node:crypto';

export interface CloudinaryUploadResult {
  url: string;
  publicId: string;
  resourceType: 'image' | 'raw' | 'video' | string;
  assetType: 'image' | 'pdf';
  bytes: number;
  format: string;
}

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

export function getCloudinaryConfig(): {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
} | null {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();

  if (!cloudName || !apiKey || !apiSecret) {
    return null;
  }

  return { cloudName, apiKey, apiSecret };
}

export function isCloudinaryConfigured(): boolean {
  return getCloudinaryConfig() !== null;
}

export function validateUploadedFile(
  buffer: Buffer,
  declaredMime: string,
): { valid: boolean; detectedType: 'image' | 'pdf' | null; error?: string } {
  if (!ALLOWED_MIME_TYPES.has(declaredMime)) {
    return {
      valid: false,
      detectedType: null,
      error: 'Unsupported file type. Allowed formats: JPEG, PNG, WebP, or PDF.',
    };
  }

  if (buffer.length < 8) {
    return { valid: false, detectedType: null, error: 'Uploaded file appears empty or corrupted.' };
  }

  // Magic-byte signature checks
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng =
    buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  const isWebp =
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';
  const isPdf = buffer.subarray(0, 5).toString('ascii') === '%PDF-';

  if (declaredMime === 'application/pdf') {
    if (!isPdf) {
      return { valid: false, detectedType: null, error: 'File content does not match PDF format.' };
    }
    return { valid: true, detectedType: 'pdf' };
  }

  if (!isJpeg && !isPng && !isWebp) {
    return {
      valid: false,
      detectedType: null,
      error: 'File content does not match a valid JPEG, PNG, or WebP image.',
    };
  }

  return { valid: true, detectedType: 'image' };
}

function signCloudinaryParams(params: Record<string, string>, apiSecret: string): string {
  const sortedKeys = Object.keys(params).sort();
  const serialized = sortedKeys.map((key) => `${key}=${params[key]}`).join('&');
  return crypto
    .createHash('sha1')
    .update(`${serialized}${apiSecret}`)
    .digest('hex');
}

export async function uploadBufferToCloudinary(
  buffer: Buffer,
  mimetype: string,
  originalName: string,
  folderSegment: string,
): Promise<CloudinaryUploadResult> {
  const cfg = getCloudinaryConfig();
  if (!cfg) {
    throw new Error(
      'Cloudinary is not configured yet. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in environment variables.',
    );
  }

  const check = validateUploadedFile(buffer, mimetype);
  if (!check.valid || !check.detectedType) {
    throw new Error(check.error || 'Invalid uploaded file.');
  }

  const cleanFolder = `aditya-portfolio/${folderSegment.replace(/[^a-zA-Z0-9_-]/g, '') || 'uploads'}`;
  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = signCloudinaryParams(
    { folder: cleanFolder, timestamp },
    cfg.apiSecret,
  );

  const form = new FormData();
  const blob = new Blob([new Uint8Array(buffer)], { type: mimetype });
  form.append('file', blob, originalName.replace(/[^a-zA-Z0-9._-]/g, '_') || 'asset');
  form.append('api_key', cfg.apiKey);
  form.append('timestamp', timestamp);
  form.append('folder', cleanFolder);
  form.append('signature', signature);

  const resourceTypeEndpoint = check.detectedType === 'pdf' ? 'raw' : 'image';
  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/${resourceTypeEndpoint}/upload`;

  const response = await fetch(endpoint, {
    method: 'POST',
    body: form,
  });

  const payload = (await response.json()) as {
    secure_url?: string;
    public_id?: string;
    resource_type?: string;
    bytes?: number;
    format?: string;
    error?: { message?: string };
  };

  if (!response.ok || !payload.secure_url || !payload.public_id) {
    throw new Error(payload.error?.message || 'Cloudinary upload failed.');
  }

  return {
    url: payload.secure_url,
    publicId: payload.public_id,
    resourceType: payload.resource_type || resourceTypeEndpoint,
    assetType: check.detectedType,
    bytes: payload.bytes ?? buffer.length,
    format: payload.format || (check.detectedType === 'pdf' ? 'pdf' : 'png'),
  };
}

export interface CloudinaryAssetItem {
  publicId: string;
  url: string;
  resourceType: 'image' | 'raw';
  assetType: 'image' | 'pdf';
  format: string;
  bytes: number;
  width?: number;
  height?: number;
  createdAt: string;
  folder: string;
}

export interface ParsedCloudinaryUrl {
  cloudName: string;
  resourceType: 'image' | 'raw';
  publicId: string;
}

export function parseCloudinaryUrl(rawUrl: string): ParsedCloudinaryUrl | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname.toLowerCase() !== 'res.cloudinary.com') {
      return null;
    }

    const parts = parsed.pathname.split('/').filter(Boolean);
    // Expected shapes:
    // /<cloudName>/<resourceType>/upload/[v123456/]<publicId...>
    // /<cloudName>/<resourceType>/upload/s--sig--/[v123456/]<publicId...>
    if (parts.length < 4) return null;
    const cloudName = decodeURIComponent(parts[0]);
    const resourceTypeRaw = parts[1];
    const deliveryType = parts[2];
    if ((resourceTypeRaw !== 'image' && resourceTypeRaw !== 'raw') || deliveryType !== 'upload') {
      return null;
    }

    let idx = 3;
    if (parts[idx]?.startsWith('s--') && parts[idx].endsWith('--')) {
      idx += 1;
    }
    if (parts[idx] && /^v\d+$/.test(parts[idx])) {
      idx += 1;
    }
    if (idx >= parts.length) return null;

    let publicId = parts.slice(idx).map((seg) => decodeURIComponent(seg)).join('/');
    // For image assets, strip extension since Cloudinary image public_id normally omits the extension
    if (resourceTypeRaw === 'image') {
      publicId = publicId.replace(/\.[a-zA-Z0-9]+$/, '');
    }

    if (!publicId) return null;
    return {
      cloudName,
      resourceType: resourceTypeRaw,
      publicId,
    };
  } catch {
    return null;
  }
}

export async function fetchCloudinaryAssetSigned(
  publicId: string,
  resourceType: 'image' | 'raw' = 'raw',
): Promise<{ buffer: Buffer; contentType: string | null } | null> {
  const cfg = getCloudinaryConfig();
  if (!cfg || !publicId || !publicId.startsWith('aditya-portfolio/')) {
    return null;
  }

  const attemptDownload = async (targetType: 'image' | 'raw') => {
    const timestamp = String(Math.floor(Date.now() / 1000));
    const signParams: Record<string, string> = {
      public_id: publicId,
      timestamp,
      type: 'upload',
    };
    const signature = signCloudinaryParams(signParams, cfg.apiSecret);

    const qs = new URLSearchParams({
      api_key: cfg.apiKey,
      public_id: publicId,
      timestamp,
      type: 'upload',
      signature,
    });

    const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/${targetType}/download?${qs.toString()}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const res = await fetch(endpoint, { signal: controller.signal });
      if (!res.ok) return null;
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length === 0) return null;
      return {
        buffer: buf,
        contentType: res.headers.get('content-type'),
      };
    } catch {
      return null;
    } finally {
      clearTimeout(timeout);
    }
  };

  const primary = await attemptDownload(resourceType);
  if (primary) return primary;

  // Fallback in case a PDF was stored under image resourceType or vice versa
  const alternateType = resourceType === 'raw' ? 'image' : 'raw';
  return attemptDownload(alternateType);
}

export async function pingCloudinary(): Promise<{
  configured: boolean;
  connected: boolean;
  cloudName: string | null;
}> {
  const cfg = getCloudinaryConfig();
  if (!cfg) {
    return { configured: false, connected: false, cloudName: null };
  }

  const auth = Buffer.from(`${cfg.apiKey}:${cfg.apiSecret}`).toString('base64');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  try {
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/ping`,
      {
        headers: { Authorization: `Basic ${auth}` },
        signal: controller.signal,
      },
    );
    return {
      configured: true,
      connected: res.ok,
      cloudName: cfg.cloudName,
    };
  } catch {
    return { configured: true, connected: false, cloudName: cfg.cloudName };
  } finally {
    clearTimeout(timeout);
  }
}

interface CloudinaryAdminResource {
  public_id: string;
  secure_url?: string;
  resource_type?: string;
  format?: string;
  bytes?: number;
  width?: number;
  height?: number;
  created_at?: string;
  asset_folder?: string;
}

export async function listCloudinaryFiles(
  prefix = 'aditya-portfolio/',
): Promise<{ connected: boolean; cloudName: string | null; items: CloudinaryAssetItem[] }> {
  const cfg = getCloudinaryConfig();
  if (!cfg) {
    return { connected: false, cloudName: null, items: [] };
  }

  const auth = Buffer.from(`${cfg.apiKey}:${cfg.apiSecret}`).toString('base64');

  const fetchType = async (resourceType: 'image' | 'raw'): Promise<{ ok: boolean; resources: CloudinaryAdminResource[] }> => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const qs = new URLSearchParams({
        prefix,
        type: 'upload',
        max_results: '100',
      });
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/resources/${resourceType}?${qs.toString()}`,
        {
          headers: { Authorization: `Basic ${auth}` },
          signal: controller.signal,
        },
      );
      if (!res.ok) return { ok: false, resources: [] };
      const json = (await res.json()) as { resources?: CloudinaryAdminResource[] };
      return { ok: true, resources: Array.isArray(json.resources) ? json.resources : [] };
    } catch {
      return { ok: false, resources: [] };
    } finally {
      clearTimeout(timeout);
    }
  };

  const [imgRes, rawRes] = await Promise.all([fetchType('image'), fetchType('raw')]);
  const connected = imgRes.ok || rawRes.ok;

  const mapItem = (r: CloudinaryAdminResource, fallbackType: 'image' | 'raw'): CloudinaryAssetItem => {
    const resourceType = r.resource_type === 'raw' ? 'raw' : fallbackType;
    const format = (r.format || (r.public_id.endsWith('.pdf') ? 'pdf' : '')).toLowerCase();
    const isPdf = resourceType === 'raw' || format === 'pdf' || r.public_id.toLowerCase().endsWith('.pdf');
    const folderParts = r.public_id.split('/');
    const folder = folderParts.length > 1 ? folderParts.slice(0, -1).join('/') : 'aditya-portfolio';

    return {
      publicId: r.public_id,
      url: r.secure_url || '',
      resourceType,
      assetType: isPdf ? 'pdf' : 'image',
      format: format || (isPdf ? 'pdf' : 'jpg'),
      bytes: Number(r.bytes || 0),
      width: r.width,
      height: r.height,
      createdAt: r.created_at || new Date().toISOString(),
      folder,
    };
  };

  const items = [
    ...imgRes.resources.map((r) => mapItem(r, 'image')),
    ...rawRes.resources.map((r) => mapItem(r, 'raw')),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return {
    connected,
    cloudName: cfg.cloudName,
    items,
  };
}

export async function deleteFromCloudinary(
  publicId: string | null | undefined,
  resourceType: 'image' | 'raw' | 'auto' = 'image',
): Promise<boolean> {
  if (!publicId || !publicId.startsWith('aditya-portfolio/')) return false;
  const cfg = getCloudinaryConfig();
  if (!cfg) return false;

  const timestamp = String(Math.floor(Date.now() / 1000));
  const signature = signCloudinaryParams(
    { public_id: publicId, timestamp },
    cfg.apiSecret,
  );

  const body = new URLSearchParams({
    public_id: publicId,
    api_key: cfg.apiKey,
    timestamp,
    signature,
  });

  const targetType = resourceType === 'auto' ? 'image' : resourceType;
  try {
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/${targetType}/destroy`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      },
    );
    return res.ok;
  } catch {
    return false;
  }
}
