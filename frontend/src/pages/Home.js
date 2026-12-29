
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import HrHeroIllustration from '../components/HrHeroIllustration';
import './Home.css';

const NAV_ITEMS = [
    { id: 'accueil', label: 'Accueil', icon: 'bi-house-door' },
    { id: 'services', label: 'Nos services', icon: 'bi-grid' },
    { id: 'a-propos', label: 'À propos', icon: 'bi-info-circle' },
    { id: 'contact', label: 'Contact', icon: 'bi-envelope' }
];

const SERVICES = [
    {
        icon: 'bi-people-fill',
        bg: '#dbeafe',
        color: '#1d4ed8',
        title: 'Gestion des employés',
        description: 'Centralisez les dossiers de vos collaborateurs, suivez leur poste, leur ancienneté, leurs diplômes et gérez les archivages ou réactivations.'
    },
    {
        icon: 'bi-building',
        bg: '#e0f2fe',
        color: '#0369a1',
        title: 'Gestion des départements',
        description: 'Structurez votre organisation en services clairs, associez leur lieu et visualisez les effectifs rattachés à chaque département.'
    },
    {
        icon: 'bi-file-earmark-text',
        bg: '#ede9fe',
        color: '#6d28d9',
        title: 'Gestion des contrats',
        description: 'Administrez vos contrats CDI et CDD, suivez les dates de début et de fin et anticipez les échéances à venir.'
    },
    {
        icon: 'bi-cash-stack',
        bg: '#d1fae5',
        color: '#047857',
        title: 'Gestion des salaires',
        description: 'Conservez l’historique complet des évolutions salariales de chaque collaborateur avec le suivi des anciens et nouveaux montants.'
    },
    {
        icon: 'bi-folder2-open',
        bg: '#fee2e2',
        color: '#b91c1c',
        title: 'Gestion des documents',
        description: 'Importez, organisez, consultez et téléchargez les justificatifs PDF professionnels dans un espace sécurisé.'
    },
    {
        icon: 'bi-bar-chart-line-fill',
        bg: '#fef3c7',
        color: '#b45309',
        title: 'Statistiques et tableaux de bord RH',
        description: 'Pilotez votre activité grâce à des indicateurs visuels : effectifs, masse salariale, recrutements récents et alertes de contrats.'
    }
];

const ABOUT_PILLARS = [
    {
        icon: 'bi-shield-check',
        title: 'Sécurité et contrôle d’accès par rôle',
        description: 'Authentification JWT séparant clairement l’espace Administrateur RH et l’espace personnel Employé.'
    },
    {
        icon: 'bi-person-badge',
        title: 'Espace Employé en libre consultation',
        description: 'Chaque collaborateur accède uniquement à son profil, ses documents PDF, ses contrats et son historique salarial.'
    },
    {
        icon: 'bi-layers',
        title: 'Plateforme centralisée et responsive',
        description: 'Une interface moderne pensée pour fonctionner avec fluidité sur ordinateur, tablette et smartphone.'
    }
];

