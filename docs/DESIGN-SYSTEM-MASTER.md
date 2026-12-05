# SentryTemp - Master Design System

**Version:** 1.0.0  
**Last Updated:** October 27, 2025  
**Organization:** SentryTemp Studio, Bern, Switzerland
**Application:** SentryTemp - Cybersecurity Monitoring Platform

---

## Table of Contents

1. [Brand Identity](#1-brand-identity)
2. [Color System](#2-color-system)
3. [Typography](#3-typography)
4. [Layout & Spacing](#4-layout--spacing)
5. [Component Library](#5-component-library)
6. [Icon System](#6-icon-system)
7. [Interactive States](#7-interactive-states)
8. [Responsive Design](#8-responsive-design)
9. [Code Standards](#9-code-standards)
10. [Quality Assurance](#10-quality-assurance)

---

## 1. Brand Identity

### 1.1 Company Information

- **Company Name:** SentryTemp Studio
- **Product Name:** SentryTemp
- **Location:** Bern, Switzerland
- **Industry:** Cybersecurity Software
- **Target Market:** Enterprise Security Monitoring

### 1.2 Logo Specifications

#### Primary Logo
- **File:** `Txt Logo SentryTemp 4x4.png`
- **Type:** 3D Green "S" Logo
- **Usage Context:** Header, Favicon, Branding
- **Color Profile:** Static Cyber-Green (#10b981, #00ff88)
- **Format:** PNG (transparency supported)

#### Logo Usage Guidelines
```tsx
// Component Implementation
import { SentryTempLogo } from '../components/layout/SentryTempLogo';

// Standard Usage
<SentryTempLogo className="h-8" />

// Sidebar/Compact Usage
<SentryTempLogo className="h-6" />

// Header Usage
<SentryTempLogo className="h-10" />
```

**Rules:**
- âœ… Maintain aspect ratio at all times
- âœ… Use actual logo assets (never recreate)
- âœ… Ensure minimum clearance space around logo
- âŒ Do not distort, rotate, or recolor
- âŒ Do not apply filters or effects
- âŒ Do not place on busy backgrounds

### 1.3 Favicon

- **File:** Generated from primary logo
- **Sizes:** 16x16, 32x32, 180x180, 192x192, 512x512
- **Format:** ICO, PNG
- **Location:** `/public/favicon.ico`, `/public/logo192.png`, `/public/logo512.png`

---

## 2. Color System

### 2.1 Brand Colors

#### Primary Palette (Cyber-Green Theme)

| Color Name | Hex Code | CSS Variable | Usage |
|------------|----------|--------------|-------|
| **Cyber Green (Primary)** | `#00ff88` | `--primary` | Primary actions, highlights, interactive elements |
| **Cyber Green (Standard)** | `#10b981` | `--cyber-green` | Icons, accents, secondary highlights |
| **Cyber Green (Dark)** | `#00cc6a` | `--cyber-green-dark` | Hover states, pressed states |

#### Secondary Palette

| Color Name | Hex Code | CSS Variable | Usage |
|------------|----------|--------------|-------|
| **Cyber Blue** | `#00d4ff` | `--cyber-blue` | Charts, data visualization |
| **Danger Red** | `#ff4757` | `--danger-red` | Errors, critical alerts |
| **Warning Orange** | `#ffa726` | `--warning-orange` | Warnings, medium severity |

### 2.2 UI System Colors (Dark Mode)

#### Background Colors

```css
--background: #0a0b0f;        /* Main app background */
--card: #0f1015;              /* Card backgrounds */
--popover: #0f1015;           /* Dropdown/modal backgrounds */
--secondary: #1a1b20;         /* Secondary surfaces */
--muted: #1a1b20;             /* Muted backgrounds */
--accent: #1a1b20;            /* Accent backgrounds */
--input: #1a1b20;             /* Input field backgrounds */
```

#### Text Colors

```css
--foreground: #f0f0f0;        /* Primary text */
--card-foreground: #f0f0f0;   /* Card text */
--muted-foreground: #888888;  /* Secondary/muted text */
--accent-foreground: #00ff88; /* Accent text */
```

#### Border & Divider Colors

```css
--border: #2a2b30;            /* Standard borders */
--ring: #00ff88;              /* Focus rings */
```

#### Sidebar Colors

```css
--sidebar: #0f1015;           /* Sidebar background */
--sidebar-foreground: #f0f0f0;         /* Sidebar text */
--sidebar-primary: #00ff88;            /* Active menu items */
--sidebar-primary-foreground: #0a0b0f; /* Active text */
--sidebar-border: #2a2b30;             /* Sidebar borders */
```

### 2.3 Chart Colors

```css
--chart-1: #00ff88;  /* Primary data series */
--chart-2: #00d4ff;  /* Secondary data series */
--chart-3: #ff6b6b;  /* Tertiary data series */
--chart-4: #ffa726;  /* Quaternary data series */
--chart-5: #ab47bc;  /* Quinary data series */
```

### 2.4 Opacity Levels

#### Background Opacity Standards

```css
/* Card backgrounds */
bg-card/50    /* 50% - Primary cards */
bg-card/30    /* 30% - Nested cards, grid items */
bg-card/40    /* 40% - Hover states */

/* Border opacity */
border-border/30   /* 30% - Standard borders */
border-border/50   /* 50% - Emphasized borders */
border-primary/20  /* 20% - Hover highlights */

/* Icon containers */
bg-primary/10      /* 10% - Icon backgrounds */
border-primary/20  /* 20% - Icon borders */
```

#### Text Opacity Standards

```css
text-white         /* 100% - Primary text */
text-white/70      /* 70% - Secondary text */
text-white/50      /* 50% - Tertiary/disabled text */
```

### 2.5 Color Usage Guidelines

#### When to Use Each Color

**Cyber Green (`#00ff88`, `#10b981`)**
- âœ… Primary actions and CTAs
- âœ… Success states and confirmations
- âœ… Active navigation items
- âœ… All icon colors (static green standard)
- âœ… Interactive element highlights
- âœ… Data points showing healthy/positive metrics

**Danger Red (`#ff4757`)**
- âœ… Critical alerts and errors
- âœ… Destructive actions (delete, terminate)
- âœ… High severity incidents
- âœ… Failed states
- âŒ Never for success or neutral states

**Warning Orange (`#ffa726`)**
- âœ… Medium severity alerts
- âœ… Caution states
- âœ… Pending/processing states
- âŒ Never for errors or success

**Cyber Blue (`#00d4ff`)**
- âœ… Charts and data visualization
- âœ… Information badges
- âœ… Secondary highlights
- âŒ Not for primary actions

---

## 3. Typography

### 3.1 Font Family

```css
font-family: 'Inter', ui-sans-serif, system-ui, sans-serif;
```

**Font Stack Fallback:**
1. Inter (Primary)
2. ui-sans-serif (System UI)
3. system-ui (System Default)
4. sans-serif (Generic Fallback)

### 3.2 Font Sizes

#### Base System

| Class | Size | Usage |
|-------|------|-------|
| `text-xs` | 12px (0.75rem) | Meta text, badges, small labels |
| `text-sm` | 14px (0.875rem) | Body text, descriptions, most UI elements |
| `text-base` | 16px (1rem) | Standard body text, inputs |
| `text-lg` | 18px (1.125rem) | Section headers, emphasized text |
| `text-xl` | 20px (1.25rem) | Card titles, subheadings |
| `text-2xl` | 24px (1.5rem) | Page titles, major headings |

#### Responsive Typography

```tsx
// Page Headers
className="text-xl sm:text-2xl"

// Subheaders
className="text-xs sm:text-sm"

// Body Text
className="text-sm"

// Meta/Small Text
className="text-xs"
```

### 3.3 Font Weights

```css
--font-weight-normal: 400;  /* Regular text */
--font-weight-medium: 500;  /* Emphasized text, labels */
--font-weight-semibold: 600; /* Headers (implied) */
--font-weight-bold: 700;    /* Page titles, important text */
```

#### Usage Guidelines

| Weight | Class | Usage |
|--------|-------|-------|
| Normal (400) | `font-normal` | Body text, descriptions |
| Medium (500) | `font-medium` | Labels, card titles, buttons |
| Semibold (600) | `font-semibold` | Section headers |
| Bold (700) | `font-bold` | Page titles, emphasis |

### 3.4 Line Heights

```css
line-height: 1.5;  /* All text elements */
```

**Consistent line-height of 1.5 across all text elements for readability.**

### 3.5 Text Color Classes

```tsx
// Primary text
text-foreground

// Secondary/muted text
text-muted-foreground

// Primary colored text
text-primary

// Destructive/error text
text-destructive

// Warning text
text-amber-500

// White text (for specific use cases)
text-white
text-white/70   // 70% opacity
text-white/50   // 50% opacity
```

### 3.6 Typography Component Patterns

#### Page Title

```tsx
<h2 className="text-xl sm:text-2xl font-bold text-foreground">
  Page Title
</h2>
```

#### Page Subtitle/Description

```tsx
<span className="text-xs sm:text-sm text-muted-foreground">
  Page description or subtitle
</span>
```

#### Section Header

```tsx
<h3 className="text-lg font-semibold text-foreground">
  Section Title
</h3>
```

#### Card Title

```tsx
<CardTitle className="text-sm font-medium text-foreground">
  Card Title
</CardTitle>
```

#### Stat Value

```tsx
<div className="text-xl sm:text-2xl font-bold text-foreground">
  42,123
</div>
```

#### Label Text

```tsx
<label className="text-sm font-medium text-muted-foreground">
  Label
</label>
```

#### Body/Description Text

```tsx
<p className="text-sm text-muted-foreground">
  Description text goes here
</p>
```

---

## 4. Layout & Spacing

### 4.1 Container Spacing

#### Page-Level Container

```tsx
<div className="p-4 md:p-6 space-y-4">
  {/* Page content */}
</div>
```

**Breakdown:**
- `p-4`: 16px padding on mobile
- `md:p-6`: 24px padding on desktop (â‰¥768px)
- `space-y-4`: 16px vertical spacing between children

### 4.2 Spacing Scale (Tailwind)

| Class | Size | Usage |
|-------|------|-------|
| `space-y-2` | 8px | Tight spacing, form fields |
| `space-y-3` | 12px | Compact elements |
| `space-y-4` | 16px | Standard page sections |
| `space-y-6` | 24px | Major page sections |
| `gap-2` | 8px | Grid/flex gap (tight) |
| `gap-3` | 12px | Grid/flex gap (standard) |
| `gap-4` | 16px | Grid/flex gap (comfortable) |
| `gap-6` | 24px | Grid/flex gap (spacious) |

### 4.3 Standard Spacing Patterns

#### Page Content Spacing

```tsx
<div className="p-4 md:p-6 space-y-4">
  <div>{/* Header */}</div>
  <div>{/* Stats cards */}</div>
  <div>{/* Main content */}</div>
</div>
```

#### Section Spacing

```tsx
<div className="space-y-4">
  <div>{/* Section 1 */}</div>
  <div>{/* Section 2 */}</div>
</div>
```

#### Card Content Spacing

```tsx
<CardContent className="space-y-3">
  <div>{/* Content block 1 */}</div>
  <div>{/* Content block 2 */}</div>
</CardContent>
```

#### Grid Gaps

```tsx
// Statistics cards (responsive)
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">

// Content cards
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">

// Compact grids
<div className="grid grid-cols-2 gap-2">
```

### 4.4 Padding Standards

#### Card Padding

```tsx
// Standard card
<Card className="...">
  <CardHeader className="pb-3">
    {/* Header with reduced bottom padding */}
  </CardHeader>
  <CardContent>
    {/* Content with default padding */}
  </CardContent>
</Card>

// Compact card/grid item
<div className="p-4 rounded-lg ...">
  {/* 16px padding all around */}
</div>
```

#### Button/Tab Padding

```tsx
// Tab triggers
<TabsTrigger className="px-3 py-2 text-xs sm:text-sm">

// Standard button
<Button className="px-4 py-2">
```

### 4.5 Margin Standards

#### Icon to Text Spacing

```tsx
// Horizontal (icon + text)
<div className="flex items-center space-x-2">
  <Icon />
  <span>Text</span>
</div>

// Vertical (icon above text)
<div className="flex flex-col items-center">
  <Icon className="mb-2" />
  <span>Text</span>
</div>
```

#### Between Elements

```tsx
mb-1   // 4px - tight
mb-2   // 8px - standard
mb-3   // 12px - comfortable
mb-4   // 16px - spacious

mt-1   // 4px - tight
mt-2   // 8px - standard
mt-3   // 12px - comfortable
mt-4   // 16px - spacious
```

---

**END OF BATCH 1**

âœ… **Sections Complete:**
1. Brand Identity
2. Color System
3. Typography
4. Layout & Spacing

**Next Batch Will Cover:**
5. Component Library
6. Icon System
7. Interactive States
8. Responsive Design
9. Code Standards
10. Quality Assurance

## 5. Component Library

### 5.1 Card Components

#### Standard Card Structure

```tsx
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';

<Card className="bg-card/50 border-border/30 hover:border-primary/20 transition-colors">
  <CardHeader className="pb-3">
    <CardTitle className="flex items-center space-x-2 text-sm font-medium text-foreground">
      <Icon className="h-4 w-4 text-primary flex-shrink-0" />
      <span>Card Title</span>
    </CardTitle>
  </CardHeader>
  <CardContent>
    {/* Card content goes here */}
  </CardContent>
</Card>
```

**Key Classes:**
- Background: `bg-card/50` (50% opacity for main cards)
- Border: `border-border/30` (30% opacity standard)
- Hover: `hover:border-primary/20 transition-colors`
- Header padding: `pb-3` (reduced bottom padding)
- Title: `text-sm font-medium text-foreground`
- Icon: `h-4 w-4 text-primary flex-shrink-0`

#### Statistics Card Pattern

```tsx
<Card className="bg-card/50 border-border/30 hover:border-primary/20 transition-colors">
  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
    <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
      Stat Label
    </CardTitle>
    <div className="text-primary flex-shrink-0">
      <Icon className="h-4 w-4" />
    </div>
  </CardHeader>
  <CardContent>
    <div className="text-xl sm:text-2xl font-bold text-foreground">
      42,123
    </div>
    <div className="text-xs text-primary">
      +12% today
    </div>
  </CardContent>
</Card>
```

**Features:**
- Horizontal header layout: `flex flex-row items-center justify-between`
- No vertical spacing in header: `space-y-0`
- Responsive text: `text-xs sm:text-sm` (label), `text-xl sm:text-2xl` (value)
- Icon positioned top-right with color indicator
- Change indicator uses primary color for positive

#### Grid Item Card (Icon-on-Top Design)

```tsx
<div className="p-4 rounded-lg bg-card/30 border border-border/30 hover:border-primary/20 hover:bg-card/40 transition-all duration-200 flex flex-col min-h-[240px]">
  {/* Icon - Centered on Top */}
  <div className="flex justify-center mb-3">
    <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
      <Icon className="h-6 w-6 text-primary" />
    </div>
  </div>
  
  {/* Content - Centered, Flexible */}
  <div className="text-center mb-3 flex-1">
    <div className="font-medium text-foreground text-sm mb-2 break-words px-1">
      Item Title
    </div>
    <div className="text-xs text-muted-foreground mb-1 line-clamp-2" title="Full description">
      Description that might be long and wrap to multiple lines
    </div>
    <div className="text-xs text-muted-foreground truncate px-1" title="Full path">
      /path/to/item
    </div>
  </div>
  
  {/* Action/Badge - Centered at Bottom */}
  <div className="flex justify-center pt-2 border-t border-border/30">
    <Badge variant="outline" className="text-xs">
      Status
    </Badge>
  </div>
</div>
```

**Key Features:**
- Background: `bg-card/30` (lighter for nested items)
- Layout: `flex flex-col` with `min-h-[240px]` for consistency
- Icon container: `bg-primary/10 border border-primary/20`
- Icon size: `h-6 w-6`
- Content: `flex-1` to fill available space
- Text handling: `break-words`, `line-clamp-2`, `truncate`
- Always include `title` attribute for hover tooltips
- Bottom section: `border-t border-border/30`


#### Minimum Heights by Content Type

| Card Type | Minimum Height | Usage |
|-----------|----------------|-------|
| Activity Cards | `min-h-[280px]` | Timeline items, recent activities |
| Directory Cards | `min-h-[240px]` | File/folder listings |
| Anomaly Cards | `min-h-[260px]` | Alert/warning items |
| Standard Grid Items | `min-h-[200px]` | Generic content cards |

#### Visualization Card Pattern

```tsx
<Card className="bg-card/50 border-border/30">
  <CardHeader className="pb-3">
    <CardTitle className="flex items-center space-x-2 text-sm font-medium text-foreground">
      <Icon className="h-4 w-4 text-primary flex-shrink-0" />
      <span>Chart Title</span>
    </CardTitle>
  </CardHeader>
  <CardContent>
    <div className="h-44 sm:h-48 flex flex-col items-center justify-center bg-gradient-to-br from-card/30 to-primary/5 rounded-lg border border-border/30 relative overflow-hidden">
      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.1)_1px,transparent_1px)] bg-[size:20px_20px] opacity-30"></div>
      
      {/* Content */}
      <div className="relative z-10 text-center px-4">
        <Icon className="h-8 w-8 text-primary mx-auto mb-2" />
        <p className="text-xs sm:text-sm text-foreground font-medium">
          Primary Message
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Secondary Message
        </p>
      </div>
    </div>
  </CardContent>
</Card>
```

**Features:**
- Fixed height: `h-44 sm:h-48` (responsive)
- Gradient background: `from-card/30 to-primary/5`
- Cyber grid pattern overlay for aesthetic
- Proper z-index layering: `relative z-10` for content
- Centered layout: `flex flex-col items-center justify-center`

### 5.2 Button Components

#### Button Variants

```tsx
import { Button } from '../ui/Button';

// Primary Button (Default)
<Button variant="default">
  Primary Action
</Button>

// Destructive Button
<Button variant="destructive">
  Delete
</Button>

// Outline Button
<Button variant="outline">
  Secondary Action
</Button>

// Ghost Button
<Button variant="ghost">
  Subtle Action
</Button>

// Link Button
<Button variant="link">
  Link Action
</Button>
```

#### Button Sizes

```tsx
// Small
<Button size="sm">Small Button</Button>

// Default
<Button size="default">Default Button</Button>

// Large
<Button size="lg">Large Button</Button>

// Icon Only
<Button size="icon">
  <Icon className="h-4 w-4" />
</Button>
```

#### Button with Icon

```tsx
<Button>
  <Icon className="h-4 w-4" />
  Button Text
</Button>
```

**Automatic Spacing:**
- Icons automatically sized to `h-4 w-4` if no size specified
- Gap between icon and text: `gap-2` (built-in)

#### Button States

```css
/* Default state */
bg-primary text-primary-foreground

/* Hover state */
hover:bg-primary/90

/* Focus state */
focus-visible:ring-ring/50 focus-visible:ring-[3px]

/* Disabled state */
disabled:pointer-events-none disabled:opacity-50
```


### 5.3 Badge Components

#### Badge Variants

```tsx
import { Badge } from '../ui/Badge';

// Default Badge (Primary)
<Badge variant="default">Default</Badge>

// Outline Badge
<Badge variant="outline">Outline</Badge>

// Secondary Badge
<Badge variant="secondary">Secondary</Badge>

// Destructive Badge
<Badge variant="destructive">Destructive</Badge>
```

#### Badge Usage by Context

| Context | Variant | Example |
|---------|---------|---------|
| Low severity / Positive | `outline` | `<Badge variant="outline">Low</Badge>` |
| Medium severity / Warning | `secondary` | `<Badge variant="secondary">Medium</Badge>` |
| High severity / Critical | `destructive` | `<Badge variant="destructive">High</Badge>` |
| Success / Active | `default` | `<Badge variant="default">Active</Badge>` |

#### Badge with Icon

```tsx
<Badge variant="outline" className="text-xs">
  <Icon className="h-3 w-3" />
  Label
</Badge>
```

**Automatic Spacing:**
- Icons sized to `h-3 w-3` automatically
- Gap between icon and text: `gap-1` (built-in)

#### Badge Styling Guidelines

```tsx
// Always include text-xs for consistent sizing
<Badge variant="outline" className="text-xs">Status</Badge>

// For custom colors (use sparingly)
<Badge className="bg-amber-500/10 border-amber-500/20 text-amber-500 text-xs">
  Warning
</Badge>
```

### 5.4 Tab Components

#### Standard Tab Structure

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/Tabs';

<Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
  <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 mb-4">
    <TabsTrigger value="tab1" className="px-3 py-2 text-xs sm:text-sm">
      Tab 1
    </TabsTrigger>
    <TabsTrigger value="tab2" className="px-3 py-2 text-xs sm:text-sm">
      Tab 2
    </TabsTrigger>
    <TabsTrigger value="tab3" className="px-3 py-2 text-xs sm:text-sm">
      Tab 3
    </TabsTrigger>
    <TabsTrigger value="tab4" className="px-3 py-2 text-xs sm:text-sm">
      Tab 4
    </TabsTrigger>
  </TabsList>
  
  <TabsContent value="tab1" className="space-y-4">
    {/* Tab 1 content */}
  </TabsContent>
  
  <TabsContent value="tab2" className="space-y-4">
    {/* Tab 2 content */}
  </TabsContent>
</Tabs>
```

#### Tab Layout Patterns

```tsx
// 2x2 grid on mobile, 1x4 on desktop (standard)
<TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 mb-4">

// 1x3 layout (always horizontal)
<TabsList className="grid w-full grid-cols-3 mb-4">

// 2x3 grid on mobile, 1x6 on desktop
<TabsList className="grid w-full grid-cols-2 sm:grid-cols-6 mb-4">
```

#### Tab Trigger Styling

```css
/* Default state */
text-muted-foreground bg-card/20 border-border/30

/* Hover state */
hover:text-foreground hover:bg-card/40 hover:border-primary/30

/* Active state */
data-[state=active]:text-primary 
data-[state=active]:bg-primary/10
data-[state=active]:border-primary
data-[state=active]:font-medium

/* Focus state */
focus-visible:ring-2 focus-visible:ring-primary/50
```

#### Mobile-Responsive Tab Labels

```tsx
<TabsTrigger value="activity" className="px-3 py-2 text-xs sm:text-sm">
  <span className="hidden sm:inline">Recent </span>Activity
</TabsTrigger>
```

**Result:**
- Mobile: "Activity"
- Desktop: "Recent Activity"

#### Tab Content Spacing

```tsx
<TabsContent value="tab1" className="space-y-4">
  <div>{/* Section 1 */}</div>
  <div>{/* Section 2 */}</div>
</TabsContent>
```

**Standard:** Always use `space-y-4` for tab content sections.


### 5.5 Page Header Pattern

#### Standard Page Header

```tsx
<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
  {/* Left: Title and Icon */}
  <div className="flex items-center space-x-3">
    <Icon className="h-7 w-7 sm:h-8 sm:w-8 text-primary flex-shrink-0" />
    <div>
      <h2 className="text-xl sm:text-2xl font-bold text-foreground">
        Page Title
      </h2>
      <span className="text-xs sm:text-sm text-muted-foreground">
        Page description or subtitle
      </span>
    </div>
  </div>
  
  {/* Right: Status Indicator */}
  <div className="flex items-center space-x-2">
    <div className="h-2 w-2 rounded-full bg-primary animate-pulse"></div>
    <span className="text-xs sm:text-sm text-muted-foreground">
      Status: Active
    </span>
  </div>
</div>
```

**Key Features:**
- Responsive layout: Stacks on mobile (`flex-col`), horizontal on desktop (`sm:flex-row`)
- Icon: `h-7 w-7 sm:h-8 sm:w-8` with `flex-shrink-0`
- Title: `text-xl sm:text-2xl font-bold`
- Subtitle: `text-xs sm:text-sm text-muted-foreground`
- Status dot: `h-2 w-2 rounded-full bg-primary animate-pulse`

### 5.6 Statistics Grid Pattern

```tsx
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
  {/* Stat cards go here */}
</div>
```

**Breakpoints:**
- Mobile: 1 column
- Small (`sm`): 2 columns
- Large (`lg`): 4 columns
- Gap: `gap-3` on mobile, `gap-4` on desktop

### 5.7 Content Grid Patterns

#### Three-Column Grid

```tsx
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
  {/* Grid items */}
</div>
```

#### Two-Column Grid

```tsx
<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
  {/* Grid items */}
</div>
```

#### Compact Grid

```tsx
<div className="grid grid-cols-2 gap-2">
  {/* Small items */}
</div>
```

### 5.8 Text Overflow Handling

#### Wrapping Text

```tsx
<div className="break-words px-1">
  Long text that should wrap naturally
</div>
```

#### Two-Line Clamp with Ellipsis

```tsx
<div className="line-clamp-2 px-1" title="Full text here for tooltip">
  Description text that might be long and will be truncated after two lines
</div>
```

#### Single-Line Truncation

```tsx
<div className="truncate px-1" title="Full path for tooltip">
  /very/long/path/to/file/that/needs/truncation.txt
</div>
```

#### Break-All for Paths/Code

```tsx
<div className="break-all px-2">
  C:\Users\Very\Long\Windows\Path\That\Needs\To\Break\Anywhere.txt
</div>
```

**Always include:**
- `title` attribute for hover tooltips
- Internal padding (`px-1`, `px-2`) to prevent edge-touching

---

## 6. Icon System

### 6.1 Icon Library

**Primary:** Lucide React  
**Custom:** SentryTemp Security Icons

```tsx
// Lucide React imports
import { 
  Activity, Eye, Lock, HardDrive, 
  FileText, Settings, AlertTriangle,
  Database, Monitor, Share 
} from 'lucide-react';

// Custom security icons
import { 
  ThreatAlert, SecurityShield, NetworkPulse,
  ScanningEye, DataLock, HeartbeatMonitor 
} from '../icons';
```

### 6.2 Icon Sizes

| Size Class | Pixels | Usage |
|------------|--------|-------|
| `h-3 w-3` | 12px | Badge icons, very small UI |
| `h-4 w-4` | 16px | Button icons, card header icons, sidebar |
| `h-5 w-5` | 20px | Medium emphasis icons |
| `h-6 w-6` | 24px | Grid card icons, emphasized icons |
| `h-7 w-7` | 28px | Page header icons (mobile) |
| `h-8 w-8` | 32px | Page header icons (desktop) |

### 6.3 Icon Size Constants

```tsx
// From icons/index.ts
export const IconSizes = {
  xs: 16,   // h-4 w-4
  sm: 20,   // h-5 w-5
  md: 24,   // h-6 w-6
  lg: 32,   // h-8 w-8
  xl: 40,   // h-10 w-10
  '2xl': 48 // h-12 w-12
} as const;
```

### 6.4 Icon Color System

**All icons use static cyber-green:**

```tsx
export const SecurityColors = {
  primary: '#10b981',    // Standard green
  success: '#10b981',    // Same green
  warning: '#10b981',    // Same green
  danger: '#10b981',     // Same green
  info: '#10b981',       // Same green
  neutral: '#10b981'     // Same green
} as const;
```

**Implementation:**

```tsx
// Standard Lucide icon
<Activity className="h-4 w-4 text-primary" />

// Custom security icon (color built-in)
<ThreatAlert size={16} />

// Icon with conditional color (for status)
<AlertTriangle className={`h-4 w-4 ${
  status === 'danger' ? 'text-destructive' : 'text-primary'
}`} />
```


### 6.5 Icon Usage Patterns

#### Card Header Icon

```tsx
<CardTitle className="flex items-center space-x-2 text-sm font-medium text-foreground">
  <Icon className="h-4 w-4 text-primary flex-shrink-0" />
  <span>Title</span>
</CardTitle>
```

#### Statistics Card Icon

```tsx
<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
  <CardTitle>Stat Label</CardTitle>
  <div className="text-primary flex-shrink-0">
    <Icon className="h-4 w-4" />
  </div>
</CardHeader>
```

#### Grid Item Icon Container

```tsx
<div className="flex justify-center mb-3">
  <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
    <Icon className="h-6 w-6 text-primary" />
  </div>
</div>
```

#### Page Header Icon

```tsx
<Icon className="h-7 w-7 sm:h-8 sm:w-8 text-primary flex-shrink-0" />
```

#### Status Indicator Icon

```tsx
<div className="flex items-center space-x-2">
  <div className="h-2 w-2 rounded-full bg-primary animate-pulse"></div>
  <Icon className="h-4 w-4 text-primary" />
  <span>Status Text</span>
</div>
```

### 6.6 Navigation Icon Mapping

| Page | Navigation Icon | Page Header Icon |
|------|----------------|------------------|
| Dashboard | `BarChart3` | Multiple icons |
| Threat Monitor | `ThreatAlert` (custom) | `ThreatAlert` (custom) |
| Network Activity | `Activity` | `Activity` |
| Data Surveillance | `Eye` | `Eye` |
| Data Loss Prevention | `Lock` | `Lock` |
| Asset Management | `HardDrive` | `HardDrive` |
| Security Logs | `FileText` | `FileText` |
| Settings | `Settings` | `Settings` |

**Rule:** Navigation and page header icons must always match.

### 6.7 Custom Security Icons

**Available Icons:**

```tsx
// Static Green Icons
SecurityShield, ThreatAlert, NetworkPulse,
ScanningEye, DataLock, ProcessingSpin,
ServerBounce, FirewallProtection, WiFiSignal,
DatabaseActivity, NotificationBell, LoadingSpinner,
SuccessCheck, ErrorX, HeartbeatMonitor

// Advanced Icons
RadarScan, ShieldScan, NetworkNodes,
DataFlow, CPULoad, LockSecure
```

**Usage:**

```tsx
import { ThreatAlert } from '../icons';

// Standard usage (16px default)
<ThreatAlert />

// Custom size
<ThreatAlert size={24} />

// In sidebar (requires special handling)
{item.isCustomIcon ? (
  <Icon size={16} className="mr-3" />
) : (
  <Icon className="mr-3 h-4 w-4" style={{ color: '#10b981' }} />
)}
```

### 6.8 Icon Best Practices

âœ… **DO:**
- Always include `flex-shrink-0` to prevent icon squashing
- Use consistent sizes within the same context
- Match navigation and page header icons
- Use conditional coloring for status indicators
- Include proper spacing between icon and text

âŒ **DON'T:**
- Mix icon sizes within the same component type
- Use different icons for navigation and page header
- Forget `flex-shrink-0` in flex containers
- Apply animations to static navigation icons
- Use non-semantic icon colors

---

## 7. Interactive States

### 7.1 Hover States

#### Card Hover

```css
hover:border-primary/20 hover:bg-card/40 transition-all duration-200
```

**Breakdown:**
- Border changes to primary color at 20% opacity
- Background lightens to 40% opacity
- Smooth transition (200ms)

#### Button Hover

```css
/* Primary button */
hover:bg-primary/90

/* Outline button */
hover:bg-accent hover:text-accent-foreground

/* Ghost button */
hover:bg-accent/50
```

#### Tab Hover

```css
hover:text-foreground hover:bg-card/40 hover:border-primary/30
```

### 7.2 Focus States

#### Button Focus

```css
focus-visible:border-ring 
focus-visible:ring-ring/50 
focus-visible:ring-[3px]
```

#### Tab Focus

```css
focus-visible:outline-none 
focus-visible:ring-2 
focus-visible:ring-primary/50
```

#### Input Focus

```css
focus-visible:ring-ring/50 
focus-visible:ring-[3px]
focus-visible:border-ring
```

### 7.3 Active States

#### Tab Active State

```css
data-[state=active]:text-primary 
data-[state=active]:bg-primary/10
data-[state=active]:border-primary
data-[state=active]:font-medium
```

#### Button Active/Pressed

```css
active:scale-95
```

### 7.4 Disabled States

```css
disabled:pointer-events-none 
disabled:opacity-50
```

**Applied universally to all interactive components.**

### 7.5 Animation Standards

#### Pulse Animation (Status Indicators)

```tsx
<div className="h-2 w-2 rounded-full bg-primary animate-pulse"></div>
```

**Duration:** Default browser duration (~2s)

#### Slow Pulse (Special Cases)

```tsx
<Icon className="animate-pulse-slow" />
```

**Duration:** 3 seconds  
**Defined in:** `tailwind.config.js`

```js
animation: {
  'pulse-slow': 'pulse 3s ease-in-out infinite',
}
```

#### Spin Animation (Loading)

```tsx
<Icon className="animate-spin" style={{ animationDuration: '3s' }} />
```

**Duration:** 3 seconds (custom)

#### Transition Durations

```css
transition-all duration-200   /* Standard: 200ms */
transition-colors            /* Color transitions only */
transition-transform         /* Transform only */
```

### 7.6 Interactive Component Checklist

For every interactive component, ensure:

- [ ] Hover state is defined and visible
- [ ] Focus state includes proper ring
- [ ] Active/selected state is distinguishable
- [ ] Disabled state is 50% opacity
- [ ] Transitions are smooth (200ms standard)
- [ ] Pointer cursor on hover (`cursor-pointer`)
- [ ] Proper ARIA attributes for accessibility

---

## 8. Responsive Design

### 8.1 Breakpoint System

```css
/* Tailwind breakpoints */
sm: 640px   /* Small devices */
md: 768px   /* Medium devices */
lg: 1024px  /* Large devices */
xl: 1280px  /* Extra large */
2xl: 1536px /* 2X large */
```

### 8.2 Common Responsive Patterns

#### Page Padding

```tsx
<div className="p-4 md:p-6">
  {/* 16px mobile, 24px desktop */}
</div>
```


#### Grid Gaps

```tsx
<div className="gap-3 md:gap-4">
  {/* 12px mobile, 16px desktop */}
</div>
```

#### Typography Sizing

```tsx
<h2 className="text-xl sm:text-2xl">
  {/* 20px mobile, 24px desktop */}
</h2>

<span className="text-xs sm:text-sm">
  {/* 12px mobile, 14px desktop */}
</span>
```

#### Icon Sizing

```tsx
<Icon className="h-7 w-7 sm:h-8 sm:w-8">
  {/* 28px mobile, 32px desktop */}
</Icon>
```

#### Flexbox Direction

```tsx
<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
  {/* Stack on mobile, horizontal on desktop */}
</div>
```

#### Grid Columns

```tsx
// Statistics grid
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">

// Content grid
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">

// Tab layout
<TabsList className="grid grid-cols-2 sm:grid-cols-4">
```

### 8.3 Mobile-First Approach

**Always design mobile-first, then enhance for desktop:**

```tsx
// âœ… Correct: Mobile base, desktop enhancement
<div className="text-sm sm:text-base">

// âŒ Wrong: Desktop base, mobile override
<div className="text-base sm:text-sm">
```

### 8.4 Hidden/Visible Elements

```tsx
// Hide on mobile, show on desktop
<span className="hidden sm:inline">Desktop only</span>

// Show on mobile, hide on desktop
<span className="sm:hidden">Mobile only</span>

// Different content for different sizes
<span className="sm:hidden">Mobile Text</span>
<span className="hidden sm:inline">Desktop Text</span>
```

### 8.5 Container Max-Width

```tsx
// Search bar in header
<input className="max-w-md" />

// Content containers
<div className="max-w-7xl mx-auto">
  {/* Centered content, max 1280px */}
</div>
```

### 8.6 Responsive Testing Checklist

Test all pages at these breakpoints:

- [ ] 375px (Mobile - iPhone SE)
- [ ] 768px (Tablet - iPad)
- [ ] 1024px (Laptop - Small desktop)
- [ ] 1440px (Desktop - Standard monitor)
- [ ] 1920px (Large desktop)

**Verify:**
- Text is readable at all sizes
- Grids stack appropriately on mobile
- Buttons are touch-friendly (minimum 44px height)
- Icons scale properly
- No horizontal scrolling
- Tab layouts work on mobile (2x2 grid)

---

## 9. Code Standards

### 9.1 Naming Conventions

#### Component Files

```
PascalCase.tsx
Examples: DataSurveillance.tsx, ThreatMonitor.tsx
```

#### Component Names

```tsx
export function DataSurveillance() {
  // PascalCase for components
}
```

#### Variables & Functions

```tsx
const activeTab = 'overview';  // camelCase
const handleTabChange = () => {}; // camelCase
```

#### Constants

```tsx
const ICON_SIZES = { ... };  // UPPER_SNAKE_CASE
const API_ENDPOINT = '...';  // UPPER_SNAKE_CASE
```

### 9.2 Component Structure Pattern

```tsx
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Icon } from 'lucide-react';

export function ComponentName() {
  // 1. State declarations
  const [activeTab, setActiveTab] = useState('overview');
  
  // 2. Data/constants
  const dataItems = [
    { id: 1, label: 'Item 1' },
    { id: 2, label: 'Item 2' }
  ];
  
  // 3. Event handlers
  const handleClick = () => {
    // Handler logic
  };
  
  // 4. Render
  return (
    <div className="p-4 md:p-6 space-y-4">
      {/* Component JSX */}
    </div>
  );
}
```

### 9.3 Class Ordering Convention

**Order classes logically:**

1. Layout (display, position, flex/grid)
2. Sizing (width, height, padding, margin)
3. Typography (font, text)
4. Visual (background, border, rounded)
5. Effects (shadow, opacity, transform)
6. Interactive (hover, focus, transition)
7. Responsive (sm:, md:, lg:)

**Example:**

```tsx
<div className="
  flex items-center justify-between
  p-4 gap-3
  text-sm font-medium text-foreground
  bg-card/50 border border-border/30 rounded-lg
  opacity-90
  hover:bg-card/40 hover:border-primary/20
  transition-all duration-200
  sm:p-6 md:gap-4
">
```

### 9.4 Import Organization

```tsx
// 1. React imports
import { useState, useEffect } from 'react';

// 2. UI component imports
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';

// 3. Icon imports
import { Activity, Eye } from 'lucide-react';
import { ThreatAlert } from '../icons';

// 4. Utility imports
import { cn } from '../ui/utils';

// 5. Type imports
import type { UserData } from '../types';
```

### 9.5 TypeScript Patterns

```tsx
// Props interface
interface ComponentProps {
  title: string;
  isActive?: boolean;  // Optional
  onClose: () => void;
}

// Component with typed props
export function Component({ title, isActive = false, onClose }: ComponentProps) {
  // Implementation
}

// State with type
const [data, setData] = useState<DataItem[]>([]);

// Event handlers with types
const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
  // Handler
};
```

### 9.6 Conditional Rendering

```tsx
// âœ… Preferred: Logical AND
{isActive && <Badge>Active</Badge>}

// âœ… Preferred: Ternary for either/or
{status === 'success' ? <SuccessIcon /> : <ErrorIcon />}

// âŒ Avoid: Nested ternaries
{status === 'success' ? <SuccessIcon /> : status === 'warning' ? <WarningIcon /> : <ErrorIcon />}

// âœ… Better: Early return or variable
const StatusIcon = () => {
  if (status === 'success') return <SuccessIcon />;
  if (status === 'warning') return <WarningIcon />;
  return <ErrorIcon />;
};
```

### 9.7 Mapping Lists

```tsx
// Always include unique key
{items.map((item) => (
  <div key={item.id}>
    {item.label}
  </div>
))}

// Use index only as last resort
{items.map((item, index) => (
  <div key={`item-${index}`}>
    {item.label}
  </div>
))}
```

### 9.8 Component Composition

```tsx
// âœ… Good: Reusable, composable
<Card className="bg-card/50">
  <CardHeader>
    <CardTitle>Title</CardTitle>
  </CardHeader>
  <CardContent>
    Content
  </CardContent>
</Card>

// âŒ Bad: Monolithic, not reusable
<div className="custom-card">
  <div className="custom-header">Title</div>
  <div className="custom-content">Content</div>
</div>
```

### 9.9 CSS Custom Properties Usage

```tsx
// âœ… Use design system variables
className="bg-primary text-primary-foreground"

// âŒ Avoid hardcoded colors
className="bg-[#00ff88] text-[#0a0b0f]"

// âœ… Exception: One-off custom opacity
className="bg-primary/15"
```

### 9.10 Accessibility Standards

```tsx
// Button with accessible label
<Button aria-label="Close dialog">
  <X className="h-4 w-4" />
</Button>

// Image with alt text
<img src="logo.png" alt="SentryTemp Logo" />

// Form input with label
<label htmlFor="email">Email</label>
<input id="email" type="email" />

// Focus management
<div tabIndex={0} onKeyDown={handleKeyDown}>
  Interactive element
</div>
```

---

## 10. Quality Assurance

### 10.1 Pre-Deployment Checklist

#### Visual Consistency
- [ ] All cards use `bg-card/50 border-border/30`
- [ ] Tab triggers use `px-3 py-2 text-xs sm:text-sm`
- [ ] Page headers follow standard pattern
- [ ] Icons match between navigation and page headers
- [ ] Statistics cards use standard grid layout
- [ ] All text uses proper color classes

#### Spacing & Layout
- [ ] Page container uses `p-4 md:p-6 space-y-4`
- [ ] Grid gaps use `gap-3 md:gap-4`
- [ ] Cards have proper minimum heights
- [ ] Text overflow handled with `truncate`/`line-clamp-2`
- [ ] Internal padding on truncated text (`px-1`)

#### Typography
- [ ] Page titles use `text-xl sm:text-2xl font-bold`
- [ ] Card titles use `text-sm font-medium`
- [ ] All text is readable on dark background
- [ ] Responsive text sizing implemented

#### Interactive Elements
- [ ] Hover states work on all cards
- [ ] Focus rings visible on tab key navigation
- [ ] Active tab states clearly visible
- [ ] Buttons have proper hover effects
- [ ] Disabled states at 50% opacity

#### Responsive Design
- [ ] Mobile layout tested (375px)
- [ ] Tablet layout tested (768px)
- [ ] Desktop layout tested (1440px)
- [ ] No horizontal scrolling at any breakpoint
- [ ] Grids stack appropriately on mobile
- [ ] Tab layouts use 2x2 grid on mobile

#### Icons
- [ ] All icons include `flex-shrink-0`
- [ ] Icon sizes consistent within context
- [ ] Navigation icons match page headers
- [ ] Custom icons render correctly
- [ ] Icon colors appropriate for context


#### Code Quality
- [ ] No console.log statements in production
- [ ] TypeScript errors resolved
- [ ] ESLint warnings addressed
- [ ] Unused imports removed
- [ ] Comments added for complex logic
- [ ] Component names match file names

#### Accessibility
- [ ] All buttons have accessible labels
- [ ] Images have alt text
- [ ] Form inputs have labels
- [ ] Focus indicators visible
- [ ] Keyboard navigation works
- [ ] Color contrast meets WCAG standards

#### Performance
- [ ] Images optimized
- [ ] No unnecessary re-renders
- [ ] List items have unique keys
- [ ] Large lists virtualized if needed
- [ ] Bundle size checked

### 10.2 Browser Testing

Test in these browsers:

- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

### 10.3 Common Issues & Fixes

#### Issue: Text touching card edges
**Fix:** Add `px-1` or `px-2` to text elements

```tsx
// Before âŒ
<div className="truncate">Long text</div>

// After âœ…
<div className="truncate px-1">Long text</div>
```

#### Issue: Icons squashing in flex containers
**Fix:** Add `flex-shrink-0`

```tsx
// Before âŒ
<Icon className="h-4 w-4" />

// After âœ…
<Icon className="h-4 w-4 flex-shrink-0" />
```

#### Issue: Inconsistent card heights
**Fix:** Add minimum height

```tsx
// Before âŒ
<div className="flex flex-col">

// After âœ…
<div className="flex flex-col min-h-[240px]">
```

#### Issue: Text overflowing container
**Fix:** Add appropriate overflow class

```tsx
// For wrapping
<div className="break-words">

// For single-line truncation
<div className="truncate" title="Full text">

// For multi-line truncation
<div className="line-clamp-2" title="Full text">
```

#### Issue: Hover state not visible
**Fix:** Ensure proper opacity and transition

```tsx
// Before âŒ
<div className="hover:border-primary">

// After âœ…
<div className="hover:border-primary/20 hover:bg-card/40 transition-all duration-200">
```

#### Issue: Tab text too long on mobile
**Fix:** Hide prefix text on mobile

```tsx
// Before âŒ
<TabsTrigger>Recent Activity</TabsTrigger>

// After âœ…
<TabsTrigger>
  <span className="hidden sm:inline">Recent </span>Activity
</TabsTrigger>
```

### 10.4 Design System Updates

**When updating the design system:**

1. **Document the change** in this file first
2. **Update all affected components** consistently
3. **Test across all pages** to verify consistency
4. **Update component library** if needed
5. **Document breaking changes** in CHANGELOG.md
6. **Notify team members** of significant changes

**Version Control:**
- Increment version number for major changes
- Update "Last Updated" date
- Keep old versions archived for reference

### 10.5 Maintenance Guidelines

#### Weekly Tasks
- [ ] Review new components for consistency
- [ ] Check for unused CSS classes
- [ ] Update icon library if needed
- [ ] Review accessibility issues

#### Monthly Tasks
- [ ] Audit color usage across app
- [ ] Review spacing consistency
- [ ] Update documentation with new patterns
- [ ] Check for design system drift

#### Quarterly Tasks
- [ ] Full design system audit
- [ ] Update component library
- [ ] Review and optimize bundle size
- [ ] Conduct accessibility audit
- [ ] Update browser compatibility

---

## Appendix A: Quick Reference

### Color Palette Quick Ref

```css
/* Primary Colors */
--primary: #00ff88           /* Cyber green */
--cyber-green: #10b981       /* Standard green */
--cyber-green-dark: #00cc6a  /* Dark green */

/* Status Colors */
--destructive: #ff4757       /* Danger red */
--warning: #ffa726           /* Warning orange */
--cyber-blue: #00d4ff        /* Info blue */

/* Background Colors */
--background: #0a0b0f        /* Page background */
--card: #0f1015              /* Card background */
--border: #2a2b30            /* Border color */

/* Text Colors */
--foreground: #f0f0f0        /* Primary text */
--muted-foreground: #888888  /* Secondary text */
```

### Spacing Quick Ref

```css
p-4 md:p-6        /* Page padding */
space-y-4         /* Section spacing */
gap-3 md:gap-4    /* Grid gaps */
px-3 py-2         /* Tab/button padding */
mb-2, mb-3        /* Element margins */
```

### Typography Quick Ref

```css
text-xl sm:text-2xl font-bold      /* Page title */
text-xs sm:text-sm                 /* Subtitle/meta */
text-sm font-medium                /* Card title */
text-xs                            /* Badge/small text */
```

### Grid Quick Ref

```css
grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4  /* Stats grid */
grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3  /* Content grid */
grid grid-cols-2 sm:grid-cols-4                 /* Tab grid */
```

### Icon Quick Ref

```css
h-4 w-4         /* Button/card header icons */
h-6 w-6         /* Grid item icons */
h-7 w-7 sm:h-8 w-8  /* Page header icons */
h-2 w-2         /* Status dots */
```

---

## Appendix B: Component Templates

### New Page Template

```tsx
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/Tabs';
import { Icon } from 'lucide-react';

export function NewPage() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="p-4 md:p-6 space-y-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center space-x-3">
          <Icon className="h-7 w-7 sm:h-8 sm:w-8 text-primary flex-shrink-0" />
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">
              Page Title
            </h2>
            <span className="text-xs sm:text-sm text-muted-foreground">
              Page description
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <div className="h-2 w-2 rounded-full bg-primary animate-pulse"></div>
          <span className="text-xs sm:text-sm text-muted-foreground">
            Status: Active
          </span>
        </div>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {/* Stat cards */}
      </div>

      {/* Tab Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 mb-4">
          <TabsTrigger value="tab1" className="px-3 py-2 text-xs sm:text-sm">
            Tab 1
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="tab1" className="space-y-4">
          {/* Tab content */}
        </TabsContent>
      </Tabs>
    </div>
  );
}
```

### New Card Template

```tsx
<Card className="bg-card/50 border-border/30 hover:border-primary/20 transition-colors">
  <CardHeader className="pb-3">
    <CardTitle className="flex items-center space-x-2 text-sm font-medium text-foreground">
      <Icon className="h-4 w-4 text-primary flex-shrink-0" />
      <span>Card Title</span>
    </CardTitle>
  </CardHeader>
  <CardContent>
    <p className="text-sm text-muted-foreground">Card content</p>
  </CardContent>
</Card>
```

### New Grid Item Template

```tsx
<div className="p-4 rounded-lg bg-card/30 border border-border/30 hover:border-primary/20 hover:bg-card/40 transition-all duration-200 flex flex-col min-h-[240px]">
  <div className="flex justify-center mb-3">
    <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
      <Icon className="h-6 w-6 text-primary" />
    </div>
  </div>
  
  <div className="text-center mb-3 flex-1">
    <div className="font-medium text-foreground text-sm mb-2 break-words px-1">
      Item Title
    </div>
    <div className="text-xs text-muted-foreground line-clamp-2 px-1" title="Full description">
      Description text
    </div>
  </div>
  
  <div className="flex justify-center pt-2 border-t border-border/30">
    <Badge variant="outline" className="text-xs">
      Status
    </Badge>
  </div>
</div>
```

---

## Appendix C: Changelog

### Version 1.0.0 (October 27, 2025)
- Initial design system documentation
- Complete brand identity guidelines
- Comprehensive color system
- Typography standards
- Layout and spacing rules
- Component library patterns
- Icon system documentation
- Interactive state definitions
- Responsive design patterns
- Code standards and best practices
- Quality assurance checklist

---

## Appendix D: Resources

### Documentation Links
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Components](https://ui.shadcn.com)
- [Lucide React Icons](https://lucide.dev)
- [Radix UI Primitives](https://www.radix-ui.com)

### Internal References
- `DESIGN_CONSISTENCY_STANDARDS.md` - Original consistency guide
- `DATA-SURVEILLANCE-STYLING-GUIDE.md` - Page-specific styling reference
- `ICON-CONSISTENCY-VISUAL.md` - Icon mapping documentation
- `tailwind.config.js` - Tailwind configuration
- `frontend/src/styles/globals.css` - CSS custom properties

### Related Files
- `README.md` - Project overview
- `DEPLOYMENT-CHECKLIST.md` - Production deployment
- `SECURITY.md` - Security guidelines
- `CONTRIBUTING.md` - Contribution guidelines

---

## Appendix E: Contact & Support

**Product:** SentryTemp  
**Company:** SentryTemp Studio  
**Location:** Bern, Switzerland  
**Version:** 1.0.0  
**Last Updated:** October 27, 2025

For questions about this design system:
- Review existing documentation first
- Check component examples in codebase
- Reference this master design system document

For design system updates:
- Document proposed changes
- Get team approval
- Update this file
- Apply changes consistently across application
- Test thoroughly

---

**END OF DESIGN SYSTEM MASTER DOCUMENT**

âœ… Complete and comprehensive design system documentation  
âœ… Ready for reference and implementation  
âœ… Maintains consistency across entire application



