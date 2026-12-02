/* ==========================================================================
   SRIVYN Enterprise ATS — Configurable Color Token Registry & Presets
   Edit defaultColors below OR configure live in Settings > Organization Branding.
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'srivyn-ats-theme-v2';

  const DEFAULT_COLORS = {
    // Brand
    '--color-primary': '#2563EB',
    '--color-secondary': '#475569',
    '--color-accent': '#0F766E',

    // Surfaces & Shell
    '--color-background': '#F8FAFC',
    '--color-surface': '#FFFFFF',
    '--sidebar-bg': '#172C51',

    // Typography & Borders
    '--color-text-primary': '#1E293B',
    '--color-text-secondary': '#475569',
    '--color-text-muted': '#57667A',
    '--color-border': '#E2E8F0',

    // Semantic Status
    '--color-success': '#15803D',
    '--color-warning': '#B45309',
    '--color-danger': '#B91C1C',
    '--color-info': '#1D4ED8',
    '--color-neutral': '#475569',

    // Data Visualization Palette
    '--chart-1': '#2563EB',
    '--chart-2': '#0F766E',
    '--chart-3': '#B45309',
    '--chart-4': '#4338CA',
    '--chart-5': '#7C3AED',
    '--chart-6': '#64748B',
    '--chart-7': '#B91C1C'
  };

  const PRESETS = {
    'enterprise-blue': {
      label: 'Enterprise Cobalt Blue (Default)',
      colors: { ...DEFAULT_COLORS }
    },
    botanical: {
      label: 'Botanical Green',
      colors: {
        ...DEFAULT_COLORS,
        '--color-primary': '#1F513B',
        '--color-secondary': '#475569',
        '--color-accent': '#1E6B68',
        '--color-background': '#F5F7F5',
        '--color-surface': '#FFFFFF',
        '--sidebar-bg': '#13221B',
        '--color-text-primary': '#16231C',
        '--color-text-secondary': '#485950',
        '--color-text-muted': '#5B6D63',
        '--color-border': '#D5DFD8',
        '--color-success': '#166534',
        '--color-warning': '#9A4D09',
        '--color-danger': '#B91C1C',
        '--color-info': '#1D4ED8',
        '--chart-1': '#1F513B',
        '--chart-2': '#0E7490',
        '--chart-4': '#1D4ED8'
      }
    },
    'executive-indigo': {
      label: 'Executive Indigo',
      colors: {
        ...DEFAULT_COLORS,
        '--color-primary': '#4338CA',
        '--color-secondary': '#475569',
        '--color-accent': '#0E7490',
        '--color-background': '#F8FAFC',
        '--color-surface': '#FFFFFF',
        '--sidebar-bg': '#1E1B4B',
        '--color-text-primary': '#1E1B4B',
        '--color-text-secondary': '#475569',
        '--color-text-muted': '#57667A',
        '--color-border': '#E2E8F0',
        '--chart-1': '#4338CA'
      }
    },
    'oceanic-teal': {
      label: 'Oceanic Teal',
      colors: {
        ...DEFAULT_COLORS,
        '--color-primary': '#0F766E',
        '--color-secondary': '#475569',
        '--color-accent': '#0369A1',
        '--color-background': '#F4F8F8',
        '--color-surface': '#FFFFFF',
        '--sidebar-bg': '#112A2B',
        '--color-text-primary': '#132A2A',
        '--color-text-secondary': '#445B5B',
        '--color-text-muted': '#5B7070',
        '--color-border': '#D1E0E0',
        '--chart-1': '#0F766E'
      }
    }
  };

  const CONFIG_FIELDS = [
    { key: '--color-primary', label: 'Primary Brand', group: 'Brand & Navigation' },
    { key: '--color-secondary', label: 'Secondary Brand', group: 'Brand & Navigation' },
    { key: '--color-accent', label: 'Accent Color', group: 'Brand & Navigation' },
    { key: '--sidebar-bg', label: 'Sidebar Background', group: 'Brand & Navigation' },
    { key: '--color-background', label: 'Page Background', group: 'Surfaces & Borders' },
    { key: '--color-surface', label: 'Card / Header Surface', group: 'Surfaces & Borders' },
    { key: '--color-text-primary', label: 'Primary Text', group: 'Surfaces & Borders' },
    { key: '--color-border', label: 'Border & Divider', group: 'Surfaces & Borders' },
    { key: '--color-success', label: 'Success Status', group: 'Semantic Status' },
    { key: '--color-warning', label: 'Warning / Pending', group: 'Semantic Status' },
    { key: '--color-danger', label: 'Danger / Error', group: 'Semantic Status' },
    { key: '--color-info', label: 'Info Status', group: 'Semantic Status' }
  ];

  function normalizeHex(hex) {
    if (typeof hex !== 'string') return null;
    let clean = hex.trim();
    if (!clean.startsWith('#')) clean = '#' + clean;
    if (/^#[0-9a-fA-F]{3}$/.test(clean)) {
      clean = '#' + clean.slice(1).split('').map(c => c + c).join('');
    }
    return /^#[0-9a-fA-F]{6}$/.test(clean) ? clean.toUpperCase() : null;
  }

  function hexToRgb(hex) {
    const h = (normalizeHex(hex) || '#000000').slice(1);
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }

  function rgbToHex(r, g, b) {
    const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
    return '#' + [clamp(r), clamp(g), clamp(b)].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  function mixHex(hexA, hexB, weightA) {
    const [r1, g1, b1] = hexToRgb(hexA);
    const [r2, g2, b2] = hexToRgb(hexB);
    const w = Math.max(0, Math.min(1, weightA));
    return rgbToHex(r1 * w + r2 * (1 - w), g1 * w + g2 * (1 - w), b1 * w + b2 * (1 - w));
  }

  function rgbaStr(hex, alpha) {
    const [r, g, b] = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function relLum(hex) {
    const [r, g, b] = hexToRgb(hex).map(v => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrastRatio(hex1, hex2) {
    const l1 = relLum(hex1);
    const l2 = relLum(hex2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  function isDark(hex) {
    return relLum(hex) < 0.35;
  }

  function pickInverse(bgHex) {
    return contrastRatio('#FFFFFF', bgHex) >= contrastRatio('#16231C', bgHex) ? '#FFFFFF' : '#16231C';
  }

  function isDefaultPalette(colors) {
    return Object.keys(DEFAULT_COLORS).every(k => normalizeHex(colors[k]) === DEFAULT_COLORS[k]);
  }

  function computeDerivedTokens(base) {
    const c = { ...DEFAULT_COLORS };
    Object.keys(DEFAULT_COLORS).forEach(k => {
      const valid = normalizeHex(base[k]);
      if (valid) c[k] = valid;
    });

    const primary = c['--color-primary'];
    const secondary = c['--color-secondary'];
    const accent = c['--color-accent'];
    const bg = c['--color-background'];
    const surface = c['--color-surface'];
    const sidebarBg = c['--sidebar-bg'];
    const textPrimary = c['--color-text-primary'];
    const border = c['--color-border'];
    const success = c['--color-success'];
    const warning = c['--color-warning'];
    const danger = c['--color-danger'];
    const info = c['--color-info'];
    const neutral = c['--color-neutral'];

    const primaryHover = mixHex(primary, '#000000', 0.78);
    const surfaceDark = isDark(surface);
    const sidebarDark = isDark(sidebarBg);

    const activeBar = sidebarDark ? mixHex(primary, '#FFFFFF', 0.42) : primary;
    const sidebarText = sidebarDark ? mixHex('#FFFFFF', sidebarBg, 0.78) : textPrimary;
    const sidebarMuted = sidebarDark ? mixHex('#FFFFFF', sidebarBg, 0.62) : c['--color-text-secondary'];
    const sidebarActiveText = sidebarDark ? '#FFFFFF' : textPrimary;
    const sidebarBorder = sidebarDark ? 'rgba(255, 255, 255, 0.10)' : rgbaStr(textPrimary, 0.12);
    const sidebarHover = sidebarDark ? 'rgba(255, 255, 255, 0.08)' : rgbaStr(primary, 0.08);
    const sidebarBadgeBg = sidebarDark ? 'rgba(255, 255, 255, 0.10)' : rgbaStr(textPrimary, 0.08);

    const bannerText = pickInverse(primaryHover);
    const bannerSubtext = bannerText === '#FFFFFF' ? mixHex('#FFFFFF', primaryHover, 0.82) : mixHex('#16231C', primaryHover, 0.78);

    return {
      ...c,
      '--color-primary-hover': primaryHover,
      '--color-primary-light': mixHex(primary, surface, 0.10),
      '--color-primary-border': mixHex(primary, surface, 0.34),
      '--color-secondary-hover': mixHex(secondary, '#000000', 0.78),
      '--color-accent-hover': mixHex(accent, '#000000', 0.80),
      '--color-accent-light': mixHex(accent, surface, 0.10),
      '--color-accent-border': mixHex(accent, surface, 0.34),

      '--color-surface-subtle': mixHex(bg, surface, 0.45),
      '--color-surface-alt': mixHex(bg, surface, 0.28),
      '--color-surface-hover': mixHex(primary, surface, 0.06),
      '--color-surface-disabled': mixHex(bg, surface, 0.65),
      '--color-text-inverse': pickInverse(primary),

      '--color-border-strong': mixHex(textPrimary, surface, 0.48),
      '--color-border-subtle': mixHex(border, surface, 0.50),

      '--color-success-hover': mixHex(success, '#000000', 0.80),
      '--color-success-bg': mixHex(success, surface, 0.08),
      '--color-success-border': mixHex(success, surface, 0.32),

      '--color-warning-hover': mixHex(warning, '#000000', 0.80),
      '--color-warning-bg': mixHex(warning, surface, 0.08),
      '--color-warning-border': mixHex(warning, surface, 0.32),

      '--color-danger-hover': mixHex(danger, '#000000', 0.82),
      '--color-danger-bg': mixHex(danger, surface, 0.07),
      '--color-danger-border': mixHex(danger, surface, 0.32),

      '--color-info-hover': mixHex(info, '#000000', 0.82),
      '--color-info-bg': mixHex(info, surface, 0.07),
      '--color-info-border': mixHex(info, surface, 0.30),

      '--color-neutral-bg': mixHex(neutral, surface, 0.08),
      '--color-neutral-border': mixHex(neutral, surface, 0.25),

      '--sidebar-surface': sidebarDark ? mixHex(sidebarBg, '#FFFFFF', 0.92) : mixHex(sidebarBg, '#000000', 0.94),
      '--sidebar-hover': sidebarHover,
      '--sidebar-active-bg': rgbaStr(activeBar, 0.16),
      '--sidebar-active-bar': activeBar,
      '--sidebar-text': sidebarText,
      '--sidebar-text-muted': sidebarMuted,
      '--sidebar-text-active': sidebarActiveText,
      '--sidebar-border': sidebarBorder,
      '--sidebar-badge-bg': sidebarBadgeBg,
      '--sidebar-badge-active-bg': rgbaStr(activeBar, 0.22),
      '--sidebar-badge-active-border': rgbaStr(activeBar, 0.35),

      '--banner-bg': primaryHover,
      '--banner-border': primaryHover,
      '--banner-text': bannerText,
      '--banner-subtext': bannerSubtext,
      '--banner-btn-bg': bannerText === '#FFFFFF' ? 'rgba(255, 255, 255, 0.14)' : 'rgba(22, 35, 28, 0.08)',
      '--banner-btn-hover': bannerText === '#FFFFFF' ? 'rgba(255, 255, 255, 0.24)' : 'rgba(22, 35, 28, 0.16)',
      '--banner-btn-border': bannerText === '#FFFFFF' ? 'rgba(255, 255, 255, 0.30)' : 'rgba(22, 35, 28, 0.24)',

      '--backdrop-overlay': rgbaStr(sidebarBg, 0.62),
      '--shadow-xs': `0 1px 2px ${rgbaStr(textPrimary, surfaceDark ? 0.25 : 0.04)}`,
      '--shadow-sm': `0 2px 6px ${rgbaStr(textPrimary, surfaceDark ? 0.30 : 0.06)}`,
      '--shadow-md': `0 6px 18px -4px ${rgbaStr(textPrimary, surfaceDark ? 0.38 : 0.09)}`,
      '--shadow-lg': `0 18px 40px -10px ${rgbaStr(textPrimary, surfaceDark ? 0.50 : 0.18)}`
    };
  }

  let currentColors = { ...DEFAULT_COLORS };

  function loadSavedColors() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          const merged = { ...DEFAULT_COLORS };
          Object.keys(DEFAULT_COLORS).forEach(k => {
            const v = normalizeHex(parsed[k]);
            if (v) merged[k] = v;
          });
          currentColors = merged;
          return currentColors;
        }
      }
    } catch (e) { }
    currentColors = { ...DEFAULT_COLORS };
    return currentColors;
  }

  function applyColors(colors, persistChanges = true) {
    const rootStyle = document.documentElement.style;
    const merged = { ...DEFAULT_COLORS, ...(colors || {}) };

    // Keep primary chart series synchronized unless explicitly diverged
    if (colors && colors['--color-primary'] && !colors['--chart-1']) {
      merged['--chart-1'] = normalizeHex(colors['--color-primary']) || merged['--chart-1'];
    }

    currentColors = merged;

    if (isDefaultPalette(merged)) {
      // Remove inline overrides so theme.css :root exact defaults take over cleanly
      const sampleDerived = computeDerivedTokens(DEFAULT_COLORS);
      Object.keys(sampleDerived).forEach(k => rootStyle.removeProperty(k));
    } else {
      const derived = computeDerivedTokens(merged);
      Object.entries(derived).forEach(([k, v]) => rootStyle.setProperty(k, v));
    }

    if (persistChanges) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      } catch (e) { }
    }
    return currentColors;
  }

  function resetColors() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) { }
    return applyColors(DEFAULT_COLORS, false);
  }

  function exportCssRoot(colors) {
    const src = colors || currentColors;
    const tokens = isDefaultPalette(src) ? src : computeDerivedTokens(src);
    const lines = Object.entries(tokens).map(([k, v]) => `  ${k}: ${v};`);
    return `:root {\n${lines.join('\n')}\n}`;
  }

  global.SRIVYN_THEME_CONFIG = {
    STORAGE_KEY,
    DEFAULT_COLORS,
    PRESETS,
    CONFIG_FIELDS,
    normalizeHex,
    contrastRatio,
    computeDerivedTokens,
    loadSavedColors,
    applyColors,
    resetColors,
    exportCssRoot,
    getCurrentColors: () => ({ ...currentColors })
  };

  // Apply immediately before first paint to prevent FOUC
  applyColors(loadSavedColors(), false);
})(window);
