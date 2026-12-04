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

export async function deleteFromCloudinary(
  publicId: string | null | undefined,
  resourceType: 'image' | 'raw' | 'auto' = 'image',
): Promise<boolean> {
  if (!publicId) return false;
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
