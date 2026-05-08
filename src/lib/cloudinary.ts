import { v2 as cloudinary } from 'cloudinary';

/**
 * Returns a freshly-configured Cloudinary instance.
 * Calling config() here (instead of at module load time) ensures
 * process.env values are always read at the moment of the actual
 * upload — not at import time, which can fire before Next.js has
 * fully resolved .env.local.
 */
function getCloudinary() {
  const cloud_name  = process.env.CLOUDINARY_CLOUD_NAME;
  const api_key     = process.env.CLOUDINARY_API_KEY;
  const api_secret  = process.env.CLOUDINARY_API_SECRET;

  // DEBUG — remove after fix is confirmed
  console.log('[Cloudinary] ENV CHECK →', {
    cloud_name,
    api_key,
    api_secret: api_secret ? `${api_secret.slice(0, 4)}****` : 'MISSING',
  });

  cloudinary.config({ cloud_name, api_key, api_secret, secure: true });
  return cloudinary;
}

/**
 * Delete a media asset from Cloudinary by its public_id or full URL.
 * Call this immediately when NSFW content is detected.
 */
export async function deleteMedia(
  publicIdOrUrl: string,
  resourceType: 'image' | 'video' = 'image'
): Promise<void> {
  try {
    // If given a full URL, extract the public_id
    let publicId = publicIdOrUrl;
    if (publicIdOrUrl.startsWith('http')) {
      // URL pattern: .../upload/v123456789/innerhug_posts/post_xxx.ext
      const match = publicIdOrUrl.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-z0-9]+)?$/i);
      if (match) publicId = match[1];
    }
    await getCloudinary().uploader.destroy(publicId, { resource_type: resourceType });
    console.log(`[Cloudinary] Deleted NSFW media: ${publicId}`);
  } catch (err) {
    console.error('[Cloudinary] Failed to delete media:', err);
  }
}

/**
 * Upload a Buffer (from a multipart file) to Cloudinary.
 * Returns the secure URL and detected resource type.
 */
export async function uploadMedia(
  buffer: Buffer,
  filename: string,
  resourceType: 'image' | 'video' | 'auto' = 'auto'
): Promise<{ url: string; type: 'image' | 'video' }> {
  return new Promise((resolve, reject) => {
    getCloudinary().uploader
      .upload_stream(
        {
          resource_type: resourceType,
          folder: 'innerhug_posts',
          public_id: `post_${Date.now()}_${filename.replace(/[^a-z0-9]/gi, '_')}`,
          overwrite: false,
        },
        (error, result) => {
          if (error || !result) {
            reject(error || new Error('Cloudinary upload failed'));
            return;
          }
          resolve({
            url:  result.secure_url,
            type: result.resource_type === 'video' ? 'video' : 'image',
          });
        }
      )
      .end(buffer);
  });
}

/**
 * Upload an image Buffer to Cloudinary with compression.
 * Applies quality: 'auto', fetch_format: 'auto', and width limit to reduce file sizes (target ~200KB).
 */
export async function uploadCompressedImage(
  buffer: Buffer,
  filename: string
): Promise<{ url: string }> {
  return new Promise((resolve, reject) => {
    getCloudinary().uploader
      .upload_stream(
        {
          resource_type: 'image',
          folder: 'innerhug_posts/editor',
          public_id: `editor_${Date.now()}_${filename.replace(/[^a-z0-9]/gi, '_')}`,
          overwrite: false,
          quality: 'auto',
          fetch_format: 'auto',
          width: 1200,
          crop: 'limit',
        },
        (error, result) => {
          if (error || !result) {
            reject(error || new Error('Cloudinary image upload failed'));
            return;
          }
          resolve({ url: result.secure_url });
        }
      )
      .end(buffer);
  });
}

/**
 * Upload an avatar image Buffer to Cloudinary.
 * Applies quality: 'auto', fetch_format: 'auto', and a smaller width/height for profile pictures.
 */
export async function uploadAvatar(
  buffer: Buffer,
  filename: string
): Promise<{ url: string; public_id: string }> {
  return new Promise((resolve, reject) => {
    getCloudinary().uploader
      .upload_stream(
        {
          resource_type: 'image',
          folder: 'innerhug_avatars',
          public_id: `avatar_${Date.now()}_${filename.replace(/[^a-z0-9]/gi, '_')}`,
          overwrite: false,
          quality: 'auto',
          fetch_format: 'auto',
          width: 500,
          height: 500,
          crop: 'fill',
          gravity: 'face', // Focuses on the face if possible
        },
        (error, result) => {
          if (error || !result) {
            reject(error || new Error('Cloudinary avatar upload failed'));
            return;
          }
          resolve({ url: result.secure_url, public_id: result.public_id });
        }
      )
      .end(buffer);
  });
}

/**
 * Upload a logo image Buffer to Cloudinary.
 * Designed for B2B organization logos.
 */
export async function uploadLogo(
  buffer: Buffer,
  filename: string
): Promise<{ url: string }> {
  return new Promise((resolve, reject) => {
    getCloudinary().uploader
      .upload_stream(
        {
          resource_type: 'image',
          folder: 'innerhug_b2b_logos',
          public_id: `logo_${Date.now()}_${filename.replace(/[^a-z0-9]/gi, '_')}`,
          overwrite: false,
          quality: 'auto',
          fetch_format: 'auto',
          width: 500,
          crop: 'limit',
        },
        (error, result) => {
          if (error || !result) {
            reject(error || new Error('Cloudinary logo upload failed'));
            return;
          }
          resolve({ url: result.secure_url });
        }
      )
      .end(buffer);
  });
}

