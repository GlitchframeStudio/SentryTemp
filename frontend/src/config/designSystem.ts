/**
 * SentryTemp Enterprise Design System
 * Central source of truth for all styling decisions
 * Change values here to update the entire application
 */

// ============================================================================
// COLOR PALETTE
// ============================================================================
export const colors = {
  // Primary Brand Colors
  primary: {
    DEFAULT: '#10b981',    // Cyber green
    bright: '#00ff88',     // Bright green
    dark: '#059669',       // Dark green
  },

  // Status Colors
  status: {
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
    info: '#3b82f6',
  },

  // Severity Colors (for threats/alerts)
  severity: {
    critical: '#ef4444',   // Red
    high: '#f59e0b',       // Orange
    medium: '#eab308',     // Yellow
    low: '#10b981',        // Green
  },

  // Background Colors
  background: {
    base: 'var(--background)',
    card: 'rgb(var(--card))',
    muted: 'var(--muted)',
  }
};

// ============================================================================
// CARD STYLING
// ============================================================================
export const cardStyles = {
  // Base card styling - maintains shadcn card borders
  base: 'bg-card/50 border-border/30',

  // Card variants
  primary: 'bg-card/50 border-border/30 hover:border-primary/20 transition-colors',
  secondary: 'bg-card/40 border-border/20',
  ghost: 'bg-card/30 border-border/10',

  // Interactive cards - enhanced for better visual clarity
  interactive: 'bg-card/50 border border-border/40 hover:bg-card/60 hover:border-border/50 transition-all duration-200 rounded-lg shadow-sm',
  clickable: 'bg-card/50 border border-border/40 hover:border-primary/40 hover:bg-card/60 transition-all duration-200 cursor-pointer rounded-lg shadow-sm',

  // Asset/Item cards (centered content style)
  item: 'p-4 rounded-lg bg-card/30 border border-border/30 hover:bg-card/40 hover:border-border/40 transition-all duration-200',

  // Header styling for cards
  header: 'pb-3',
  headerTitle: 'flex items-center space-x-2 text-sm font-medium text-foreground',

  // Content padding
  content: 'space-y-4',
};

// ============================================================================
// ICON CONTAINER STYLING
// ============================================================================
export const iconContainerStyles = {
  // Standard icon container (used in Asset Manager, etc.)
  standard: 'p-3 rounded-lg bg-primary/10 border',

  // Small icon container
  small: 'p-2 rounded-lg bg-primary/10 border',

  // Large icon container
  large: 'p-4 rounded-lg bg-primary/10 border',

  // Variants
  primary: 'p-3 rounded-lg bg-primary/10 border border-primary/30',
  danger: 'p-3 rounded-lg bg-danger-red/10 border border-danger-red/30',
  warning: 'p-3 rounded-lg bg-warning-orange/10 border border-warning-orange/30',
};

// ============================================================================
// BADGE STYLING
// ============================================================================
export const badgeStyles = {
  // Classification badges
  classification: {
    'top-secret': 'bg-danger-red/20 text-danger-red border-danger-red/30',
    'secret': 'bg-warning-orange/20 text-warning-orange border-warning-orange/30',
    'confidential': 'bg-chart-2/20 text-chart-2 border-chart-2/30',
    'public': 'bg-primary/20 text-primary border-primary/30',
  },

  // Severity badges
  severity: {
    critical: 'bg-danger-red/20 text-danger-red border-danger-red/30',
    high: 'bg-warning-orange/20 text-warning-orange border-warning-orange/30',
    medium: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30',
    low: 'bg-primary/20 text-primary border-primary/30',
  },

  // Status badges
  status: {
    active: 'bg-primary/20 text-primary border-primary/30',
    inactive: 'bg-muted/20 text-muted-foreground border-muted/30',
    blocked: 'bg-danger-red/20 text-danger-red border-danger-red/30',
    investigating: 'bg-warning-orange/20 text-warning-orange border-warning-orange/30',
  }
};

// ============================================================================
// SPACING SYSTEM
// ============================================================================
export const spacing = {
  // Page padding
  page: 'p-4 md:p-6 space-y-4',

  // Section spacing
  section: 'space-y-4',
  sectionLarge: 'space-y-6',

  // Card spacing
  cardGap: 'gap-3 md:gap-4',

  // Grid layouts
  grid: {
    cols1: 'grid grid-cols-1',
    cols2: 'grid grid-cols-1 sm:grid-cols-2',
    cols3: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    cols4: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  }
};

