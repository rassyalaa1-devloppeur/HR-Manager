export const BACKEND_ORIGIN = 'http://127.0.0.1:8000';
export const API_BASE_URL = `${BACKEND_ORIGIN}/api`;

export function decodeJwt(token) {
    if (!token || typeof token !== 'string') return null;

    try {
        const parts = token.split('.');
        if (parts.length < 2) return null;

        const normalizedPayload = parts[1]
            .replace(/-/g, '+')
            .replace(/_/g, '/');

        const padded = normalizedPayload.padEnd(
            normalizedPayload.length + ((4 - (normalizedPayload.length % 4)) % 4),
            '='
        );

        return JSON.parse(atob(padded));
    } catch {
        return null;
    }
}

export function isTokenExpired(token) {
    const decoded = decodeJwt(token);
    if (!decoded) return true;
    if (!decoded.exp) return false;
    return decoded.exp * 1000 <= Date.now();
}

export function getStoredToken() {
    return localStorage.getItem('token');
}

export function getStoredRoles() {
    try {
        const raw = localStorage.getItem('roles');
        const parsed = JSON.parse(raw || '[]');
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

export function getSessionInfo() {
    const token = getStoredToken();
    const decoded = decodeJwt(token);
    const roles = getStoredRoles();
    const email =
        localStorage.getItem('userEmail') ||
        decoded?.username ||
        decoded?.email ||
        null;

    return {
        token,
        roles,
        email,
        exp: decoded?.exp ? new Date(decoded.exp * 1000) : null,
        iat: decoded?.iat ? new Date(decoded.iat * 1000) : null,
        isAdmin: roles.includes('ROLE_ADMIN'),
        isEmployee: roles.includes('ROLE_EMPLOYEE') && !roles.includes('ROLE_ADMIN')
    };
}

export function saveSession(token, roles, email) {
    localStorage.setItem('token', token);
    localStorage.setItem('roles', JSON.stringify(roles));
    if (email) {
        localStorage.setItem('userEmail', email);
    }
}

export function clearSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('roles');
    localStorage.removeItem('userEmail');
}

export function getDocumentUrl(relativeUrl) {
    if (!relativeUrl) return '#';
    if (/^https?:\/\//i.test(relativeUrl)) return relativeUrl;
    const path = relativeUrl.startsWith('/') ? relativeUrl : `/${relativeUrl}`;
    return `${BACKEND_ORIGIN}${path}`;
}
