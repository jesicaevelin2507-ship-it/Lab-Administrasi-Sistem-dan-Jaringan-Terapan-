// API Service for Daloka Travel Agent Web App (Supports REST & GraphQL + Multi-language)

const TOKEN_KEY = 'daloka_auth_token';
const USER_KEY = 'daloka_auth_user';

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY);
export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setAuthSession = (token, user) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const clearAuthSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

// Generic REST fetcher
export async function apiFetch(endpoint, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const url = endpoint.startsWith('http') ? endpoint : `/api${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
  const response = await fetch(url, { ...options, headers });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }
  return data;
}

// Generic GraphQL fetcher
export async function graphqlFetch(query, variables = {}) {
  const token = getStoredToken();
  const response = await fetch('/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify({ query, variables })
  });

  const res = await response.json();
  if (res.errors && res.errors.length > 0) {
    throw new Error(res.errors[0].message);
  }
  return res.data;
}

// Format IDR Rupiah currency
export function formatRupiah(amount, lang = 'en') {
  const num = parseFloat(amount) || 0;
  if (lang === 'en') {
    return `IDR ${new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 0
    }).format(num)}`;
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(num);
}

// Format Date localized
export function formatDate(dateStr, lang = 'en') {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  const locale = lang === 'id' ? 'id-ID' : 'en-US';
  return d.toLocaleDateString(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

// Check permission helper for frontend UI elements
export function hasUserPermission(user, moduleName, action) {
  if (!user || !user.role) return false;
  if (user.role.name === 'MASTER_ADMIN' || user.role.name === 'Master Admin') {
    return true;
  }
  let perms = user.role.permissions;
  if (typeof perms === 'string') {
    try {
      perms = JSON.parse(perms);
    } catch {
      perms = {};
    }
  }
  if (!perms || !perms[moduleName]) return false;
  return !!perms[moduleName][action];
}

// Helper to construct WhatsApp booking link with language support
export function generateWhatsAppLink(whatsappNumber, packageName, dateStr, operationalHours, price, lang = 'en') {
  const cleanNumber = (whatsappNumber || '6281234567890').replace(/[^0-9]/g, '');
  const formattedPrice = formatRupiah(price, lang);

  let text = '';
  if (lang === 'en') {
    text = `Hello Admin Daloka Travel! I am interested in booking an open trip:

*Tour Package:* ${packageName || '-'}
*Departure Date:* ${dateStr || '-'}
*Operating Hours:* ${operationalHours || '-'}
*Price:* ${formattedPrice} / person

Please provide the latest slot availability and booking instructions. Thank you!`;
  } else {
    text = `Halo Admin Daloka Travel! Saya tertarik melakukan pemesanan open trip:

*Paket Wisata:* ${packageName || '-'}
*Tanggal Keberangkatan:* ${dateStr || '-'}
*Jam Operasional:* ${operationalHours || '-'}
*Harga Paket:* ${formattedPrice} / peserta

Mohon info ketersediaan slot terkini dan instruksi langkah pemesanannya ya. Terima kasih!`;
  }

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(text)}`;
}
