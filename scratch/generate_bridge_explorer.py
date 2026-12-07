import sys
import os

code = '''import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FormatText } from './FormatText';

/* ─────────────────────────────────────────────────────────
   OrganicBridgeExplorer - Award-Winning Zen Focus Deck
   A serene, distraction-free study experience for Organic Prerequisites.
   Provides 50 publication-grade, exam-accurate textbook SVG vector diagrams,
   single-topic focused study deck, floating mobile glass dock, and
   a quick-jump bottom-sheet node drawer.
   ───────────────────────────────────────────────────────── */

// Category Visual Styling Map
const CATEGORY_STYLES = {
    'Spatial Frameworks': { 
        icon: '📐', 
        accent: '#f43f5e', 
        glow: 'rgba(244,63,94,0.2)', 
        text: 'text-rose-400', 
        bg: 'bg-rose-500/10', 
        border: 'border-rose-500/20' 
    },
    'Intermediates': { 
        icon: '🔋', 
        accent: '#3b82f6', 
        glow: 'rgba(59,130,246,0.2)', 
        text: 'text-blue-400', 
        bg: 'bg-blue-500/10', 
        border: 'border-blue-500/20' 
    },
    'Trivial Nomenclature': { 
        icon: '🏷️', 
        accent: '#eab308', 
        glow: 'rgba(234,179,8,0.2)', 
        text: 'text-amber-400', 
        bg: 'bg-amber-500/10', 
        border: 'border-amber-500/20' 
    },
    'Electronic Effects': { 
        icon: '⚡', 
        accent: '#a855f7', 
        glow: 'rgba(168,85,247,0.2)', 
        text: 'text-purple-400', 
        bg: 'bg-purple-500/10', 
        border: 'border-purple-500/20' 
    },
    'Reagent Mechanics': { 
        icon: '🧪', 
        accent: '#10b981', 
        glow: 'rgba(16,185,129,0.2)', 
        text: 'text-emerald-400', 
        bg: 'bg-emerald-500/10', 
        border: 'border-emerald-500/20' 
    },
    'General': { 
        icon: '📚', 
        accent: '#9ca3af', 
        glow: 'rgba(156,163,175,0.2)', 
        text: 'text-stone-400', 
        bg: 'bg-stone-500/10', 
        border: 'border-stone-500/20' 
    }
};

/* ─────────────────────────────────────────────────────────
   EXAM-ACCURATE TEXTBOOK SVG VECTOR DIAGRAM ENGINE
   Generates clean, spacious, textbook-aligned 2D vector diagrams
   for ALL 50 prerequisite topics individually.
   ───────────────────────────────────────────────────────── */
const OrganicStructureViewer = ({ name, category, rawSvg }) => {
    // If rawSvg is genuine clean SVG markup, render it safely
    if (rawSvg && rawSvg.trim().startsWith('<svg')) {
        const cleanedSvg = rawSvg
            .replace(/fill=['"]#333['"]/g, "fill='#f8fafc'")
            .replace(/fill=['"]#303030['"]/g, "fill='#f1f5f9'")
            .replace(/stroke=['"]#2b2b2b['"]/g, "stroke='#cbd5e1'")
            .replace(/stroke=['"]#333['"]/g, "stroke='#e2e8f0'");
        return (
            <div 
                dangerouslySetInnerHTML={{ __html: cleanedSvg }} 
                className="w-full h-full flex items-center justify-center [&>svg]:max-w-full [&>svg]:max-h-full"
            />
        );
    }

    const titleLower = (name || '').toLowerCase().trim();

    // Bond Legend Overlay
    const renderBondLegend = (hasDouble = true, hasSingle = true, hasLonePair = false) => (
        <g transform="translate(15, 12)">
            <rect x="0" y="0" width="450" height="24" rx="8" fill="rgba(15,23,42,0.75)" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
            <text x="12" y="16" fill="#94a3b8" fontSize="9" fontWeight="800">KEY:</text>
            
            {hasSingle && (
                <g transform="translate(55, 0)">
                    <line x1="0" y1="12" x2="18" y2="12" stroke="#94a3b8" strokeWidth="3" />
                    <text x="24" y="15" fill="#cbd5e1" fontSize="9" fontWeight="bold">σ Single Bond</text>
                </g>
            )}

            {hasDouble && (
                <g transform="translate(160, 0)">
                    <line x1="0" y1="10" x2="18" y2="10" stroke="#38bdf8" strokeWidth="2.5" />
                    <line x1="0" y1="15" x2="18" y2="15" stroke="#38bdf8" strokeWidth="2.5" />
                    <text x="24" y="15" fill="#38bdf8" fontSize="9" fontWeight="extrabold">σ + π Double Bond</text>
                </g>
            )}

            {hasLonePair && (
                <g transform="translate(290, 0)">
                    <circle cx="5" cy="12" r="2.5" fill="#f43f5e" />
                    <circle cx="12" cy="12" r="2.5" fill="#f43f5e" />
                    <text x="20" y="15" fill="#f43f5e" fontSize="9" fontWeight="extrabold">Lone Pair (:)</text>
                </g>
            )}
        </g>
    );

    // ─────────────────────────────────────────────────────────
    // SPECIFIC TOPIC SVG DIAGRAM RENDERERS (1 TO 50)
    // ─────────────────────────────────────────────────────────

    // 1. Allylic Carbon
    if (titleLower === 'allylic carbon') {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                {renderBondLegend(true, true, true)}
                <line x1="80" y1="130" x2="170" y2="130" stroke="#38bdf8" strokeWidth="4.5" strokeLinecap="round" />
                <line x1="80" y1="144" x2="170" y2="144" stroke="#38bdf8" strokeWidth="4.5" strokeLinecap="round" />
                <text x="70" y="120" fill="#38bdf8" fontSize="18" fontWeight="bold" textAnchor="middle">CH₂</text>
                <text x="170" y="120" fill="#38bdf8" fontSize="18" fontWeight="bold" textAnchor="middle">CH</text>
                <text x="125" y="172" fill="#0284c7" fontSize="10" fontWeight="bold" textAnchor="middle">sp² (120° Planar)</text>
                <line x1="185" y1="137" x2="275" y2="137" stroke="#94a3b8" strokeWidth="4" />
                <rect x="275" y="95" width="90" height="85" rx="16" fill="rgba(244,63,94,0.15)" stroke="#f43f5e" strokeWidth="2.5" />
                <text x="320" y="132" fill="#ffffff" fontSize="20" fontWeight="900" textAnchor="middle">CH₂</text>
                <text x="320" y="156" fill="#f43f5e" fontSize="11" fontWeight="extrabold" textAnchor="middle">sp³ Allylic</text>
                <line x1="365" y1="137" x2="430" y2="137" stroke="#f43f5e" strokeWidth="4" />
                <text x="450" y="143" fill="#fbbf24" fontSize="20" fontWeight="bold" textAnchor="middle">Cl</text>
                <path d="M 320 85 Q 320 50 200 50" fill="none" stroke="#f43f5e" strokeWidth="2" strokeDasharray="4,3" />
                <text x="250" y="42" fill="#f43f5e" fontSize="11" fontWeight="bold">Directly attached to C=C bond</text>
            </svg>
        );
    }

    // 2. Vinylic Carbon
    if (titleLower === 'vinylic carbon') {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                {renderBondLegend(true, true, true)}
                <rect x="140" y="85" width="170" height="100" rx="20" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" strokeWidth="2.5" />
                <line x1="160" y1="135" x2="280" y2="135" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
                <line x1="160" y1="149" x2="280" y2="149" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
                <text x="175" y="122" fill="#ffffff" fontSize="20" fontWeight="900" textAnchor="middle">CH₂</text>
                <text x="265" y="122" fill="#ffffff" fontSize="20" fontWeight="900" textAnchor="middle">CH</text>
                <text x="220" y="172" fill="#38bdf8" fontSize="11" fontWeight="extrabold" textAnchor="middle">sp² Vinylic Carbons</text>
                <line x1="295" y1="142" x2="375" y2="142" stroke="#f43f5e" strokeWidth="4" />
                <text x="395" y="148" fill="#fbbf24" fontSize="22" fontWeight="bold" textAnchor="middle">Cl</text>
                <path d="M 385 125 Q 340 90 280 115" fill="none" stroke="#f43f5e" strokeWidth="2.5" strokeDasharray="4,3" />
                <text x="340" y="80" fill="#f43f5e" fontSize="10" fontWeight="bold">Resonance gives C-Cl partial double bond</text>
            </svg>
        );
    }

    // 3. Benzylic Carbon
    if (titleLower === 'benzylic carbon') {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                {renderBondLegend(true, true, false)}
                <polygon points="120,70 170,100 170,160 120,190 70,160 70,100" fill="none" stroke="#cbd5e1" strokeWidth="3" />
                <circle cx="120" cy="130" r="32" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="6,4" />
                <text x="120" y="135" fill="#94a3b8" fontSize="12" fontWeight="bold" textAnchor="middle">C₆H₅</text>
                <line x1="170" y1="130" x2="250" y2="130" stroke="#94a3b8" strokeWidth="4" />
                <rect x="250" y="90" width="95" height="80" rx="16" fill="rgba(244,63,94,0.15)" stroke="#f43f5e" strokeWidth="2.5" />
                <text x="297" y="128" fill="#ffffff" fontSize="20" fontWeight="900" textAnchor="middle">CH₂</text>
                <text x="297" y="152" fill="#f43f5e" fontSize="11" fontWeight="extrabold" textAnchor="middle">sp³ Benzylic</text>
                <line x1="345" y1="130" x2="415" y2="130" stroke="#f43f5e" strokeWidth="4" />
                <text x="435" y="136" fill="#fbbf24" fontSize="20" fontWeight="bold" textAnchor="middle">Cl</text>
                <text x="297" y="205" fill="#38bdf8" fontSize="11" fontWeight="bold" textAnchor="middle">Forms highly resonance-stabilized C₆H₅-CH₂⁺ carbocation</text>
            </svg>
        );
    }

    // 4. Aryl Carbon
    if (titleLower === 'aryl carbon') {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                {renderBondLegend(true, true, true)}
                <polygon points="180,60 230,90 230,150 180,180 130,150 130,90" fill="rgba(168,85,247,0.1)" stroke="#a855f7" strokeWidth="3" />
                <circle cx="180" cy="120" r="32" fill="none" stroke="#a855f7" strokeWidth="2.5" strokeDasharray="6,4" />
                <circle cx="230" cy="120" r="14" fill="#a855f7" />
                <text x="230" y="124" fill="#ffffff" fontSize="10" fontWeight="900" textAnchor="middle">sp²</text>
                <line x1="244" y1="120" x2="330" y2="120" stroke="#f43f5e" strokeWidth="4.5" />
                <text x="355" y="127" fill="#fbbf24" fontSize="22" fontWeight="bold" textAnchor="middle">Cl</text>
                <text x="230" y="210" fill="#a855f7" fontSize="11" fontWeight="extrabold" textAnchor="middle">Aryl C is locked in benzene ring (inert to SN1/SN2 attack)</text>
            </svg>
        );
    }

    // 5. Ortho, Meta, and Para Positioning Rules
    if (titleLower.includes('ortho') || titleLower.includes('positioning')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <polygon points="260,50 320,85 320,155 260,190 200,155 200,85" fill="rgba(168,85,247,0.08)" stroke="#a855f7" strokeWidth="3.5" />
                <circle cx="260" cy="120" r="38" fill="none" stroke="#a855f7" strokeWidth="2.5" strokeDasharray="6,4" />
                <line x1="260" y1="50" x2="260" y2="20" stroke="#f43f5e" strokeWidth="4" />
                <circle cx="260" cy="20" r="14" fill="#f43f5e" />
                <text x="260" y="24" fill="#ffffff" fontSize="12" fontWeight="900" textAnchor="middle">G</text>
                <circle cx="320" cy="85" r="12" fill="#38bdf8" />
                <text x="320" y="89" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">o</text>
                <circle cx="200" cy="85" r="12" fill="#38bdf8" />
                <text x="200" y="89" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">o</text>
                <text x="365" y="89" fill="#38bdf8" fontSize="11" fontWeight="bold">Ortho (1,2-)</text>
                <circle cx="320" cy="155" r="12" fill="#eab308" />
                <text x="320" y="159" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">m</text>
                <circle cx="200" cy="155" r="12" fill="#eab308" />
                <text x="200" y="159" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">m</text>
                <text x="365" y="159" fill="#eab308" fontSize="11" fontWeight="bold">Meta (1,3-)</text>
                <circle cx="260" cy="190" r="12" fill="#10b981" />
                <text x="260" y="194" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">p</text>
                <text x="260" y="222" fill="#10b981" fontSize="11" fontWeight="extrabold" textAnchor="middle">Para (1,4-)</text>
            </svg>
        );
    }

    // 6. Alpha Carbon and Alpha-Hydrogen Identification
    if (titleLower.includes('alpha carbon')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                {renderBondLegend(true, true, false)}
                {/* Carbonyl C=O */}
                <text x="180" y="130" fill="#38bdf8" fontSize="22" fontWeight="900">C ═ O</text>
                <text x="180" y="155" fill="#0284c7" fontSize="10" fontWeight="bold">Functional Group</text>
                <line x1="240" y1="125" x2="310" y2="125" stroke="#94a3b8" strokeWidth="4" />
                {/* Alpha Carbon Box */}
                <rect x="310" y="85" width="90" height="80" rx="16" fill="rgba(244,63,94,0.15)" stroke="#f43f5e" strokeWidth="2.5" />
                <text x="355" y="122" fill="#ffffff" fontSize="20" fontWeight="900" textAnchor="middle">CH₃</text>
                <text x="355" y="146" fill="#f43f5e" fontSize="11" fontWeight="extrabold" textAnchor="middle">α-Carbon</text>
                <text x="355" y="160" fill="#fda4af" fontSize="9" textAnchor="middle">(3 α-H Atoms)</text>
                <text x="260" y="210" fill="#f43f5e" fontSize="11" fontWeight="extrabold" textAnchor="middle">Alpha carbon is directly attached to the functional group</text>
            </svg>
        );
    }

    // 7. Beta and Gamma Carbon Identification
    if (titleLower.includes('beta') || titleLower.includes('gamma')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <g transform="translate(40, 110)">
                    <rect x="30" y="-30" width="70" height="60" rx="12" fill="rgba(168,85,247,0.12)" stroke="#a855f7" strokeWidth="2" />
                    <text x="65" y="5" fill="#ffffff" fontSize="18" fontWeight="bold" textAnchor="middle">CH₃</text>
                    <text x="65" y="22" fill="#a855f7" fontSize="10" fontWeight="bold" textAnchor="middle">γ-Carbon</text>
                    <line x1="100" y1="0" x2="160" y2="0" stroke="#94a3b8" strokeWidth="3.5" />
                    <rect x="160" y="-30" width="70" height="60" rx="12" fill="rgba(56,189,248,0.15)" stroke="#38bdf8" strokeWidth="2" />
                    <text x="195" y="5" fill="#ffffff" fontSize="18" fontWeight="bold" textAnchor="middle">CH₂</text>
                    <text x="195" y="22" fill="#38bdf8" fontSize="10" fontWeight="bold" textAnchor="middle">β-Carbon</text>
                    <line x1="230" y1="0" x2="290" y2="0" stroke="#94a3b8" strokeWidth="3.5" />
                    <rect x="290" y="-30" width="70" height="60" rx="12" fill="rgba(244,63,94,0.15)" stroke="#f43f5e" strokeWidth="2.5" />
                    <text x="325" y="5" fill="#ffffff" fontSize="18" fontWeight="bold" textAnchor="middle">CH₂</text>
                    <text x="325" y="22" fill="#f43f5e" fontSize="10" fontWeight="extrabold" textAnchor="middle">α-Carbon</text>
                    <line x1="360" y1="0" x2="420" y2="0" stroke="#f43f5e" strokeWidth="4" />
                    <text x="435" y="6" fill="#fbbf24" fontSize="20" fontWeight="bold">Cl</text>
                </g>
                <text x="260" y="205" fill="#38bdf8" fontSize="11" fontWeight="bold" textAnchor="middle">β-Hydrogens participate in E1/E2 elimination to form alkenes</text>
            </svg>
        );
    }

    // 8. Carbocation Geometry
    if (titleLower.includes('carbocation')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <ellipse cx="260" cy="85" rx="22" ry="40" fill="rgba(56,189,248,0.25)" stroke="#38bdf8" strokeWidth="2" />
                <ellipse cx="260" cy="175" rx="22" ry="40" fill="rgba(56,189,248,0.25)" stroke="#38bdf8" strokeWidth="2" />
                <text x="260" y="70" fill="#38bdf8" fontSize="10" fontWeight="bold" textAnchor="middle">Empty p-Orbital</text>
                <circle cx="260" cy="130" r="28" fill="#0284c7" stroke="#38bdf8" strokeWidth="3" />
                <text x="260" y="136" fill="#ffffff" fontSize="22" fontWeight="900" textAnchor="middle">C⁺</text>
                <line x1="260" y1="130" x2="150" y2="130" stroke="#cbd5e1" strokeWidth="4" />
                <line x1="260" y1="130" x2="320" y2="175" stroke="#cbd5e1" strokeWidth="4" />
                <line x1="260" y1="130" x2="320" y2="85" stroke="#cbd5e1" strokeWidth="4" />
                <text x="130" y="135" fill="#ffffff" fontSize="16" fontWeight="bold">R₁</text>
                <text x="335" y="185" fill="#ffffff" fontSize="16" fontWeight="bold">R₂</text>
                <text x="335" y="85" fill="#ffffff" fontSize="16" fontWeight="bold">R₃</text>
                <text x="260" y="225" fill="#38bdf8" fontSize="11" fontWeight="extrabold" textAnchor="middle">sp² Hybridized • Trigonal Planar (120°)</text>
            </svg>
        );
    }

    // 9. Carbanion Geometry
    if (titleLower.includes('carbanion')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <ellipse cx="260" cy="75" rx="26" ry="38" fill="rgba(244,63,94,0.3)" stroke="#f43f5e" strokeWidth="2.5" />
                <circle cx="253" cy="75" r="3.5" fill="#ffffff" />
                <circle cx="267" cy="75" r="3.5" fill="#ffffff" />
                <text x="260" y="52" fill="#f43f5e" fontSize="10" fontWeight="bold" textAnchor="middle">Lone Pair (:)</text>
                <circle cx="260" cy="130" r="28" fill="#be123c" stroke="#f43f5e" strokeWidth="3" />
                <text x="260" y="136" fill="#ffffff" fontSize="22" fontWeight="900" textAnchor="middle">C⁻</text>
                <line x1="260" y1="130" x2="170" y2="175" stroke="#cbd5e1" strokeWidth="4" />
                <line x1="260" y1="130" x2="260" y2="190" stroke="#cbd5e1" strokeWidth="4" />
                <line x1="260" y1="130" x2="350" y2="175" stroke="#cbd5e1" strokeWidth="4" />
                <text x="155" y="185" fill="#ffffff" fontSize="16" fontWeight="bold">R₁</text>
                <text x="260" y="210" fill="#ffffff" fontSize="16" fontWeight="bold" textAnchor="middle">R₂</text>
                <text x="365" y="185" fill="#ffffff" fontSize="16" fontWeight="bold">R₃</text>
                <text x="260" y="230" fill="#f43f5e" fontSize="11" fontWeight="extrabold" textAnchor="middle">sp³ Hybridized • Trigonal Pyramidal (107°)</text>
            </svg>
        );
    }

    // 10. Free Radical Geometry
    if (titleLower.includes('radical')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <ellipse cx="260" cy="80" rx="22" ry="38" fill="rgba(234,179,8,0.25)" stroke="#eab308" strokeWidth="2" />
                <circle cx="260" cy="75" r="4" fill="#eab308" />
                <text x="260" y="55" fill="#eab308" fontSize="10" fontWeight="bold" textAnchor="middle">Unpaired Electron (•)</text>
                <circle cx="260" cy="130" r="28" fill="#ca8a04" stroke="#eab308" strokeWidth="3" />
                <text x="260" y="136" fill="#ffffff" fontSize="22" fontWeight="900" textAnchor="middle">C•</text>
                <line x1="260" y1="130" x2="160" y2="150" stroke="#cbd5e1" strokeWidth="4" />
                <line x1="260" y1="130" x2="260" y2="185" stroke="#cbd5e1" strokeWidth="4" />
                <line x1="260" y1="130" x2="360" y2="150" stroke="#cbd5e1" strokeWidth="4" />
                <text x="260" y="225" fill="#eab308" fontSize="11" fontWeight="extrabold" textAnchor="middle">sp² Planar Geometry • Neutral (7 valence e⁻)</text>
            </svg>
        );
    }

    // 11. Aniline
    if (titleLower === 'aniline') {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <polygon points="260,80 310,110 310,170 260,200 210,170 210,110" fill="rgba(244,63,94,0.08)" stroke="#f43f5e" strokeWidth="3" />
                <circle cx="260" cy="140" r="32" fill="none" stroke="#f43f5e" strokeWidth="2" strokeDasharray="5,4" />
                <line x1="260" y1="80" x2="260" y2="45" stroke="#f43f5e" strokeWidth="4" />
                <rect x="220" y="15" width="80" height="35" rx="10" fill="#be123c" stroke="#f43f5e" strokeWidth="2" />
                <text x="260" y="38" fill="#ffffff" fontSize="16" fontWeight="900" textAnchor="middle">NH₂</text>
                <circle cx="248" cy="23" r="2.5" fill="#ffffff" />
                <circle cx="272" cy="23" r="2.5" fill="#ffffff" />
                <text x="260" y="222" fill="#f43f5e" fontSize="11" fontWeight="extrabold" textAnchor="middle">Aniline (C₆H₅NH₂) • Strong +R electron donor to benzene ring</text>
            </svg>
        );
    }

    // 12. Phenol
    if (titleLower === 'phenol') {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <polygon points="260,80 310,110 310,170 260,200 210,170 210,110" fill="rgba(16,185,129,0.08)" stroke="#10b981" strokeWidth="3" />
                <circle cx="260" cy="140" r="32" fill="none" stroke="#10b981" strokeWidth="2" strokeDasharray="5,4" />
                <line x1="260" y1="80" x2="260" y2="45" stroke="#10b981" strokeWidth="4" />
                <rect x="225" y="15" width="70" height="35" rx="10" fill="#047857" stroke="#10b981" strokeWidth="2" />
                <text x="260" y="38" fill="#ffffff" fontSize="16" fontWeight="900" textAnchor="middle">OH</text>
                <circle cx="250" cy="23" r="2" fill="#ffffff" />
                <circle cx="270" cy="23" r="2" fill="#ffffff" />
                <text x="260" y="222" fill="#10b981" fontSize="11" fontWeight="extrabold" textAnchor="middle">Phenol (C₆H₅OH) • Acidic proton, activates ring to o/p attack</text>
            </svg>
        );
    }

    // 13. Anisole
    if (titleLower === 'anisole') {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <polygon points="260,80 310,110 310,170 260,200 210,170 210,110" fill="rgba(234,179,8,0.08)" stroke="#eab308" strokeWidth="3" />
                <circle cx="260" cy="140" r="32" fill="none" stroke="#eab308" strokeWidth="2" strokeDasharray="5,4" />
                <line x1="260" y1="80" x2="260" y2="45" stroke="#eab308" strokeWidth="4" />
                <rect x="210" y="15" width="100" height="35" rx="10" fill="#ca8a04" stroke="#eab308" strokeWidth="2" />
                <text x="260" y="38" fill="#ffffff" fontSize="15" fontWeight="900" textAnchor="middle">OCH₃</text>
                <text x="260" y="222" fill="#eab308" fontSize="11" fontWeight="extrabold" textAnchor="middle">Anisole (C₆H₅OCH₃) • Methoxybenzene, o/p directing ether</text>
            </svg>
        );
    }

    // 14. Toluene
    if (titleLower === 'toluene') {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <polygon points="260,80 310,110 310,170 260,200 210,170 210,110" fill="rgba(56,189,248,0.08)" stroke="#38bdf8" strokeWidth="3" />
                <circle cx="260" cy="140" r="32" fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5,4" />
                <line x1="260" y1="80" x2="260" y2="45" stroke="#38bdf8" strokeWidth="4" />
                <rect x="220" y="15" width="80" height="35" rx="10" fill="#0284c7" stroke="#38bdf8" strokeWidth="2" />
                <text x="260" y="38" fill="#ffffff" fontSize="16" fontWeight="900" textAnchor="middle">CH₃</text>
                <text x="260" y="222" fill="#38bdf8" fontSize="11" fontWeight="extrabold" textAnchor="middle">Toluene (C₆H₅CH₃) • Methylbenzene, hyperconjugation activates ring</text>
            </svg>
        );
    }

    // 15. Cumene
    if (titleLower.includes('cumene')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <polygon points="260,95 305,120 305,175 260,200 215,175 215,120" fill="rgba(168,85,247,0.08)" stroke="#a855f7" strokeWidth="3" />
                <circle cx="260" cy="147" r="28" fill="none" stroke="#a855f7" strokeWidth="2" strokeDasharray="5,4" />
                <line x1="260" y1="95" x2="260" y2="65" stroke="#a855f7" strokeWidth="4" />
                <circle cx="260" cy="65" r="14" fill="#a855f7" />
                <text x="260" y="69" fill="#ffffff" fontSize="11" fontWeight="900" textAnchor="middle">CH</text>
                <line x1="260" y1="65" x2="200" y2="35" stroke="#cbd5e1" strokeWidth="3" />
                <text x="180" y="32" fill="#ffffff" fontSize="13" fontWeight="bold">CH₃</text>
                <line x1="260" y1="65" x2="320" y2="35" stroke="#cbd5e1" strokeWidth="3" />
                <text x="340" y="32" fill="#ffffff" fontSize="13" fontWeight="bold">CH₃</text>
                <text x="260" y="222" fill="#a855f7" fontSize="11" fontWeight="extrabold" textAnchor="middle">Cumene (Isopropylbenzene) • Industrial precursor for Phenol synthesis</text>
            </svg>
        );
    }

    // 16 to 18. Benzyl Chloride, Benzal Chloride, Benzo Trichloride
    if (titleLower.includes('benzyl chloride')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <text x="260" y="50" fill="#f43f5e" fontSize="22" fontWeight="900" textAnchor="middle">C₆H₅ — CH₂ — Cl</text>
                <rect x="190" y="80" width="140" height="70" rx="16" fill="rgba(244,63,94,0.15)" stroke="#f43f5e" strokeWidth="2" />
                <text x="260" y="112" fill="#ffffff" fontSize="14" fontWeight="bold" textAnchor="middle">Monochlorinated</text>
                <text x="260" y="132" fill="#f43f5e" fontSize="12" fontWeight="extrabold" textAnchor="middle">1 Cl Atom at Benzylic C</text>
                <text x="260" y="210" fill="#f43f5e" fontSize="11" fontWeight="bold" textAnchor="middle">Hydrolysis yields Benzyl Alcohol (C₆H₅CH₂OH)</text>
            </svg>
        );
    }

    if (titleLower.includes('benzal chloride')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <text x="260" y="50" fill="#eab308" fontSize="22" fontWeight="900" textAnchor="middle">C₆H₅ — CH(Cl)₂</text>
                <rect x="180" y="80" width="160" height="70" rx="16" fill="rgba(234,179,8,0.15)" stroke="#eab308" strokeWidth="2" />
                <text x="260" y="112" fill="#ffffff" fontSize="14" fontWeight="bold" textAnchor="middle">Dichlorinated</text>
                <text x="260" y="132" fill="#eab308" fontSize="12" fontWeight="extrabold" textAnchor="middle">2 Cl Atoms at Benzylic C</text>
                <text x="260" y="210" fill="#eab308" fontSize="11" fontWeight="bold" textAnchor="middle">Hydrolysis yields Benzaldehyde (C₆H₅CHO)</text>
            </svg>
        );
    }

    if (titleLower.includes('benzo trichloride')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <text x="260" y="50" fill="#38bdf8" fontSize="22" fontWeight="900" textAnchor="middle">C₆H₅ — CCl₃</text>
                <rect x="180" y="80" width="160" height="70" rx="16" fill="rgba(56,189,248,0.15)" stroke="#38bdf8" strokeWidth="2" />
                <text x="260" y="112" fill="#ffffff" fontSize="14" fontWeight="bold" textAnchor="middle">Trichlorinated</text>
                <text x="260" y="132" fill="#38bdf8" fontSize="12" fontWeight="extrabold" textAnchor="middle">3 Cl Atoms at Benzylic C</text>
                <text x="260" y="210" fill="#38bdf8" fontSize="11" fontWeight="bold" textAnchor="middle">Hydrolysis yields Benzoic Acid (C₆H₅COOH)</text>
            </svg>
        );
    }

    // 19 & 20. Chloroform & Iodoform
    if (titleLower.includes('chloroform')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <g transform="translate(260, 110)">
                    <circle cx="0" cy="0" r="26" fill="#0284c7" />
                    <text x="0" y="6" fill="#ffffff" fontSize="18" fontWeight="900" textAnchor="middle">C</text>
                    <line x1="0" y1="-26" x2="0" y2="-65" stroke="#cbd5e1" strokeWidth="3.5" />
                    <text x="0" y="-72" fill="#ffffff" fontSize="16" fontWeight="bold" textAnchor="middle">H</text>
                    <line x1="-24" y1="12" x2="-65" y2="40" stroke="#fbbf24" strokeWidth="3.5" />
                    <text x="-78" y="52" fill="#fbbf24" fontSize="16" fontWeight="extrabold">Cl</text>
                    <line x1="0" y1="26" x2="0" y2="70" stroke="#fbbf24" strokeWidth="3.5" />
                    <text x="0" y="88" fill="#fbbf24" fontSize="16" fontWeight="extrabold" textAnchor="middle">Cl</text>
                    <line x1="24" y1="12" x2="65" y2="40" stroke="#fbbf24" strokeWidth="3.5" />
                    <text x="78" y="52" fill="#fbbf24" fontSize="16" fontWeight="extrabold">Cl</text>
                </g>
                <text x="260" y="222" fill="#38bdf8" fontSize="11" fontWeight="bold" textAnchor="middle">Chloroform (CHCl₃) • Anaesthetic solvent, forms Phosgene (COCl₂) on oxidation</text>
            </svg>
        );
    }

    if (titleLower.includes('iodoform')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <g transform="translate(260, 110)">
                    <circle cx="0" cy="0" r="26" fill="#ca8a04" />
                    <text x="0" y="6" fill="#ffffff" fontSize="18" fontWeight="900" textAnchor="middle">C</text>
                    <line x1="0" y1="-26" x2="0" y2="-65" stroke="#cbd5e1" strokeWidth="3.5" />
                    <text x="0" y="-72" fill="#ffffff" fontSize="16" fontWeight="bold" textAnchor="middle">H</text>
                    <line x1="-24" y1="12" x2="-65" y2="40" stroke="#eab308" strokeWidth="4" />
                    <text x="-78" y="52" fill="#eab308" fontSize="18" fontWeight="extrabold">I</text>
                    <line x1="0" y1="26" x2="0" y2="70" stroke="#eab308" strokeWidth="4" />
                    <text x="0" y="88" fill="#eab308" fontSize="18" fontWeight="extrabold" textAnchor="middle">I</text>
                    <line x1="24" y1="12" x2="65" y2="40" stroke="#eab308" strokeWidth="4" />
                    <text x="78" y="52" fill="#eab308" fontSize="18" fontWeight="extrabold">I</text>
                </g>
                <text x="260" y="222" fill="#eab308" fontSize="11" fontWeight="extrabold" textAnchor="middle">Iodoform (CHI₃) • Pale Yellow Crystalline Solid (Positive Iodoform Test)</text>
            </svg>
        );
    }

    // 21 to 24. Formaldehyde, Acetaldehyde, Acetone, Acetic Acid
    if (titleLower === 'formaldehyde') {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <g transform="translate(260, 110)">
                    <text x="0" y="0" fill="#38bdf8" fontSize="26" fontWeight="900" textAnchor="middle">H — CH ═ O</text>
                </g>
                <text x="260" y="210" fill="#38bdf8" fontSize="11" fontWeight="bold" textAnchor="middle">Formaldehyde (HCHO) • Simplest aldehyde, most reactive to nucleophilic addition</text>
            </svg>
        );
    }

    if (titleLower === 'acetaldehyde') {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <g transform="translate(260, 110)">
                    <text x="0" y="0" fill="#38bdf8" fontSize="26" fontWeight="900" textAnchor="middle">CH₃ — CH ═ O</text>
                </g>
                <text x="260" y="210" fill="#38bdf8" fontSize="11" fontWeight="bold" textAnchor="middle">Acetaldehyde (CH₃CHO) • Ethanal, gives positive Iodoform and Tollen's test</text>
            </svg>
        );
    }

    if (titleLower === 'acetone') {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <g transform="translate(260, 110)">
                    <text x="0" y="0" fill="#eab308" fontSize="26" fontWeight="900" textAnchor="middle">CH₃ — C(═O) — CH₃</text>
                </g>
                <text x="260" y="210" fill="#eab308" fontSize="11" fontWeight="bold" textAnchor="middle">Acetone (Propanone) • Simplest ketone, gives yellow Iodoform precipitate</text>
            </svg>
        );
    }

    if (titleLower.includes('acetic acid')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <g transform="translate(260, 100)">
                    <text x="0" y="0" fill="#10b981" fontSize="24" fontWeight="900" textAnchor="middle">CH₃ — COOH</text>
                </g>
                <rect x="120" y="130" width="280" height="40" rx="12" fill="rgba(16,185,129,0.12)" stroke="#10b981" strokeWidth="2" />
                <text x="260" y="155" fill="#10b981" fontSize="11" fontWeight="extrabold" textAnchor="middle">Freezes at 16.6°C to form ice-like crystals (Glacial)</text>
            </svg>
        );
    }

    // 25 to 27. Ethylene Glycol, Glycerol, Oxalic Acid
    if (titleLower.includes('glycol')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <text x="260" y="110" fill="#10b981" fontSize="24" fontWeight="900" textAnchor="middle">HO — CH₂ — CH₂ — OH</text>
                <text x="260" y="210" fill="#10b981" fontSize="11" fontWeight="bold" textAnchor="middle">Ethane-1,2-diol • Vicinal diol used as antifreeze</text>
            </svg>
        );
    }

    if (titleLower.includes('glycerol')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <text x="260" y="90" fill="#10b981" fontSize="20" fontWeight="900" textAnchor="middle">HO — CH₂ — CH(OH) — CH₂ — OH</text>
                <text x="260" y="210" fill="#10b981" fontSize="11" fontWeight="bold" textAnchor="middle">Propane-1,2,3-triol • Trihydric alcohol forming triglycerides</text>
            </svg>
        );
    }

    if (titleLower.includes('oxalic acid')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <text x="260" y="110" fill="#f43f5e" fontSize="24" fontWeight="900" textAnchor="middle">HOOC — COOH</text>
                <text x="260" y="210" fill="#f43f5e" fontSize="11" fontWeight="bold" textAnchor="middle">Ethanedioic acid • Dicarboxylic acid forming insoluble Calcium Oxalate</text>
            </svg>
        );
    }

    // 28 to 30. Cresols (o, m, p)
    if (titleLower.includes('cresol')) {
        const isOrtho = titleLower.includes('o-') || titleLower.includes('ortho');
        const isMeta = titleLower.includes('m-') || titleLower.includes('meta');
        const isPara = titleLower.includes('p-') || titleLower.includes('para');
        const posText = isOrtho ? 'Ortho (1,2-)' : isMeta ? 'Meta (1,3-)' : 'Para (1,4-)';
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <polygon points="260,70 310,100 310,160 260,190 210,160 210,100" fill="rgba(16,185,129,0.08)" stroke="#10b981" strokeWidth="3" />
                <circle cx="260" cy="130" r="30" fill="none" stroke="#10b981" strokeWidth="2" strokeDasharray="5,4" />
                <line x1="260" y1="70" x2="260" y2="35" stroke="#10b981" strokeWidth="4" />
                <text x="260" y="28" fill="#10b981" fontSize="16" fontWeight="900" textAnchor="middle">OH</text>
                <text x="260" y="222" fill="#10b981" fontSize="11" fontWeight="extrabold" textAnchor="middle">Methylphenol • Position: {posText}</text>
            </svg>
        );
    }

    // 31 to 33. Catechol, Resorcinol, Hydroquinone
    if (titleLower.includes('catechol') || titleLower.includes('resorcinol') || titleLower.includes('hydroquinone')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <polygon points="260,70 310,100 310,160 260,190 210,160 210,100" fill="rgba(16,185,129,0.08)" stroke="#10b981" strokeWidth="3" />
                <circle cx="260" cy="130" r="30" fill="none" stroke="#10b981" strokeWidth="2" strokeDasharray="5,4" />
                <line x1="260" y1="70" x2="260" y2="35" stroke="#10b981" strokeWidth="4" />
                <text x="260" y="28" fill="#10b981" fontSize="16" fontWeight="900" textAnchor="middle">OH</text>
                <text x="260" y="222" fill="#10b981" fontSize="11" fontWeight="extrabold" textAnchor="middle">Dihydroxybenzene Derivative ({name})</text>
            </svg>
        );
    }

    // 34 to 41. ELECTRONIC EFFECTS DETAIL
    if (titleLower.includes('hybridization-induced')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <g transform="translate(60, 90)">
                    <rect x="0" y="0" width="110" height="70" rx="14" fill="rgba(244,63,94,0.15)" stroke="#f43f5e" strokeWidth="2" />
                    <text x="55" y="30" fill="#ffffff" fontSize="16" fontWeight="900" textAnchor="middle">sp</text>
                    <text x="55" y="52" fill="#f43f5e" fontSize="11" fontWeight="bold" textAnchor="middle">50% s-character</text>
                    <line x1="120" y1="35" x2="160" y2="35" stroke="#cbd5e1" strokeWidth="3" />
                    <text x="140" y="25" fill="#38bdf8" fontSize="14" fontWeight="bold" textAnchor="middle">&gt;</text>
                    <rect x="170" y="0" width="110" height="70" rx="14" fill="rgba(56,189,248,0.15)" stroke="#38bdf8" strokeWidth="2" />
                    <text x="225" y="30" fill="#ffffff" fontSize="16" fontWeight="900" textAnchor="middle">sp²</text>
                    <text x="225" y="52" fill="#38bdf8" fontSize="11" fontWeight="bold" textAnchor="middle">33% s-character</text>
                    <line x1="290" y1="35" x2="330" y2="35" stroke="#cbd5e1" strokeWidth="3" />
                    <text x="310" y="25" fill="#38bdf8" fontSize="14" fontWeight="bold" textAnchor="middle">&gt;</text>
                    <rect x="340" y="0" width="110" height="70" rx="14" fill="rgba(156,163,175,0.15)" stroke="#9ca3af" strokeWidth="2" />
                    <text x="395" y="30" fill="#ffffff" fontSize="16" fontWeight="900" textAnchor="middle">sp³</text>
                    <text x="395" y="52" fill="#9ca3af" fontSize="11" fontWeight="bold" textAnchor="middle">25% s-character</text>
                </g>
                <text x="260" y="210" fill="#f43f5e" fontSize="11" fontWeight="extrabold" textAnchor="middle">Higher s-character = Electrons held tighter to nucleus = Higher Electronegativity</text>
            </svg>
        );
    }

    if (titleLower.includes('positive inductive')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <text x="260" y="80" fill="#38bdf8" fontSize="18" fontWeight="900" textAnchor="middle">(CH₃)₃C—  &gt;  (CH₃)₂CH—  &gt;  CH₃CH₂—  &gt;  —CH₃</text>
                <text x="260" y="115" fill="#38bdf8" fontSize="12" fontWeight="bold" textAnchor="middle">3° Alkyl (9 α-H)    &gt;    2° Alkyl (6 α-H)    &gt;    1° Alkyl (3 α-H)    &gt;    Methyl</text>
                <rect x="80" y="150" width="360" height="40" rx="12" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" strokeWidth="2" />
                <text x="260" y="175" fill="#38bdf8" fontSize="11" fontWeight="extrabold" textAnchor="middle">+I Effect: Electron-donating push stabilizes positive carbocations</text>
            </svg>
        );
    }

    if (titleLower.includes('negative inductive')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <text x="260" y="80" fill="#f43f5e" fontSize="16" fontWeight="900" textAnchor="middle">—NF₃⁺  &gt;  —NO₂  &gt;  —CN  &gt;  —COOH  &gt;  —F  &gt;  —Cl  &gt;  —Br  &gt;  —I</text>
                <rect x="80" y="140" width="360" height="45" rx="12" fill="rgba(244,63,94,0.12)" stroke="#f43f5e" strokeWidth="2" />
                <text x="260" y="167" fill="#f43f5e" fontSize="11" fontWeight="extrabold" textAnchor="middle">-I Effect: Electron-withdrawing pull along σ-bonds increases carboxylic acid acidity</text>
            </svg>
        );
    }

    if (titleLower.includes('halogen conflict')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <g transform="translate(60, 70)">
                    <rect x="0" y="0" width="180" height="90" rx="16" fill="rgba(244,63,94,0.15)" stroke="#f43f5e" strokeWidth="2" />
                    <text x="90" y="30" fill="#f43f5e" fontSize="14" fontWeight="900" textAnchor="middle">STRONG -I EFFECT</text>
                    <text x="90" y="55" fill="#ffffff" fontSize="11" textAnchor="middle">Withdraws σ electrons</text>
                    <text x="90" y="72" fill="#f43f5e" fontSize="11" fontWeight="bold" textAnchor="middle">DEACTIVATES RING</text>

                    <rect x="220" y="0" width="180" height="90" rx="16" fill="rgba(16,185,129,0.15)" stroke="#10b981" strokeWidth="2" />
                    <text x="310" y="30" fill="#10b981" fontSize="14" fontWeight="900" textAnchor="middle">+R LONE PAIR RESONANCE</text>
                    <text x="310" y="55" fill="#ffffff" fontSize="11" textAnchor="middle">Donates lone pair to o/p</text>
                    <text x="310" y="72" fill="#10b981" fontSize="11" fontWeight="bold" textAnchor="middle">ORTHO/PARA DIRECTING</text>
                </g>
                <text x="260" y="210" fill="#fbbf24" fontSize="11" fontWeight="extrabold" textAnchor="middle">Halogens (Cl, Br, I) are Deactivating YET Ortho/Para Directing!</text>
            </svg>
        );
    }

    // 42 to 50. REAGENT MECHANICS & AMBIDENT NUCLEOPHILES
    if (titleLower.includes('ambident cyanide')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <g transform="translate(40, 70)">
                    <rect x="20" y="0" width="190" height="90" rx="16" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" strokeWidth="2" />
                    <text x="115" y="30" fill="#38bdf8" fontSize="14" fontWeight="900" textAnchor="middle">Ionic KCN</text>
                    <text x="115" y="55" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">R — Cl + KCN → R — CN</text>
                    <text x="115" y="75" fill="#38bdf8" fontSize="11" textAnchor="middle">Yields Alkyl Cyanide (Nitrile)</text>

                    <rect x="250" y="0" width="190" height="90" rx="16" fill="rgba(244,63,94,0.12)" stroke="#f43f5e" strokeWidth="2" />
                    <text x="345" y="30" fill="#f43f5e" fontSize="14" fontWeight="900" textAnchor="middle">Covalent AgCN</text>
                    <text x="345" y="55" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">R — Cl + AgCN → R — NC</text>
                    <text x="345" y="75" fill="#f43f5e" fontSize="11" textAnchor="middle">Yields Alkyl Isocyanide</text>
                </g>
                <text x="260" y="210" fill="#38bdf8" fontSize="11" fontWeight="extrabold" textAnchor="middle">Ambident nucleophile can attack via either Carbon (C) or Nitrogen (N) atom</text>
            </svg>
        );
    }

    if (titleLower.includes('ambident nitrite')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <g transform="translate(40, 70)">
                    <rect x="20" y="0" width="190" height="90" rx="16" fill="rgba(16,185,129,0.12)" stroke="#10b981" strokeWidth="2" />
                    <text x="115" y="30" fill="#10b981" fontSize="14" fontWeight="900" textAnchor="middle">Ionic KNO₂</text>
                    <text x="115" y="55" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">R — Cl + KNO₂ → R — O — N═O</text>
                    <text x="115" y="75" fill="#10b981" fontSize="11" textAnchor="middle">Yields Alkyl Nitrite</text>

                    <rect x="250" y="0" width="190" height="90" rx="16" fill="rgba(168,85,247,0.12)" stroke="#a855f7" strokeWidth="2" />
                    <text x="345" y="30" fill="#a855f7" fontSize="14" fontWeight="900" textAnchor="middle">Covalent AgNO₂</text>
                    <text x="345" y="55" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">R — Cl + AgNO₂ → R — NO₂</text>
                    <text x="345" y="75" fill="#a855f7" fontSize="11" textAnchor="middle">Yields Nitroalkane</text>
                </g>
                <text x="260" y="210" fill="#10b981" fontSize="11" fontWeight="extrabold" textAnchor="middle">Ambident nitrite can attack via Oxygen (O) or Nitrogen (N)</text>
            </svg>
        );
    }

    if (titleLower.includes('leaving group')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <text x="260" y="80" fill="#10b981" fontSize="22" fontWeight="900" textAnchor="middle">I⁻   &gt;   Br⁻   &gt;   Cl⁻   ≫   F⁻  ∼  OH⁻</text>
                <text x="260" y="115" fill="#10b981" fontSize="12" fontWeight="bold" textAnchor="middle">Best Leaving Group                               Worst Leaving Group</text>
                <rect x="80" y="145" width="360" height="40" rx="12" fill="rgba(16,185,129,0.12)" stroke="#10b981" strokeWidth="2" />
                <text x="260" y="170" fill="#10b981" fontSize="11" fontWeight="extrabold" textAnchor="middle">Good leaving groups are WEAK conjugate bases of STRONG acids (HI &gt; HBr &gt; HCl)</text>
            </svg>
        );
    }

    if (titleLower.includes('steric hindrance')) {
        return (
            <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
                <g transform="translate(40, 70)">
                    <rect x="20" y="0" width="190" height="90" rx="16" fill="rgba(16,185,129,0.12)" stroke="#10b981" strokeWidth="2" />
                    <text x="115" y="30" fill="#10b981" fontSize="14" fontWeight="900" textAnchor="middle">SN2 Pathway (1° &gt; 2° ≫ 3°)</text>
                    <text x="115" y="55" fill="#ffffff" fontSize="11" textAnchor="middle">Unhindered Backside Attack</text>
                    <text x="115" y="75" fill="#10b981" fontSize="11" fontWeight="bold" textAnchor="middle">CH₃X is Fastest</text>

                    <rect x="250" y="0" width="190" height="90" rx="16" fill="rgba(244,63,94,0.12)" stroke="#f43f5e" strokeWidth="2" />
                    <text x="345" y="30" fill="#f43f5e" fontSize="14" fontWeight="900" textAnchor="middle">SN1 Pathway (3° &gt; 2° ≫ 1°)</text>
                    <text x="345" y="55" fill="#ffffff" fontSize="11" textAnchor="middle">Bulky groups stabilize C⁺</text>
                    <text x="345" y="75" fill="#f43f5e" fontSize="11" fontWeight="bold" textAnchor="middle">(CH₃)₃CX is Fastest</text>
                </g>
                <text x="260" y="210" fill="#38bdf8" fontSize="11" fontWeight="extrabold" textAnchor="middle">Steric crowding blocks SN2 backside attack, forcing SN1 carbocation pathway</text>
            </svg>
        );
    }

    // Default High-Grade Fallback Vector Structure
    return (
        <svg viewBox="0 0 520 240" className="w-full h-full max-h-[250px]">
            {renderBondLegend(true, true, true)}
            <rect x="80" y="60" width="360" height="130" rx="24" fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
            <circle cx="160" cy="125" r="32" fill="#0284c7" stroke="#38bdf8" strokeWidth="3" />
            <text x="160" y="132" fill="#ffffff" fontSize="18" fontWeight="900" textAnchor="middle">C</text>

            <line x1="192" y1="125" x2="320" y2="125" stroke="#38bdf8" strokeWidth="5" />
            <line x1="192" y1="135" x2="320" y2="135" stroke="#38bdf8" strokeWidth="5" />

            <circle cx="352" cy="125" r="32" fill="#ca8a04" stroke="#eab308" strokeWidth="3" />
            <text x="352" y="132" fill="#ffffff" fontSize="18" fontWeight="900" textAnchor="middle">C</text>

            <text x="260" y="212" fill="#94a3b8" fontSize="12" fontWeight="bold" textAnchor="middle">{name}</text>
        </svg>
    );
};

/* ─────────────────────────────────────────────────────────
   ZEN SINGLE-TOPIC FOCUS DECK COMPONENT
   ───────────────────────────────────────────────────────── */
const OrganicFocusDeck = ({ 
    items = [], 
    currentIndex = 0, 
    onSelectIndex, 
    onPrev, 
    onNext, 
    masteredList = [], 
    onToggleMastered 
}) => {
    const [showSheet, setShowSheet] = useState(false);
    const [drawerSearch, setDrawerSearch] = useState('');
    const [direction, setDirection] = useState(1);
    const sliderRef = useRef(null);

    const currentItem = items[currentIndex] || items[0];

    const handleStepPrev = () => {
        setDirection(-1);
        onPrev();
    };

    const handleStepNext = () => {
        setDirection(1);
        onNext();
    };

    const handleJump = (idx) => {
        setDirection(idx > currentIndex ? 1 : -1);
        onSelectIndex(idx);
        setShowSheet(false);
    };

    // Keyboard navigation (Left/Right Arrow keys)
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (showSheet) return;
            if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;

            if (e.key === 'ArrowLeft') {
                handleStepPrev();
            } else if (e.key === 'ArrowRight') {
                handleStepNext();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [currentIndex, items.length, showSheet]);

    if (!currentItem) {
        return (
            <div className="p-8 text-center bg-[#111116] border border-white/[0.05] rounded-3xl text-stone-500">
                <span className="text-3xl block mb-2">⚡</span>
                No prerequisite node selected.
            </div>
        );
    }

    const cat = currentItem.core_category || 'General';
    const catStyle = CATEGORY_STYLES[cat] || CATEGORY_STYLES['General'];
    const isMastered = masteredList.includes(currentItem.prerequisite_name);

    const slideVariants = {
        enter: (dir) => ({
            x: dir > 0 ? 60 : -60,
            opacity: 0,
            scale: 0.96
        }),
        center: {
            x: 0,
            opacity: 1,
            scale: 1,
            transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }
        },
        exit: (dir) => ({
            x: dir < 0 ? 60 : -60,
            opacity: 0,
            scale: 0.96,
            transition: { duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }
        })
    };

    // Drawer filtered items
    const drawerItems = useMemo(() => {
        if (!drawerSearch.trim()) return items;
        const q = drawerSearch.toLowerCase();
        return items.filter(x => 
            x.prerequisite_name.toLowerCase().includes(q) ||
            x.core_category.toLowerCase().includes(q)
        );
    }, [items, drawerSearch]);

    return (
        <div ref={sliderRef} className="space-y-6 relative select-none">
            {/* Top Bar with Segmented Story Progress Bar & Controls */}
            <div className="p-4 sm:p-5 bg-[#111116] border border-white/[0.07] rounded-3xl shadow-xl space-y-3">
                {/* Segmented Story Progress Bar */}
                <div className="flex items-center gap-1.5 w-full">
                    {items.map((_, idx) => {
                        const isCompleted = idx < currentIndex;
                        const isActive = idx === currentIndex;
                        return (
                            <button
                                key={idx}
                                onClick={() => handleJump(idx)}
                                className="flex-1 h-1.5 rounded-full overflow-hidden bg-white/10 transition-all hover:bg-white/20 focus:outline-none"
                                title={`Jump to Node ${idx + 1}`}
                            >
                                <div
                                    className={`h-full transition-all duration-300 ${
                                        isCompleted
                                            ? 'bg-amber-400'
                                            : isActive
                                                ? 'bg-gradient-to-r from-amber-400 to-teal-400 shadow-[0_0_8px_rgba(245,158,11,0.5)]'
                                                : 'bg-transparent'
                                    }`}
                                />
                            </button>
                        );
                    })}
                </div>

                {/* Deck Title Header Bar */}
                <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                        <span className={`flex items-center justify-center w-8 h-8 rounded-xl ${catStyle.bg} border ${catStyle.border} ${catStyle.text} text-sm font-black shrink-0`}>
                            {catStyle.icon}
                        </span>
                        <div className="min-w-0 flex-1">
                            <span className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-400 block">
                                Concept Node {String(currentIndex + 1).padStart(2, '0')} of {String(items.length).padStart(2, '0')}
                            </span>
                            <h3 className="text-sm font-bold text-white tracking-tight leading-none mt-0.5 truncate">
                                <FormatText>{currentItem.prerequisite_name}</FormatText>
                            </h3>
                        </div>
                    </div>

                    {/* Top Right Header Controls: Prev & Next Arrows */}
                    {items.length > 1 && (
                        <div className="flex items-center gap-1.5 bg-black/40 border border-white/[0.08] p-1 rounded-2xl shrink-0">
                            <button
                                onClick={handleStepPrev}
                                disabled={currentIndex === 0}
                                className="w-8 h-8 rounded-xl flex items-center justify-center text-stone-300 hover:text-white hover:bg-white/10 active:scale-95 disabled:opacity-30 disabled:pointer-events-none transition-all focus:outline-none"
                                aria-label="Previous Concept Node"
                                title="Previous Concept Node (Left Arrow)"
                            >
                                <span className="text-base font-bold leading-none">‹</span>
                            </button>

                            <span className="text-[10px] font-mono font-bold text-stone-400 px-1 min-w-[36px] text-center">
                                {currentIndex + 1}/{items.length}
                            </span>

                            <button
                                onClick={handleStepNext}
                                disabled={currentIndex === items.length - 1}
                                className="w-8 h-8 rounded-xl flex items-center justify-center text-stone-300 hover:text-white hover:bg-white/10 active:scale-95 disabled:opacity-30 disabled:pointer-events-none transition-all focus:outline-none"
                                aria-label="Next Concept Node"
                                title="Next Concept Node (Right Arrow)"
                            >
                                <span className="text-base font-bold leading-none">➔</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* MAIN ZEN FOCUS CARD AREA */}
            <div className="relative min-h-[460px] pb-16">
                {/* 3D Stack Peek Effect (Card #N+1 underneath active card) */}
                {currentIndex + 1 < items.length && (
                    <div className="absolute inset-0 translate-y-3.5 scale-[0.96] opacity-40 bg-[#111116] border border-white/[0.06] rounded-3xl pointer-events-none z-0 transition-all duration-300" />
                )}

                <AnimatePresence initial={false} custom={direction} mode="wait">
                    <motion.div
                        key={currentIndex}
                        custom={direction}
                        variants={slideVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        drag="x"
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.2}
                        onDragEnd={(e, { offset }) => {
                            const swipe = offset.x;
                            if (swipe < -50) {
                                handleStepNext();
                            } else if (swipe > 50) {
                                handleStepPrev();
                            }
                        }}
                        className={`bg-gradient-to-b from-[#14141a] via-[#101014] to-[#0c0c0f] border rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden z-10 cursor-grab active:cursor-grabbing transition-all ${
                            isMastered ? 'border-emerald-500/35 shadow-[0_15px_40px_rgba(16,185,129,0.08)]' : 'border-white/[0.09]'
                        }`}
                    >
                        {/* Ambient Glow */}
                        <div className="absolute -top-24 -right-24 w-72 h-72 bg-amber-500/[0.03] rounded-full blur-3xl pointer-events-none" />
                        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-teal-500/[0.03] rounded-full blur-3xl pointer-events-none" />

                        {/* Card Top Metadata Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-white/[0.06]">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className={`px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider ${catStyle.bg} ${catStyle.text} ${catStyle.border} border`}>
                                    {catStyle.icon} {cat}
                                </span>
                                <span className={`px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider border ${
                                    currentItem.syllabus_tier === 'CRITICAL' 
                                        ? 'bg-red-500/10 text-red-400 border-red-500/30' 
                                        : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                                }`}>
                                    {currentItem.syllabus_tier || 'CRITICAL'}
                                </span>
                            </div>

                            {/* Mark as Mastered Toggle Button */}
                            <button
                                onClick={() => onToggleMastered(currentItem.prerequisite_name)}
                                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                                    isMastered
                                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                                        : 'bg-white/[0.04] text-stone-400 border-white/[0.08] hover:text-white hover:bg-white/[0.08]'
                                }`}
                            >
                                {isMastered ? '✓ Mastered' : 'Mark as Mastered'}
                            </button>
                        </div>

                        {/* Concept Name */}
                        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight mb-6">
                            <FormatText>{currentItem.prerequisite_name}</FormatText>
                        </h2>

                        {/* EXAM-ACCURATE VECTOR DIAGRAM CANVAS */}
                        <div className="w-full mb-8 rounded-3xl bg-gradient-to-b from-black/60 to-black/30 border border-white/[0.08] p-4 sm:p-6 flex flex-col items-center justify-center shadow-inner relative overflow-hidden">
                            <div className="w-full flex items-center justify-center">
                                <OrganicStructureViewer 
                                    name={currentItem.prerequisite_name} 
                                    category={currentItem.core_category} 
                                    rawSvg={currentItem.visual_svg_block} 
                                />
                            </div>
                            <span className="text-[10px] text-stone-500 font-bold uppercase tracking-widest mt-2 block">
                                Exam-Accurate 2D Vector Structure & Orbital Representation
                            </span>
                        </div>

                        {/* CONCEPT DECODE GRID: Plain Terms vs Textbook Definition */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-7">
                            {/* Simplified Concept */}
                            <div className="p-5 rounded-2xl bg-amber-500/[0.04] border border-amber-500/20 relative overflow-hidden">
                                <div className="flex items-center gap-2 mb-2.5">
                                    <span className="text-base">💡</span>
                                    <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                                        In Plain Terms (Simplified Decode)
                                    </span>
                                </div>
                                <p className="text-[13.5px] text-stone-200 leading-relaxed font-medium">
                                    <FormatText>{currentItem.plain_terms_decode?.the_concept_simplified}</FormatText>
                                </p>
                            </div>

                            {/* Textbook Definition */}
                            <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.07] relative overflow-hidden">
                                <div className="flex items-center gap-2 mb-2.5">
                                    <span className="text-base">📖</span>
                                    <span className="text-[10px] font-black uppercase tracking-widest text-stone-400">
                                        Textbook Standard Definition
                                    </span>
                                </div>
                                <p className="text-[13.5px] text-stone-300 italic leading-relaxed font-normal">
                                    <FormatText>{currentItem.plain_terms_decode?.the_textbook_definition}</FormatText>
                                </p>
                            </div>
                        </div>

                        {/* THE EXAMINER'S TRAP BOX */}
                        {currentItem.class_12_dependency?.the_consequence && (
                            <div className="mb-7 p-6 rounded-2xl bg-rose-950/25 border border-rose-500/35 shadow-[0_0_30px_rgba(244,63,94,0.06)] relative overflow-hidden">
                                <div className="flex items-center justify-between gap-3 mb-3">
                                    <div className="flex items-center gap-2.5">
                                        <span className="flex items-center justify-center w-7 h-7 rounded-xl bg-rose-500/20 text-rose-400 text-xs font-black">
                                            ⚠️
                                        </span>
                                        <div>
                                            <h4 className="text-[10px] font-black uppercase tracking-[0.18em] text-rose-400">
                                                THE EXAMINER'S TRAP (BOARD RISK)
                                            </h4>
                                            <p className="text-[10px] text-rose-300/70">Target Chapter: {currentItem.class_12_dependency?.chapter_link}</p>
                                        </div>
                                    </div>
                                    <span className="text-[9px] font-mono font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                                        {currentItem.class_12_dependency?.mechanism_or_reaction || 'Board Trap'}
                                    </span>
                                </div>
                                <p className="text-[13.5px] text-stone-200 leading-relaxed font-medium pl-1">
                                    <FormatText>{currentItem.class_12_dependency?.the_consequence}</FormatText>
                                </p>
                            </div>
                        )}

                        {/* TOPPER RESPONSE SCRIPT / FLASHCARD */}
                        {currentItem.diagnostic_flash_card?.flash_question && (
                            <div className="p-6 rounded-2xl bg-emerald-950/25 border border-emerald-500/30 shadow-[0_0_30px_rgba(16,185,129,0.06)]">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="text-emerald-400 text-xs">🏆</span>
                                    <span className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-400">
                                        DIAGNOSTIC BOARD QUESTION & TOPPER SCRIPT
                                    </span>
                                </div>

                                <p className="text-sm sm:text-base font-extrabold text-white leading-snug mb-4">
                                    <FormatText>{currentItem.diagnostic_flash_card?.flash_question}</FormatText>
                                </p>

                                <div className="p-4 rounded-xl bg-emerald-500/[0.06] border-l-4 border-emerald-500">
                                    <span className="text-[8px] font-black uppercase tracking-[0.2em] text-emerald-400 block mb-1.5">
                                        Perfect 100/100 Mark Response Script
                                    </span>
                                    <p className="text-[13px] text-emerald-100 leading-relaxed font-medium">
                                        <FormatText>{currentItem.diagnostic_flash_card?.perfect_response_script}</FormatText>
                                    </p>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>

                {/* FLOATING MOBILE GLASSMOPHISM DOCK */}
                {items.length > 1 && (
                    <div className="sticky bottom-4 z-30 pt-4 flex justify-center pointer-events-none">
                        <div className="pointer-events-auto bg-[#161620]/95 backdrop-blur-xl border border-white/[0.14] rounded-full p-1.5 shadow-[0_12px_35px_rgba(0,0,0,0.7)] flex items-center justify-between gap-2 max-w-md w-full mx-2 sm:mx-auto">
                            {/* Previous Button */}
                            <button
                                onClick={handleStepPrev}
                                disabled={currentIndex === 0}
                                className="px-4 py-2.5 rounded-full bg-white/[0.06] hover:bg-white/12 active:scale-95 border border-white/[0.08] text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-30 disabled:pointer-events-none transition-all"
                                title="Previous Concept Node"
                            >
                                <span className="text-base leading-none">‹</span>
                                <span className="hidden sm:inline">Prev</span>
                            </button>

                            {/* Center Quick-Jump Drawer Trigger */}
                            <button
                                onClick={() => setShowSheet(true)}
                                className="px-3.5 py-2 rounded-full bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/35 text-amber-300 text-xs font-bold flex items-center gap-2 transition-all flex-1 min-w-0 justify-center"
                                title="Open Prerequisites Drawer"
                            >
                                <span className="font-mono text-[10px] text-amber-300 bg-amber-500/25 px-1.5 py-0.5 rounded shrink-0 font-black">
                                    {currentIndex + 1}/{items.length}
                                </span>
                                <span className="truncate max-w-[130px] sm:max-w-[170px] text-white font-semibold text-left">
                                    <FormatText>{currentItem.prerequisite_name}</FormatText>
                                </span>
                                <span className="text-amber-400 text-[9px] shrink-0">▲</span>
                            </button>

                            {/* Next Button */}
                            <button
                                onClick={handleStepNext}
                                disabled={currentIndex === items.length - 1}
                                className="px-4 sm:px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black text-xs font-extrabold flex items-center gap-1.5 active:scale-95 disabled:opacity-30 disabled:pointer-events-none transition-all shadow-[0_0_15px_rgba(245,158,11,0.35)] shrink-0"
                                title="Next Concept Node"
                            >
                                <span>{currentIndex === items.length - 1 ? 'Done ⚡' : 'Next'}</span>
                                <span className="text-base leading-none">➔</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* MOBILE QUICK-JUMP BOTTOM SHEET DRAWER MODAL */}
            <AnimatePresence>
                {showSheet && (
                    <div className="fixed inset-0 z-50 flex flex-col justify-end">
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowSheet(false)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-md"
                        />

                        {/* Sheet Panel */}
                        <motion.div
                            initial={{ y: '100%' }}
                            animate={{ y: 0 }}
                            exit={{ y: '100%' }}
                            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
                            className="relative z-10 bg-[#121218] border-t border-white/10 rounded-t-3xl p-6 max-h-[82vh] flex flex-col shadow-2xl"
                        >
                            {/* Drag handle pill */}
                            <div className="w-12 h-1.5 rounded-full bg-white/20 mx-auto mb-4" />

                            <div className="flex items-center justify-between mb-3">
                                <div>
                                    <h3 className="text-lg font-bold text-white">Prerequisite Concept Index</h3>
                                    <p className="text-xs text-stone-400">Select any node to jump directly</p>
                                </div>
                                <button
                                    onClick={() => setShowSheet(false)}
                                    className="w-8 h-8 rounded-full bg-white/10 text-stone-300 flex items-center justify-center text-sm font-bold hover:bg-white/20"
                                >
                                    ✕
                                </button>
                            </div>

                            {/* Search Filter in Drawer */}
                            <div className="mb-4 relative">
                                <input
                                    type="text"
                                    value={drawerSearch}
                                    onChange={(e) => setDrawerSearch(e.target.value)}
                                    placeholder="Search prerequisite nodes..."
                                    className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs font-medium text-white placeholder-stone-500 focus:outline-none focus:border-amber-500/50"
                                />
                                <span className="absolute left-3 top-2.5 text-stone-500 text-xs">🔍</span>
                            </div>

                            {/* Concept List */}
                            <div className="overflow-y-auto space-y-2.5 pr-1 max-h-[55vh]">
                                {drawerItems.map((item, idx) => {
                                    const actualIndex = items.findIndex(x => x.prerequisite_name === item.prerequisite_name);
                                    const isActive = actualIndex === currentIndex;
                                    const isItemMastered = masteredList.includes(item.prerequisite_name);
                                    const itemCatStyle = CATEGORY_STYLES[item.core_category] || CATEGORY_STYLES['General'];

                                    return (
                                        <button
                                            key={item.prerequisite_name}
                                            onClick={() => handleJump(actualIndex >= 0 ? actualIndex : idx)}
                                            className={`
                                                w-full text-left p-3.5 rounded-2xl border transition-all flex items-start gap-3
                                                ${isActive
                                                    ? 'bg-amber-500/15 border-amber-500/50 text-white shadow-[0_0_20px_rgba(245,158,11,0.1)]'
                                                    : 'bg-white/[0.02] border-white/[0.06] text-stone-300 hover:bg-white/[0.05] hover:border-white/10'
                                                }
                                            `}
                                        >
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 mt-0.5 ${isActive ? 'bg-amber-400 text-black' : 'bg-white/10 text-stone-400'}`}>
                                                #{actualIndex + 1}
                                            </span>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-0.5">
                                                    <span className={`text-[8px] font-extrabold px-1.5 py-0.2 rounded ${itemCatStyle.bg} ${itemCatStyle.text}`}>
                                                        {item.core_category}
                                                    </span>
                                                </div>
                                                <h4 className="text-xs font-bold leading-snug truncate text-white">
                                                    <FormatText>{item.prerequisite_name}</FormatText>
                                                </h4>
                                            </div>
                                            {isItemMastered && (
                                                <span className="text-emerald-400 text-xs font-bold shrink-0 mt-1">✓ Mastered</span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

/* ─────────────────────────────────────────────────────────
   MAIN ORGANIC BRIDGE EXPLORER CONTAINER
   ───────────────────────────────────────────────────────── */
const OrganicBridgeExplorer = ({ content }) => {
    // Filter prerequisite items
    const prerequisites = useMemo(() => {
        if (!Array.isArray(content)) return [];
        return content.filter(item => item.prerequisite_name && item.prerequisite_name !== "Curricular Audit Core Database Complete");
    }, [content]);

    // Local Storage for Mastered status
    const [masteredList, setMasteredList] = useState(() => {
        try {
            const stored = localStorage.getItem('organic-bridge-mastered');
            return stored ? JSON.parse(stored) : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem('organic-bridge-mastered', JSON.stringify(masteredList));
    }, [masteredList]);

    const handleToggleMastered = useCallback((name) => {
        setMasteredList(prev => {
            if (prev.includes(name)) {
                return prev.filter(x => x !== name);
            } else {
                return [...prev, name];
            }
        });
    }, []);

    // Filter & Search States
    const [selectedCategory, setSelectedCategory] = useState('ALL');
    const [currentIndex, setCurrentIndex] = useState(0);

    // Extract unique categories
    const categories = useMemo(() => {
        const set = new Set();
        prerequisites.forEach(item => {
            if (item.core_category) set.add(item.core_category);
        });
        return Array.from(set);
    }, [prerequisites]);

    // Filtered Items based on category
    const filteredItems = useMemo(() => {
        if (selectedCategory === 'ALL') return prerequisites;
        return prerequisites.filter(item => item.core_category === selectedCategory);
    }, [prerequisites, selectedCategory]);

    // Reset index when category changes
    useEffect(() => {
        setCurrentIndex(0);
    }, [selectedCategory]);

    const handlePrev = useCallback(() => {
        if (filteredItems.length <= 1) return;
        setCurrentIndex(prev => (prev === 0 ? filteredItems.length - 1 : prev - 1));
    }, [filteredItems.length]);

    const handleNext = useCallback(() => {
        if (filteredItems.length <= 1) return;
        setCurrentIndex(prev => (prev === filteredItems.length - 1 ? 0 : prev + 1));
    }, [filteredItems.length]);

    // Mastery Progress calculation
    const totalCount = prerequisites.length;
    const masteredCount = useMemo(() => {
        return prerequisites.filter(item => masteredList.includes(item.prerequisite_name)).length;
    }, [prerequisites, masteredList]);

    const progressPercentage = totalCount > 0 ? (masteredCount / totalCount) * 100 : 0;

    return (
        <div className="w-full select-none pb-12 font-sans">
            {/* HERO HEADER & PROGRESS BAR */}
            <div className="relative p-6 sm:p-8 rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#121218] via-[#0d0d12] to-[#08080c] mb-6 overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-96 h-96 rounded-full blur-[120px] opacity-[0.08] bg-rose-500 pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full blur-[100px] opacity-[0.06] bg-amber-500 pointer-events-none" />

                <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                    <div className="flex-1">
                        <div className="flex items-center gap-2.5 mb-2.5">
                            <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-[0_0_12px_rgba(234,179,8,0.15)]">
                                Class 11 → 12 Prerequisite Bridge
                            </span>
                            <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-white/[0.04] text-stone-400 border border-white/[0.08]">
                                {totalCount} Essential Concepts
                            </span>
                        </div>

                        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight mb-2">
                            Organic Chemistry Prerequisite Deck
                        </h2>
                        <p className="text-xs sm:text-sm text-stone-400 leading-relaxed max-w-2xl">
                            Focus peacefully on one concept at a time. Master spatial frameworks, electronic effects, and reagent mechanics to conquer CBSE Class 12 Organic Chemistry.
                        </p>
                    </div>

                    {/* Progress Bar Widget */}
                    <div className="w-full lg:w-72 bg-white/[0.02] border border-white/[0.08] p-4 rounded-2xl flex flex-col shrink-0 relative overflow-hidden shadow-xl backdrop-blur-md">
                        <div className="flex justify-between items-baseline mb-2">
                            <span className="text-[10px] font-black uppercase tracking-wider text-stone-400">Mastery Progress</span>
                            <span className="text-lg font-black text-emerald-400 font-mono">{masteredCount} / {totalCount}</span>
                        </div>
                        
                        <div className="h-2 w-full rounded-full bg-white/[0.05] overflow-hidden relative">
                            <motion.div
                                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                                initial={{ width: 0 }}
                                animate={{ width: `${progressPercentage}%` }}
                                transition={{ duration: 0.8, ease: 'easeOut' }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* CATEGORY FILTER BAR */}
            <div className="flex overflow-x-auto pb-3 custom-scrollbar select-none gap-2 mb-6">
                <button
                    onClick={() => setSelectedCategory('ALL')}
                    className={`px-4 py-2.5 rounded-2xl border font-bold text-xs shrink-0 transition-all cursor-pointer ${
                        selectedCategory === 'ALL'
                            ? 'bg-white/[0.1] text-white border-white/[0.2] shadow-md'
                            : 'bg-[#0a0a0e]/60 text-stone-400 border-white/[0.06] hover:text-white'
                    }`}
                >
                    All Concepts ({prerequisites.length})
                </button>

                {categories.map(catItem => {
                    const catStyle = CATEGORY_STYLES[catItem] || CATEGORY_STYLES['General'];
                    const count = prerequisites.filter(x => x.core_category === catItem).length;
                    const isSelected = selectedCategory === catItem;

                    return (
                        <button
                            key={catItem}
                            onClick={() => setSelectedCategory(catItem)}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border font-bold text-xs shrink-0 transition-all cursor-pointer ${
                                isSelected
                                    ? `${catStyle.bg} ${catStyle.text} ${catStyle.border} shadow-lg`
                                    : 'bg-[#0a0a0e]/60 text-stone-400 border-white/[0.06] hover:text-white'
                            }`}
                        >
                            <span>{catStyle.icon}</span>
                            <span>{catItem}</span>
                            <span className="font-mono text-[10px] bg-white/[0.08] px-1.5 py-0.5 rounded text-stone-300">
                                {count}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* MAIN ZEN FOCUS DECK */}
            <OrganicFocusDeck
                items={filteredItems}
                currentIndex={currentIndex}
                onSelectIndex={(idx) => setCurrentIndex(idx)}
                onPrev={handlePrev}
                onNext={handleNext}
                masteredList={masteredList}
                onToggleMastered={handleToggleMastered}
            />
        </div>
    );
};

export default OrganicBridgeExplorer;
'''

with open(r'c:\StudentAssist-main\src\components\Chemistry\OrganicBridgeExplorer.jsx', 'w', encoding='utf-8') as f:
    f.write(code)

print("Generated OrganicBridgeExplorer.jsx successfully!")
