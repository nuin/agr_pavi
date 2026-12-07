'use client';

import Link from 'next/link';
import React, { useState } from 'react';
import styles from './Header.module.css';
import { showExperimental } from '../../../utils/featureFlags';
import { useTheme } from '@/hooks/useTheme';
import { AuthChip } from './AuthChip';

export const Header: React.FC = () => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { mode, cycle } = useTheme();

    const toggleMobileMenu = () => {
        setMobileMenuOpen(!mobileMenuOpen);
    };

    // Cycle label + icon for the theme button. Three states: auto (follow
    // OS), light (forced), dark (forced). Icon changes so the user has a
    // read on current mode without needing to open a menu.
    const themeIcon = mode === 'dark' ? 'pi pi-moon' : mode === 'light' ? 'pi pi-sun' : 'pi pi-desktop';
    const themeLabel = mode === 'dark' ? 'Dark' : mode === 'light' ? 'Light' : 'Auto';

    return (
        <header className="agr-header" role="banner">
            <div className="agr-header-content">
                <Link href="/" className={styles.logo}>
                    {/* Alliance of Genome Resources Logo */}
                    <svg
                        width="40"
                        height="40"
                        viewBox="0 0 100 100"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                    >
                        {/* Stylized double helix / DNA strand forming an "A" shape */}
                        <circle cx="50" cy="50" r="46" stroke="currentColor" strokeWidth="4" fill="none" opacity="0.3"/>
                        <path
                            d="M30 75 L50 25 L70 75 M38 58 L62 58"
                            stroke="currentColor"
                            strokeWidth="6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            fill="none"
                        />
                        {/* Small circles representing model organisms */}
                        <circle cx="25" cy="50" r="4" fill="currentColor" opacity="0.7"/>
                        <circle cx="75" cy="50" r="4" fill="currentColor" opacity="0.7"/>
                        <circle cx="50" cy="15" r="4" fill="currentColor" opacity="0.7"/>
                        <circle cx="50" cy="85" r="4" fill="currentColor" opacity="0.7"/>
                    </svg>
                    <div className={styles.logoText}>
                        <span className={styles.logoTitle}>PAVI</span>
                        <span className={styles.logoSubtitle}>Protein Annotations & Variants</span>
                    </div>
                </Link>

                {/* Mobile hamburger button */}
                <button
                    className={styles.mobileMenuButton}
                    onClick={toggleMobileMenu}
                    aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                    aria-expanded={mobileMenuOpen}
                >
                    <span className={`${styles.hamburgerLine} ${mobileMenuOpen ? styles.open : ''}`}></span>
                    <span className={`${styles.hamburgerLine} ${mobileMenuOpen ? styles.open : ''}`}></span>
                    <span className={`${styles.hamburgerLine} ${mobileMenuOpen ? styles.open : ''}`}></span>
                </button>

                {/* Navigation */}
                <nav
                    id="main-navigation"
                    aria-label="Main navigation"
                    className={`agr-header-nav ${styles.nav} ${mobileMenuOpen ? styles.navOpen : ''}`}
                >
                    <Link href="/submit" onClick={() => setMobileMenuOpen(false)}>
                        Submit Job
                    </Link>
                    {showExperimental && (
                        <Link href="/submit-ortholog" onClick={() => setMobileMenuOpen(false)}>
                            Ortholog Alignment
                        </Link>
                    )}
                    {showExperimental && (
                        <Link href="/submit-bulk" onClick={() => setMobileMenuOpen(false)}>
                            Bulk Upload
                        </Link>
                    )}
                    <Link href="/jobs" onClick={() => setMobileMenuOpen(false)}>
                        My Jobs
                    </Link>
                    <a
                        href="https://www.alliancegenome.org"
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setMobileMenuOpen(false)}
                    >
                        Alliance Home
                    </a>
                    <Link href="/help" onClick={() => setMobileMenuOpen(false)}>
                        Help
                    </Link>
                    <AuthChip />
                    <button
                        type="button"
                        onClick={cycle}
                        aria-label={`Theme: ${themeLabel}. Click to change.`}
                        title={`Theme: ${themeLabel} (click to cycle Auto / Light / Dark)`}
                        className={styles.themeToggle}
                    >
                        <i className={themeIcon} aria-hidden="true" />
                        <span className={styles.themeToggleLabel}>{themeLabel}</span>
                    </button>
                </nav>
            </div>
        </header>
    );
};
