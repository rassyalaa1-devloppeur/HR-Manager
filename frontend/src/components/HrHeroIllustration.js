import React from 'react';

function HrHeroIllustration() {
    return (
        <svg
            viewBox="0 0 640 420"
            width="100%"
            height="100%"
            role="img"
            aria-label="Aperçu visuel de la plateforme de gestion des ressources humaines HR Manager"
            className="hm-hero-illustration"
            xmlns="http://www.w3.org/2000/svg"
        >
            <defs>
                <linearGradient id="hmBgGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#eff6ff" />
                    <stop offset="100%" stopColor="#e0f2fe" />
                </linearGradient>
                <linearGradient id="hmNavyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0f1f3d" />
                    <stop offset="100%" stopColor="#162d59" />
                </linearGradient>
                <linearGradient id="hmBlueGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#2563eb" />
                    <stop offset="100%" stopColor="#38bdf8" />
                </linearGradient>
                <filter id="hmShadow" x="-12%" y="-12%" width="124%" height="130%">
                    <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#0f1f3d" floodOpacity="0.12" />
                </filter>
                <filter id="hmSoftShadow" x="-15%" y="-15%" width="130%" height="135%">
                    <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="#0f1f3d" floodOpacity="0.1" />
                </filter>
            </defs>

            {/* Soft Canvas Background */}
            <rect width="640" height="420" rx="20" fill="url(#hmBgGrad)" />

            {/* Decorative Rings */}
            <circle cx="565" cy="70" r="68" fill="#bae6fd" opacity="0.45" />
            <circle cx="80" cy="365" r="56" fill="#bfdbfe" opacity="0.5" />
            <circle cx="540" cy="350" r="32" fill="#38bdf8" opacity="0.2" />

            {/* Main Dashboard Window */}
            <g filter="url(#hmShadow)">
                <rect x="64" y="54" width="490" height="308" rx="18" fill="#ffffff" />
                {/* Sidebar inside mockup */}
                <path
                    d="M82 54 H162 V362 H82 Q64 362 64 344 V72 Q64 54 82 54 Z"
                    fill="url(#hmNavyGrad)"
                />
                {/* Logo dot */}
                <rect x="86" y="76" width="28" height="28" rx="8" fill="url(#hmBlueGrad)" />
                <circle cx="100" cy="87" r="4" fill="#ffffff" />
                <path d="M93 97 C93 93 107 93 107 97" stroke="#ffffff" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                <rect x="122" y="84" width="28" height="5" rx="2.5" fill="#ffffff" opacity="0.88" />
                <rect x="122" y="93" width="18" height="4" rx="2" fill="#7dd3fc" opacity="0.65" />

                {/* Sidebar nav items */}
                <rect x="80" y="128" width="66" height="22" rx="6" fill="#2563eb" />
                <rect x="88" y="136.5" width="38" height="5" rx="2.5" fill="#ffffff" opacity="0.95" />

                <rect x="88" y="168" width="46" height="5" rx="2.5" fill="#94a3b8" opacity="0.6" />
                <rect x="88" y="196" width="52" height="5" rx="2.5" fill="#94a3b8" opacity="0.6" />
                <rect x="88" y="224" width="40" height="5" rx="2.5" fill="#94a3b8" opacity="0.6" />
                <rect x="88" y="252" width="48" height="5" rx="2.5" fill="#94a3b8" opacity="0.6" />
                <rect x="88" y="280" width="36" height="5" rx="2.5" fill="#94a3b8" opacity="0.6" />

                {/* Top bar inside mockup */}
                <rect x="184" y="76" width="130" height="10" rx="5" fill="#0f1f3d" opacity="0.85" />
                <rect x="184" y="92" width="84" height="6" rx="3" fill="#94a3b8" opacity="0.6" />
                <circle cx="520" cy="86" r="14" fill="#dbeafe" />
                <circle cx="520" cy="83" r="4.5" fill="#2563eb" />
                <path d="M512 94 C512 89 528 89 528 94" stroke="#2563eb" strokeWidth="2.4" fill="none" strokeLinecap="round" />

                <line x1="184" y1="114" x2="534" y2="114" stroke="#e2e8f0" strokeWidth="1.5" />

                {/* 3 KPI Mini Cards */}
                <rect x="184" y="130" width="108" height="62" rx="11" fill="#f8fafc" stroke="#e2e8f0" />
                <rect x="196" y="142" width="22" height="22" rx="6" fill="#dbeafe" />
                <circle cx="207" cy="153" r="5" fill="#2563eb" />
                <rect x="226" y="145" width="46" height="6" rx="3" fill="#64748b" opacity="0.55" />
                <rect x="196" y="172" width="52" height="10" rx="4" fill="#0f1f3d" opacity="0.9" />

                <rect x="305" y="130" width="108" height="62" rx="11" fill="#f8fafc" stroke="#e2e8f0" />
                <rect x="317" y="142" width="22" height="22" rx="6" fill="#e0f2fe" />
                <rect x="323" y="148" width="10" height="10" rx="2" fill="#0284c7" />
                <rect x="347" y="145" width="48" height="6" rx="3" fill="#64748b" opacity="0.55" />
                <rect x="317" y="172" width="66" height="10" rx="4" fill="#2563eb" opacity="0.9" />

                <rect x="426" y="130" width="108" height="62" rx="11" fill="#f8fafc" stroke="#e2e8f0" />
                <rect x="438" y="142" width="22" height="22" rx="6" fill="#d1fae5" />
                <path d="M444 153 L448 157 L455 149" stroke="#059669" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="468" y="145" width="44" height="6" rx="3" fill="#64748b" opacity="0.55" />
                <rect x="438" y="172" width="42" height="10" rx="4" fill="#0f1f3d" opacity="0.9" />

                {/* Left Chart Panel: Bar Chart */}
                <rect x="184" y="206" width="212" height="136" rx="12" fill="#f8fafc" stroke="#e2e8f0" />
                <rect x="200" y="220" width="84" height="7" rx="3.5" fill="#0f1f3d" opacity="0.82" />
                <line x1="200" y1="322" x2="380" y2="322" stroke="#cbd5e1" strokeWidth="1.5" />
                <rect x="210" y="280" width="22" height="42" rx="5" fill="#bae6fd" />
                <rect x="242" y="256" width="22" height="66" rx="5" fill="#38bdf8" />
                <rect x="274" y="268" width="22" height="54" rx="5" fill="#60a5fa" />
                <rect x="306" y="240" width="22" height="82" rx="5" fill="#2563eb" />
                <rect x="338" y="260" width="22" height="62" rx="5" fill="#0f1f3d" />

                {/* Right Chart Panel: Donut Chart */}
                <rect x="410" y="206" width="124" height="136" rx="12" fill="#f8fafc" stroke="#e2e8f0" />
                <rect x="424" y="220" width="64" height="7" rx="3.5" fill="#0f1f3d" opacity="0.82" />
                <circle cx="472" cy="276" r="32" fill="none" stroke="#e2e8f0" strokeWidth="12" />
                <circle
                    cx="472"
                    cy="276"
                    r="32"
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="12"
                    strokeDasharray="96 105"
                    transform="rotate(-90 472 276)"
                />
                <circle
                    cx="472"
                    cy="276"
                    r="32"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="12"
                    strokeDasharray="58 143"
                    strokeDashoffset="-96"
                    transform="rotate(-90 472 276)"
                />
                <circle
                    cx="472"
                    cy="276"
                    r="32"
                    fill="none"
                    stroke="#0f1f3d"
                    strokeWidth="12"
                    strokeDasharray="47 154"
                    strokeDashoffset="-154"
                    transform="rotate(-90 472 276)"
                />
                <rect x="434" y="322" width="28" height="5" rx="2.5" fill="#2563eb" opacity="0.7" />
                <rect x="470" y="322" width="20" height="5" rx="2.5" fill="#38bdf8" opacity="0.8" />
                <rect x="498" y="322" width="16" height="5" rx="2.5" fill="#0f1f3d" opacity="0.75" />
            </g>

            {/* Floating Card: Employee Profile */}
            <g filter="url(#hmSoftShadow)">
                <rect x="20" y="218" width="142" height="68" rx="14" fill="#ffffff" stroke="#e0f2fe" strokeWidth="1.5" />
                <circle cx="48" cy="252" r="18" fill="url(#hmBlueGrad)" />
                <circle cx="48" cy="247" r="6" fill="#ffffff" />
                <path d="M38 261 C38 255 58 255 58 261" fill="#ffffff" />
                <rect x="76" y="241" width="66" height="7" rx="3.5" fill="#0f1f3d" opacity="0.88" />
                <rect x="76" y="254" width="46" height="5" rx="2.5" fill="#38bdf8" opacity="0.85" />
                <rect x="76" y="264" width="54" height="5" rx="2.5" fill="#cbd5e1" />
            </g>

            {/* Floating Card: Document & Contract Check */}
            <g filter="url(#hmSoftShadow)">
                <rect x="466" y="28" width="150" height="64" rx="14" fill="#ffffff" stroke="#e0f2fe" strokeWidth="1.5" />
                <rect x="482" y="43" width="34" height="34" rx="10" fill="#dbeafe" />
                <path
                    d="M492 52 H502 L506 56 V68 H492 Z"
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="2"
                    strokeLinejoin="round"
                />
                <path d="M495 60 H503 M495 64 H501" stroke="#2563eb" strokeWidth="1.8" strokeLinecap="round" />
                <rect x="526" y="49" width="68" height="7" rx="3.5" fill="#0f1f3d" opacity="0.88" />
                <rect x="526" y="61" width="48" height="5" rx="2.5" fill="#10b981" opacity="0.85" />
            </g>

            {/* Floating Pill: Verified Security */}
            <g filter="url(#hmSoftShadow)">
                <rect x="430" y="346" width="176" height="46" rx="23" fill="#0f1f3d" />
                <circle cx="456" cy="369" r="13" fill="#2563eb" />
                <path
                    d="M450 369 L454 373 L462 365"
                    stroke="#ffffff"
                    strokeWidth="2.4"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <rect x="479" y="362" width="96" height="6" rx="3" fill="#ffffff" opacity="0.92" />
                <rect x="479" y="372" width="64" height="5" rx="2.5" fill="#38bdf8" opacity="0.85" />
            </g>
        </svg>
    );
}

export default HrHeroIllustration;