// ============================================================================
// TAB STYLING
// ============================================================================
export const tabStyles = {
  trigger: 'px-3 py-2 text-xs sm:text-sm',
  list: 'grid w-full mb-4',
  list2: 'grid w-full grid-cols-2 mb-4',
  list3: 'grid w-full grid-cols-2 sm:grid-cols-3 mb-4',
  list4: 'grid w-full grid-cols-2 sm:grid-cols-4 mb-4',
};

// ============================================================================
// INPUT & FORM STYLING
// ============================================================================
export const formStyles = {
  input: 'h-10',
  textarea: 'min-h-[80px] resize-none',
  label: 'text-sm font-medium',
  select: 'h-10',
};

// ============================================================================
// STAT CARD STYLING (Dashboard metrics, etc.)
// ============================================================================
export const statCardStyles = {
  container: 'bg-card/50 border-border/30 transition-colors',
  header: 'flex flex-row items-center justify-between space-y-0 pb-2',
  title: 'text-xs sm:text-sm font-medium text-muted-foreground',
  icon: 'text-primary flex-shrink-0',
  value: 'text-xl sm:text-2xl font-bold text-foreground',
  change: 'flex items-center space-x-1 text-xs text-primary',
};

// ============================================================================
// ANIMATION CLASSES
// ============================================================================
export const animations = {
  fadeIn: 'animate-in fade-in duration-300',
  slideIn: 'animate-in slide-in-from-bottom duration-300',
  spin: 'animate-spin',
  pulse: 'animate-pulse',
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get classification badge styling
 */
export const getClassificationStyle = (classification: string | undefined): string => {
  const normalizedClass = (classification ?? '').toLowerCase();
  return badgeStyles.classification[normalizedClass as keyof typeof badgeStyles.classification]
    || badgeStyles.classification.public;
};

/**
 * Get severity badge styling
 */
export const getSeverityStyle = (severity: string | undefined): string => {
  const normalizedSeverity = (severity ?? '').toLowerCase();
  return badgeStyles.severity[normalizedSeverity as keyof typeof badgeStyles.severity]
    || badgeStyles.severity.low;
};

/**
 * Get status badge styling
 */
export const getStatusStyle = (status: string | undefined): string => {
  const normalizedStatus = (status ?? '').toLowerCase();
  return badgeStyles.status[normalizedStatus as keyof typeof badgeStyles.status]
    || badgeStyles.status.inactive;
};

/**
 * Combine multiple class strings (utility for conditional classes)
 */
export const cn = (...classes: (string | undefined | null | false)[]): string => {
  return classes.filter(Boolean).join(' ');
};

// ============================================================================
// PRESET COMPONENT STYLES
// ============================================================================
export const presets = {
  // Page header preset
  pageHeader: {
    container: 'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3',
    titleSection: 'flex items-center space-x-3',
    icon: 'h-7 w-7 sm:h-8 sm:w-8 text-primary flex-shrink-0',
    title: 'text-xl sm:text-2xl font-bold text-foreground',
    subtitle: 'text-xs sm:text-sm text-muted-foreground',
  },

  // Search bar preset
  searchBar: {
    container: 'relative flex-1',
    icon: 'h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground',
    input: 'pl-10 text-foreground',
  },

  // Empty state preset
  emptyState: {
    container: 'text-center py-8',
    icon: 'h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50',
    title: 'text-lg font-semibold text-foreground mb-2',
    description: 'text-muted-foreground text-sm',
  },

  // Loading state preset
  loadingState: {
    container: 'text-center py-8',
    icon: 'h-8 w-8 text-primary mx-auto mb-3 animate-spin',
    text: 'text-muted-foreground',
  },
};

// ============================================================================
// EXPORT DEFAULT
// ============================================================================
export default {
  colors,
  cardStyles,
  iconContainerStyles,
  badgeStyles,
  spacing,
  tabStyles,
  formStyles,
  statCardStyles,
  animations,
  presets,
  // Utility functions
  getClassificationStyle,
  getSeverityStyle,
  getStatusStyle,
  cn,
};


