# SentryTemp Enterprise Design System - Quick Reference

## ðŸš€ How to Use

### Import the design system:
```typescript
import { cardStyles, iconContainerStyles, spacing, presets } from '@/config/designSystem';
```

## ðŸ“¦ Available Style Categories

### 1. **Card Styles** (`cardStyles`)
```typescript
// Basic cards
className={cardStyles.base}           // Standard card
className={cardStyles.primary}        // Primary card with hover
className={cardStyles.interactive}    // Interactive card (most common)
className={cardStyles.item}           // Asset/item cards

// Headers
className={cardStyles.header}         // Card header padding
className={cardStyles.headerTitle}    // Card header title
```

### 2. **Icon Containers** (`iconContainerStyles`)
```typescript
className={iconContainerStyles.standard}  // Standard size
className={iconContainerStyles.small}     // Small size
className={iconContainerStyles.large}     // Large size
className={iconContainerStyles.primary}   // Primary color variant
```

### 3. **Spacing** (`spacing`)
```typescript
className={spacing.page}              // Page-level padding
className={spacing.section}           // Section spacing
className={spacing.cardGap}           // Card grid gaps
className={spacing.grid.cols3}        // 3-column grid
className={spacing.grid.cols4}        // 4-column grid
```

### 4. **Presets** (`presets`)
Ready-to-use component patterns:

```typescript
// Page header
<div className={presets.pageHeader.container}>
  <div className={presets.pageHeader.titleSection}>
    <Icon className={presets.pageHeader.icon} />
    <div>
      <h2 className={presets.pageHeader.title}>Title</h2>
      <span className={presets.pageHeader.subtitle}>Subtitle</span>
    </div>
  </div>
</div>

// Empty state
<div className={presets.emptyState.container}>
  <Icon className={presets.emptyState.icon} />
  <h3 className={presets.emptyState.title}>No data</h3>
  <p className={presets.emptyState.description}>Description</p>
</div>
```

## ðŸŽ¨ Badge Utility Functions

```typescript
import { getClassificationStyle, getSeverityStyle } from '@/config/designSystem';

// Use in badges
<Badge className={getClassificationStyle(asset.classification)}>
  {asset.classification}
</Badge>

<Badge className={getSeverityStyle(threat.severity)}>
  {threat.severity}
</Badge>
```

## âš¡ Making Global Changes

Want to update all card borders? Just edit ONE line in `designSystem.ts`:

```typescript
// Before
primary: 'bg-card/50 border border-border/30 ...'

// After  
primary: 'bg-card/50 border-2 border-primary/50 ...'
```

Every component using `cardStyles.primary` will update instantly!

## ðŸ“ Example: Before & After

### âŒ Before (Hard to maintain)
```typescript
<Card className="bg-card/50 border border-border/30 hover:border-primary/20 transition-colors">
```

### âœ… After (Easy to maintain)
```typescript
<Card className={cardStyles.primary}>
```

## ðŸŽ¯ Common Patterns

### Stat Card (Dashboard metrics)
```typescript
<Card className={statCardStyles.container}>
  <CardHeader className={statCardStyles.header}>
    <CardTitle className={statCardStyles.title}>Title</CardTitle>
    <div className={statCardStyles.icon}><Icon /></div>
  </CardHeader>
  <CardContent>
    <div className={statCardStyles.value}>1,247</div>
    <div className={statCardStyles.change}>+12%</div>
  </CardContent>
</Card>
```

### Asset Card
```typescript
<div className={cardStyles.item}>
  <div className="flex justify-center mb-3">
    <div className={iconContainerStyles.standard}>
      <FileText className="h-6 w-6 text-primary" />
    </div>
  </div>
  {/* Content */}
</div>
```

## ðŸ”§ Quick Updates Cheat Sheet

| What to Change | Where to Look |
|----------------|---------------|
| All card borders | `cardStyles.primary` |
| All icon containers | `iconContainerStyles.standard` |
| Page spacing | `spacing.page` |
| Grid gaps | `spacing.cardGap` |
| Badge colors | `badgeStyles.*` |
| Tab styling | `tabStyles.*` |

---

**Pro Tip**: Keep this file open when working on the UI for instant reference!