function Home() {
    const [activeSection, setActiveSection] = useState('accueil');

    useEffect(() => {
        const handleScroll = () => {
            const scrollPosition = window.scrollY + 140;
            let current = 'accueil';

            for (const item of NAV_ITEMS) {
                const element = document.getElementById(item.id);

                if (element && element.offsetTop <= scrollPosition) {
                    current = item.id;
                }
            }

            setActiveSection(current);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();

        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToSection = (id) => {
        const element = document.getElementById(id);

        if (element) {
            element.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }

        setActiveSection(id);
    };

    return (
        <div className="hm-landing">

            {/* Navbar */}
            <header className="hm-navbar">
                <div className="d-flex align-items-center justify-content-between w-100">

                    <Link to="/" className="hm-navbar-brand">
                        <i className="bi bi-people-fill"></i>
                        <span>HR Manager</span>
                    </Link>

                    <nav className="hm-navbar-links">
                        {NAV_ITEMS.map(item => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => scrollToSection(item.id)}
                                className={`hm-navbar-link ${activeSection === item.id ? 'active' : ''}`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </nav>

                    <Link to="/login" className="hm-btn-login">
                        <i className="bi bi-box-arrow-in-right"></i>
                        <span>Connexion</span>
                    </Link>

                </div>
            </header>

            {/* Hero Section */}
            <section id="accueil" className="hm-hero hm-section">
                <div className="hm-section-inner position-relative" style={{ zIndex: 1 }}>
                    <div className="row align-items-center g-5">

                        <div className="col-lg-6">
                            <div className="hm-section-badge">
                                <i className="bi bi-stars"></i>
                                Plateforme de gestion RH
                            </div>

                            <h2 className="hm-hero-title">
                                Gérez vos ressources humaines <span>simplement</span>
                            </h2>

                            <p className="hm-hero-desc">
                                Une solution complète pour simplifier et optimiser
                                la gestion de vos ressources humaines.
                            </p>

                            <div className="d-flex flex-wrap gap-3">
                                <button
                                    type="button"
                                    className="hm-btn-hero-primary"
                                    onClick={() => scrollToSection('services')}
                                >
                                    <i className="bi bi-arrow-down-circle"></i>
                                    <span>Découvrir nos services</span>
                                </button>

                                <Link to="/login" className="hm-btn-hero-secondary">
                                    <i className="bi bi-shield-lock"></i>
                                    <span>Accéder à mon espace</span>
                                </Link>
                            </div>

                            <div className="hm-trust-pills">
                                <div className="hm-trust-pill">
                                    <i className="bi bi-check-circle-fill"></i>
                                    Espace Admin &amp; Employé
                                </div>

                                <div className="hm-trust-pill">
                                    <i className="bi bi-check-circle-fill"></i>
                                    Sécurité JWT par rôle
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-6">
                            <div className="hm-hero-illustration-wrap">
                                <HrHeroIllustration />
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* Services */}
            <section id="services" className="hm-section">
                <div className="hm-section-inner">

                    <div className="text-center mb-5">
                        <div className="hm-section-badge">
                            <i className="bi bi-grid"></i>
                            Nos services
                        </div>

                        <h2 className="hm-section-title">
                            Tous vos outils RH réunis au même endroit
                        </h2>

                        <p className="hm-section-subtitle mx-auto">
                            Découvrez les fonctionnalités intégrées à HR Manager
                            pour structurer vos équipes, suivre vos dossiers
                            et prendre des décisions éclairées.
                        </p>
                    </div>

                    <div className="row g-4">
                        {SERVICES.map(service => (
                            <div key={service.title} className="col-md-6 col-xl-4">
                                <article className="hm-service-card">

                                    <div
                                        className="hm-service-icon"
                                        style={{
                                            backgroundColor: service.bg,
                                            color: service.color
                                        }}
                                    >
                                        <i className={`bi ${service.icon}`}></i>
                                    </div>

                                    <h3 className="hm-service-title">
                                        {service.title}
                                    </h3>

                                    <p className="hm-service-desc">
                                        {service.description}
                                    </p>

                                </article>
                            </div>
                        ))}
                    </div>

                </div>
            </section>

            {/* About */}
            <section id="a-propos" className="hm-section hm-about-section">
                <div className="hm-section-inner">

                    <div className="row align-items-center g-5">

                        <div className="col-lg-5">
                            <div className="hm-about-panel">

                                <div
                                    className="d-inline-flex align-items-center justify-content-center rounded-4 mb-4"
                                    style={{
                                        width: '56px',
                                        height: '56px',
                                        background: 'rgba(255,255,255,0.14)',
                                        fontSize: '1.6rem'
                                    }}
                                >
                                    <i className="bi bi-people-fill text-info"></i>
                                </div>

                                <h3 className="fw-bold mb-3 fs-3">
                                    Une vision claire et centralisée de votre capital humain
                                </h3>

                                <p className="text-light opacity-75 mb-4" style={{ lineHeight: 1.7 }}>
                                    HR Manager rassemble dans un seul environnement
                                    sécurisé la gestion quotidienne des ressources
                                    humaines : suivi des collaborateurs, organisation
                                    par département, contrats, rémunérations et
                                    archivage documentaire PDF.
                                </p>

                                <div className="d-flex flex-wrap gap-2 position-relative" style={{ zIndex: 1 }}>
                                    <span className="badge bg-white bg-opacity-10 border border-light border-opacity-25 px-3 py-2 fw-normal">
                                        <i className="bi bi-check2 me-1 text-info"></i>
                                        API REST Symfony
                                    </span>

                                    <span className="badge bg-white bg-opacity-10 border border-light border-opacity-25 px-3 py-2 fw-normal">
                                        <i className="bi bi-check2 me-1 text-info"></i>
                                        Interface React JS
                                    </span>

                                    <span className="badge bg-white bg-opacity-10 border border-light border-opacity-25 px-3 py-2 fw-normal">
                                        <i className="bi bi-check2 me-1 text-info"></i>
                                        JWT &amp; RBAC
                                    </span>
                                </div>

                            </div>
                        </div>

                        <div className="col-lg-7">
                            <div className="hm-section-badge">
                                <i className="bi bi-info-circle"></i>
                                À propos
                            </div>

                            <h2 className="hm-section-title">
                                Conçue pour simplifier la gestion des ressources humaines
                            </h2>

                            <p className="hm-section-subtitle mb-4">
                                HR Manager permet aux responsables RH de centraliser
                                l’ensemble des informations administratives tout en
                                offrant à chaque employé un portail clair et personnel.
                            </p>

                            <div className="d-flex flex-column gap-3">
                                {ABOUT_PILLARS.map(pillar => (
                                    <div key={pillar.title} className="hm-pillar-item">

                                        <div className="hm-pillar-icon">
                                            <i className={`bi ${pillar.icon}`}></i>
                                        </div>

                                        <div>
                                            <h4 className="fw-bold fs-6 mb-1" style={{ color: '#0f1f3d' }}>
                                                {pillar.title}
                                            </h4>

                                            <p className="text-muted small mb-0">
                                                {pillar.description}
                                            </p>
                                        </div>

                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* Contact */}
            <section id="contact" className="hm-section">
                <div className="hm-section-inner">

                    <div className="hm-contact-card">

                        <div className="row align-items-center g-4 mb-4">

                            <div className="col-lg-8">
                                <div className="hm-section-badge">
                                    <i className="bi bi-envelope"></i>
                                    Contact
                                </div>

                                <h2 className="hm-section-title mb-2">
                                    Besoin d’informations sur HR Manager ?
                                </h2>

                                <p className="hm-section-subtitle mb-0">
                                    Cette application est présentée en mode démonstration.
                                    Pour toute question liée au projet, vous pouvez utiliser
                                    l’adresse de démonstration ci-dessous ou vous connecter
                                    directement à votre espace.
                                </p>
                            </div>

                            <div className="col-lg-4 text-lg-end">
                                <Link to="/login" className="hm-btn-login">
                                    <i className="bi bi-box-arrow-in-right"></i>
                                    <span>Ouvrir la connexion</span>
                                </Link>
                            </div>

                        </div>

                        <div className="row g-3">

                            <div className="col-md-6">
                                <div className="hm-contact-item">

                                    <div className="hm-contact-icon">
                                        <i className="bi bi-envelope-at"></i>
                                    </div>

                                    <div className="min-w-0">
                                        <div className="small text-muted fw-semibold">
                                            Email de démonstration
                                        </div>

                                        <a
                                            href="mailto:contact@hrmanager.demo"
                                            className="fw-bold text-decoration-none text-break"
                                            style={{ color: '#0f1f3d' }}
                                        >
                                            contact@hrmanager.demo
                                        </a>

                                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                                            Adresse fictive réservée à la démonstration
                                        </div>
                                    </div>

                                </div>
                            </div>

                            <div className="col-md-6">
                                <div className="hm-contact-item">

                                    <div className="hm-contact-icon">
                                        <i className="bi bi-headset"></i>
                                    </div>

                                    <div>
                                        <div className="small text-muted fw-semibold">
                                            Support interne RH
                                        </div>

                                        <div className="fw-bold" style={{ color: '#0f1f3d' }}>
                                            Espace Administrateur &amp; Employé
                                        </div>

                                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                                            Accessible via authentification sécurisée JWT
                                        </div>
                                    </div>

                                </div>
                            </div>

                        </div>
                    </div>

                </div>
            </section>

            {/* Footer */}
            <footer className="hm-footer">
                <div className="hm-section-inner d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">

                    <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-people-fill text-info fs-5"></i>
                        <span className="fw-bold text-white">HR Manager</span>
                        <span className="text-white-50 small ms-1">© 2026</span>
                    </div>

                    <div className="d-flex flex-wrap justify-content-center gap-3">
                        {NAV_ITEMS.map(item => (
                            <button
                                key={item.id}
                                type="button"
                                className="hm-footer-link"
                                onClick={() => scrollToSection(item.id)}
                            >
                                {item.label}
                            </button>
                        ))}

                        <Link to="/login" className="hm-footer-link fw-semibold text-info">
                            Connexion
                        </Link>
                    </div>

                </div>
            </footer>

        </div>
    );
}

export default Home;
