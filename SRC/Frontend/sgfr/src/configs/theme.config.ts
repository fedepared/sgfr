import type { ThemeConfig } from 'antd';

/**
 * Paleta semántica centralizada SGFR (Warm Logistics SaaS — Cero Azul)
 */
export const SGFR_COLORS = {
  primary: '#ea580c',
  primaryHover: '#f97316',
  primaryActive: '#c2410c',
  primarySoftBg: '#fff7ed',
  primarySoftBorder: '#fed7aa',
  amber: '#d97706',
  amberSoftBg: '#fffbeb',
  amberSoftBorder: '#fde68a',
  success: '#16a34a',
  successSoftBg: '#f0fdf4',
  successSoftBorder: '#bbf7d0',
  error: '#dc2626',
  errorSoftBg: '#fef2f2',
  errorSoftBorder: '#fecaca',
  darkSider: '#1c1917',
  darkElevated: '#292524',
  canvasBg: '#f6f5f2',
  surfaceSubtle: '#faf9f7',
  border: '#e7e5e4',
  borderSubtle: '#f0eeeb',
  textPrimary: '#1c1917',
  textSecondary: '#57534e',
  textMuted: '#78716c',
  bronze: '#9a3412',
  stoneBadgeBg: '#f5f4f1',
  stoneBadgeBorder: '#d6d3cd',
} as const;

export const themeConfig: ThemeConfig = {
  token: {
    colorPrimary: SGFR_COLORS.primary,
    colorInfo: SGFR_COLORS.amber,
    colorSuccess: SGFR_COLORS.success,
    colorWarning: SGFR_COLORS.amber,
    colorError: SGFR_COLORS.error,
    colorLink: SGFR_COLORS.primary,
    colorLinkHover: SGFR_COLORS.primaryHover,
    colorLinkActive: SGFR_COLORS.primaryActive,
    colorTextBase: SGFR_COLORS.textPrimary,
    colorBgLayout: SGFR_COLORS.canvasBg,
    colorBgContainer: '#ffffff',
    colorBorder: SGFR_COLORS.border,
    colorBorderSecondary: SGFR_COLORS.borderSubtle,
    borderRadius: 10,
    borderRadiusLG: 14,
    borderRadiusSM: 8,
    fontFamily: `'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`,
  },
  components: {
    Layout: {
      headerBg: 'rgba(255, 255, 255, 0.92)',
      headerHeight: 64,
      siderBg: SGFR_COLORS.darkSider,
      bodyBg: SGFR_COLORS.canvasBg,
      footerBg: SGFR_COLORS.canvasBg,
    },
    Menu: {
      darkItemBg: SGFR_COLORS.darkSider,
      darkSubMenuItemBg: '#141210',
      darkItemColor: '#d6d3d1',
      darkItemHoverBg: 'rgba(255, 255, 255, 0.06)',
      darkItemHoverColor: '#ffffff',
      darkItemSelectedBg: SGFR_COLORS.primary,
      darkItemSelectedColor: '#ffffff',
      itemBorderRadius: 10,
      itemMarginInline: 10,
      itemHeight: 42,
    },
    Card: {
      headerHeight: 52,
      borderRadiusLG: 14,
    },
    Table: {
      headerBg: SGFR_COLORS.surfaceSubtle,
      headerColor: SGFR_COLORS.textSecondary,
      rowHoverBg: '#fffaf5',
      borderColor: SGFR_COLORS.borderSubtle,
      headerBorderRadius: 10,
    },
    Button: {
      fontWeight: 600,
      controlHeight: 38,
      controlHeightLG: 44,
      primaryShadow: '0 2px 8px rgba(234, 88, 12, 0.24)',
    },
    Input: {
      controlHeight: 38,
      controlHeightLG: 44,
      activeShadow: '0 0 0 3px rgba(234, 88, 12, 0.12)',
    },
    Select: {
      controlHeight: 38,
      controlHeightLG: 44,
    },
    Modal: {
      borderRadiusLG: 16,
    },
    Tag: {
      borderRadiusSM: 6,
    },
  },
};
