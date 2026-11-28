import crypto from 'node:crypto';

// Gives the browser a short-lived signature so it can upload straight to ImageKit.
// The private key never leaves the server.
export const getUploadAuth = (req, res) => {
  const { IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, IMAGEKIT_URL_ENDPOINT } = process.env;
  if (!IMAGEKIT_PUBLIC_KEY || !IMAGEKIT_PRIVATE_KEY) {
    return res.status(500).json({ message: 'ImageKit is not configured on the server.' });
  }
  const token = crypto.randomUUID();
  const expire = Math.floor(Date.now() / 1000) + 30 * 60; // ImageKit requires < 1 hour
  const signature = crypto.createHmac('sha1', IMAGEKIT_PRIVATE_KEY).update(token + expire).digest('hex');
  res.json({ token, expire, signature, publicKey: IMAGEKIT_PUBLIC_KEY, urlEndpoint: IMAGEKIT_URL_ENDPOINT });
};
