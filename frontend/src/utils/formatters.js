export function formatCurrency(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return '—';
    return `${num.toLocaleString('fr-FR', {
        minimumFractionDigits: num % 1 !== 0 ? 2 : 0,
        maximumFractionDigits: 2
    })} DH`;
}

export function formatDate(dateString) {
    if (!dateString) return '—';
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dateString));
    if (!match) return String(dateString);
    return `${match[3]}/${match[2]}/${match[1]}`;
}

export function formatAnciennete(anciennete) {
    if (!anciennete) return '—';
    const annees = Number(anciennete.annees || 0);
    const mois = Number(anciennete.mois || 0);

    const parts = [];
    if (annees > 0) parts.push(`${annees} ${annees > 1 ? 'ans' : 'an'}`);
    if (mois > 0 || parts.length === 0) parts.push(`${mois} mois`);
    return parts.join(' et ');
}

export function getInitials(prenom = '', nom = '') {
    const first = (prenom || '').trim().charAt(0);
    const last = (nom || '').trim().charAt(0);
    const combined = `${first}${last}`.toUpperCase();
    return combined || 'RH';
}

export function getContractStatus(contract) {
    if (!contract?.dateFin) {
        return {
            label: 'Durée indéterminée',
            badgeClass: 'hr-badge-soft-primary',
            key: 'ongoing'
        };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endDate = new Date(`${contract.dateFin}T00:00:00`);
    const diffDays = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
        return {
            label: 'Expiré',
            badgeClass: 'hr-badge-soft-secondary',
            key: 'expired'
        };
    }

    if (diffDays <= 30) {
        return {
            label: diffDays === 0 ? "Expire aujourd'hui" : `Expire dans ${diffDays} j`,
            badgeClass: 'hr-badge-soft-warning',
            key: 'expiring'
        };
    }

    return {
        label: 'Actif',
        badgeClass: 'hr-badge-soft-success',
        key: 'active'
    };
}

export function getErrorMessage(error, fallback = 'Une erreur est survenue.') {
    if (!error) return fallback;
    const status = error.response?.status;

    if (status === 401) {
        return 'Votre session a expiré. Veuillez vous reconnecter.';
    }
    if (status === 403) {
        return error.response?.data?.message || 'Accès refusé : permissions insuffisantes.';
    }
    if (error.response?.data?.message) {
        return error.response.data.message;
    }
    if (!error.response) {
        return 'Impossible de contacter le serveur backend (http://127.0.0.1:8000).';
    }
    return fallback;
}
