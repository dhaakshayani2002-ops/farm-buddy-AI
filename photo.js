// Shrinks a camera photo (often 5-12 MB) to a ~1024px JPEG so it uploads fast on mobile data.
export function prepareImage(file, max = 1024, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const objUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const url = c.toDataURL('image/jpeg', quality);
      URL.revokeObjectURL(objUrl);
      resolve({ url, base64: url.split(',')[1], mediaType: 'image/jpeg' });
    };
    img.onerror = () => { URL.revokeObjectURL(objUrl); reject(new Error('bad_image')); };
    img.src = objUrl;
  });
}

// Keyless fallback: a rough on-device colour check, used when no AI key is configured.
// It only measures how much of the plant is yellow / brown, so it can be wrong.
// Returns { status: "retake" | "healthy" | "problem", topic: "yellow" | "spots" | null }
export function localColourCheck(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const w = 96, h = Math.max(1, Math.round((96 * img.height) / img.width));
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, w, h);
      const d = ctx.getImageData(0, 0, w, h).data;
      let green = 0, yellow = 0, brown = 0;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b), diff = max - min;
        if (max < 0.15 || diff === 0) continue;
        const s = diff / max;
        let hue = max === r ? ((g - b) / diff) % 6 : max === g ? (b - r) / diff + 2 : (r - g) / diff + 4;
        hue = (hue * 60 + 360) % 360;
        if (s > 0.25 && hue >= 70 && hue <= 170) green++;
        else if (s > 0.4 && max > 0.45 && hue >= 42 && hue < 70) yellow++;
        else if (s > 0.3 && max <= 0.65 && hue >= 10 && hue < 42) brown++;
      }
      const plant = green + yellow + brown;
      if (plant / (w * h) < 0.08) return resolve({ status: 'retake', topic: null });
      if (yellow / plant > 0.25) return resolve({ status: 'problem', topic: 'yellow' });
      if (brown / plant > 0.15) return resolve({ status: 'problem', topic: 'spots' });
      resolve({ status: 'healthy', topic: null });
    };
    img.onerror = () => reject(new Error('bad_image'));
    img.src = dataUrl;
  });
}
