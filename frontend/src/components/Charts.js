import React, { useState } from 'react';
import { formatCurrency } from '../utils/formatters';

const PALETTE = [
    '#2563eb',
    '#0ea5e9',
    '#0f1f3d',
    '#38bdf8',
    '#10b981',
    '#6366f1',
    '#f59e0b',
    '#14b8a6'
];

export function DonutChartCard({ title, subtitle, items = [] }) {
    const [hoveredIndex, setHoveredIndex] = useState(null);

    const total = items.reduce((sum, item) => sum + Number(item.value || 0), 0);
    const radius = 64;
    const circumference = 2 * Math.PI * radius;

    let cumulativeOffset = 0;
    const segments = items.map((item, index) => {
        const value = Number(item.value || 0);
        const fraction = total > 0 ? value / total : 0;
        const dashLength = fraction * circumference;
        const offset = cumulativeOffset;
        cumulativeOffset += dashLength;

        return {
            ...item,
            value,
            fraction,
            percent: total > 0 ? Math.round(fraction * 100) : 0,
            dashArray: `${dashLength} ${circumference - dashLength}`,
            dashOffset: -offset,
            color: PALETTE[index % PALETTE.length]
        };
    });

    const activeItem = hoveredIndex !== null ? segments[hoveredIndex] : null;

    return (
        <div className="hr-card p-4 h-100 d-flex flex-column">
            <div className="mb-3">
                <h5 className="fw-bold mb-1" style={{ color: 'var(--hr-navy)' }}>{title}</h5>
                {subtitle && <p className="text-muted small mb-0">{subtitle}</p>}
            </div>

            {total === 0 ? (
                <div className="flex-grow-1 d-flex align-items-center justify-content-center text-muted small py-5">
                    Aucune donnée disponible pour ce graphique.
                </div>
            ) : (
                <div className="row g-3 align-items-center flex-grow-1">
                    <div className="col-sm-6 d-flex justify-content-center">
                        <div className="position-relative" style={{ width: '188px', height: '188px' }}>
                            <svg viewBox="0 0 180 180" width="188" height="188" aria-label={title}>
                                <circle
                                    cx="90"
                                    cy="90"
                                    r={radius}
                                    fill="none"
                                    stroke="#e2e8f0"
                                    strokeWidth="22"
                                />
                                <g transform="rotate(-90 90 90)">
                                    {segments.map((seg, idx) => (
                                        seg.value > 0 && (
                                            <circle
                                                key={seg.label}
                                                cx="90"
                                                cy="90"
                                                r={radius}
                                                fill="none"
                                                stroke={seg.color}
                                                strokeWidth={hoveredIndex === idx ? 26 : 22}
                                                strokeDasharray={seg.dashArray}
                                                strokeDashoffset={seg.dashOffset}
                                                className="hr-donut-segment"
                                                onMouseEnter={() => setHoveredIndex(idx)}
                                                onMouseLeave={() => setHoveredIndex(null)}
                                            />
                                        )
                                    ))}
                                </g>
                            </svg>
                            <div
                                className="position-absolute top-50 start-50 translate-middle text-center px-2"
                                style={{ pointerEvents: 'none', width: '115px' }}
                            >
                                <div className="fw-bold fs-4" style={{ color: 'var(--hr-navy)', lineHeight: 1.1 }}>
                                    {activeItem ? activeItem.value : total}
                                </div>
                                <div className="text-muted text-truncate" style={{ fontSize: '0.72rem' }}>
                                    {activeItem ? activeItem.label : 'Employés'}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-sm-6">
                        <div className="d-flex flex-column gap-2" style={{ maxHeight: '220px', overflowY: 'auto' }}>
                            {segments.map((seg, idx) => (
                                <div
                                    key={seg.label}
                                    className="d-flex align-items-center justify-content-between gap-2 px-2 py-1 rounded-2"
                                    style={{
                                        backgroundColor: hoveredIndex === idx ? '#f1f5f9' : 'transparent',
                                        cursor: 'pointer'
                                    }}
                                    onMouseEnter={() => setHoveredIndex(idx)}
                                    onMouseLeave={() => setHoveredIndex(null)}
                                >
                                    <div className="d-flex align-items-center gap-2 min-w-0">
                                        <span
                                            className="rounded-circle flex-shrink-0"
                                            style={{ width: '10px', height: '10px', backgroundColor: seg.color }}
                                        ></span>
                                        <span className="small text-truncate fw-medium">{seg.label}</span>
                                    </div>
                                    <span className="small fw-bold text-nowrap" style={{ color: 'var(--hr-navy)' }}>
                                        {seg.value} <span className="text-muted fw-normal">({seg.percent}%)</span>
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export function HorizontalBarChartCard({ title, subtitle, items = [], formatValue = formatCurrency }) {
    const max = items.reduce((m, item) => Math.max(m, Number(item.value || 0)), 0);

    return (
        <div className="hr-card p-4 h-100 d-flex flex-column">
            <div className="mb-3">
                <h5 className="fw-bold mb-1" style={{ color: 'var(--hr-navy)' }}>{title}</h5>
                {subtitle && <p className="text-muted small mb-0">{subtitle}</p>}
            </div>

            {items.length === 0 ? (
                <div className="flex-grow-1 d-flex align-items-center justify-content-center text-muted small py-5">
                    Aucune donnée disponible pour ce graphique.
                </div>
            ) : (
                <div className="d-flex flex-column gap-3 flex-grow-1 justify-content-center">
                    {items.map((item, idx) => {
                        const value = Number(item.value || 0);
                        const width = max > 0 ? Math.max((value / max) * 100, 3) : 0;
                        const color = PALETTE[idx % PALETTE.length];
                        return (
                            <div key={item.label}>
                                <div className="d-flex justify-content-between align-items-center mb-1 gap-2">
                                    <span className="small fw-semibold text-truncate">{item.label}</span>
                                    <span className="small fw-bold text-nowrap" style={{ color: 'var(--hr-navy)' }}>
                                        {formatValue(value)}
                                    </span>
                                </div>
                                <div
                                    className="w-100 rounded-pill overflow-hidden"
                                    style={{ height: '10px', backgroundColor: '#e2e8f0' }}
                                >
                                    <div
                                        className="h-100 rounded-pill hr-chart-bar"
                                        style={{
                                            width: `${width}%`,
                                            background: `linear-gradient(90deg, ${color}, #38bdf8)`
                                        }}
                                        title={`${item.label}: ${formatValue(value)}`}
                                    ></div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
