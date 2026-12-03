const QRCode = require('qrcode');
const os = require('os');

function getLocalIp() {
  const interfaces = os.networkInterfaces();
  const preferredNames = Object.keys(interfaces).sort((a, b) => {
    const aLower = a.toLowerCase();
    const bLower = b.toLowerCase();
    if (aLower.includes('wi-fi') || aLower.includes('wlan') || aLower.includes('ethernet')) return -1;
    if (bLower.includes('wi-fi') || bLower.includes('wlan') || bLower.includes('ethernet')) return 1;
    return 0;
  });

  for (const name of preferredNames) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return '127.0.0.1';
}

/**
 * Generates a base64 QR Code image data URL for a given result verification link.
 * Automatically resolves the local network IP so mobile phones scanning the QR code
 * can connect directly over Wi-Fi without 'localhost' errors.
 */
async function generateResultQRCode(resultId, baseUrl = null) {
  try {
    const host = baseUrl || `http://${getLocalIp()}:5173`;
    const verifyUrl = `${host}/verify/${resultId}`;
    const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      margin: 2,
      width: 280,
      color: {
        dark: '#0f172a',  // Deep Navy blue
        light: '#ffffff'
      }
    });
    return { verifyUrl, qrDataUrl };
  } catch (err) {
    console.error("Error generating QR code:", err);
    throw err;
  }
}

module.exports = {
  generateResultQRCode,
  getLocalIp
};
