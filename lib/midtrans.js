let snapScriptPromise = null;

export function getEnvClientKey() {
  return process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || '';
}

export function getEnvIsProduction() {
  return String(process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION || 'false').toLowerCase() === 'true';
}

export function loadSnapScript(clientKey, isProduction = false) {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Midtrans Snap can only be loaded in the browser'));
  }

  if (window.snap) return Promise.resolve(window.snap);

  if (!clientKey) {
    return Promise.reject(new Error('Midtrans Client Key is not set. Set NEXT_PUBLIC_MIDTRANS_CLIENT_KEY in frontend/.env.local.'));
  }

  if (snapScriptPromise) return snapScriptPromise;

  snapScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = isProduction ? 'https://app.midtrans.com/snap/snap.js' : 'https://app.sandbox.midtrans.com/snap/snap.js';
    script.setAttribute('data-client-key', clientKey);
    script.async = true;

    script.onload = () => {
      if (window.snap) resolve(window.snap);
      else reject(new Error('Snap.js loaded successfully but the window.snap object is not available'));
    };
    script.onerror = () => {
      snapScriptPromise = null;
      reject(new Error('Failed to load Midtrans Snap.js. Check your internet connection.'));
    };

    document.body.appendChild(script);
  });

  return snapScriptPromise;
}

export function openSnapPayment(snapToken, callbacks = {}) {
  if (typeof window === 'undefined' || !window.snap) {
    throw new Error('Midtrans Snap is not ready. Try reloading the page.');
  }
  window.snap.pay(snapToken, callbacks);
}
