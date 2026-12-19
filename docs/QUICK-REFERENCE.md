# SentryTemp - Quick Reference Card

**Version:** 3.0.0  
**Updated:** October 27, 2025

---

## 🚀 Quick Start Commands

```bash
# Start Application (Automatic)
START-TEST.bat              # Windows
./start-production.sh       # Linux/Mac

# Start Application (Manual)
cd backend && npm start    # Terminal 1
cd frontend && npm start   # Terminal 2

# Access Application
Frontend: http://localhost:3000
Backend:  http://localhost:5003
First run: create your admin account on the welcome screen (no default password)
```

---

## 📁 Project Structure

```
SentryTemp/
├── frontend/src/
│   ├── components/
│   │   ├── ui/           # Reusable UI components (Button, Card, etc.)
│   │   ├── pages/        # Page components (Dashboard, Threats, etc.)
│   │   ├── layout/       # Sidebar, Header
│   │   └── icons/        # Custom icons
│   ├── services/         # API integration
│   └── types/            # TypeScript types
│
├── backend/src/
│   ├── routes/           # API endpoints
│   ├── middleware/       # Auth, validation
│   └── services/         # Business logic
│
└── docs/                 # Documentation
    ├── COMPLETE-TUTORIAL.md      # Full tutorial
    ├── DESIGN-SYSTEM-MASTER.md   # Design guide
    └── QUICKSTART.md             # Quick setup
```

---

## 🎨 Component Quick Reference

### Button
```tsx
import { Button } from '../ui/Button';

<Button>Click Me</Button>
<Button variant="destructive">Delete</Button>
<Button variant="outline">Cancel</Button>
<Button size="sm">Small</Button>
```

### Card
```tsx
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';

<Card className="bg-card/50 border-border/30">
  <CardHeader>
    <CardTitle>Title</CardTitle>
  </CardHeader>
  <CardContent>Content</CardContent>
</Card>
```

### Badge
```tsx
import { Badge } from '../ui/Badge';

<Badge>Default</Badge>
<Badge variant="outline">Low</Badge>
<Badge variant="destructive">Critical</Badge>
```

### Tabs
```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/Tabs';

<Tabs value={activeTab} onValueChange={setActiveTab}>
  <TabsList className="grid w-full grid-cols-3">
    <TabsTrigger value="tab1">Tab 1</TabsTrigger>
    <TabsTrigger value="tab2">Tab 2</TabsTrigger>
    <TabsTrigger value="tab3">Tab 3</TabsTrigger>
  </TabsList>
  <TabsContent value="tab1">Content 1</TabsContent>
  <TabsContent value="tab2">Content 2</TabsContent>
</Tabs>
```

### Input
```tsx
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';

<Label htmlFor="email">Email</Label>
<Input id="email" type="email" />
```

### Dialog (Modal)
```tsx
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/Dialog';

<Dialog open={open} onOpenChange={setOpen}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Title</DialogTitle>
    </DialogHeader>
    <p>Content</p>
  </DialogContent>
</Dialog>
```

---

## 🎯 Page Template

```tsx
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Icon } from 'lucide-react';

export function MyPage() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="p-4 md:p-6 space-y-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center space-x-3">
          <Icon className="h-7 w-7 sm:h-8 sm:w-8 text-primary flex-shrink-0" />
          <div>
            <h2 className="text-xl sm:text-2xl font-bold">Page Title</h2>
            <span className="text-xs sm:text-sm text-muted-foreground">
              Description
            </span>
          </div>
        </div>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {/* Stat cards */}
      </div>

      {/* Main Content */}
      <Card className="bg-card/50 border-border/30">
        <CardHeader className="pb-3">
          <CardTitle>Section Title</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Content */}
        </CardContent>
      </Card>
    </div>
  );
}
```

---

## 🔌 API Integration

```tsx
import { authService } from '../services/authService';
import { dashboardService } from '../services/dashboardService';
import { threatsService } from '../services/threatsService';

// Authentication
await authService.login(email, password);
await authService.register(email, password, name);
authService.logout();
const isLoggedIn = authService.isAuthenticated();

// Dashboard Data
const stats = await dashboardService.getStats();

// Threats Data
const threats = await threatsService.getRecent();
const threat = await threatsService.getById(id);

// Custom API Call
import { apiService } from '../services/apiService';
const data = await apiService.get('/api/endpoint');
await apiService.post('/api/endpoint', { data });
```

---

## 🎨 Styling Patterns

### Layout
```tsx
className="p-4 md:p-6 space-y-4"        // Page container
className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4"
className="flex items-center space-x-2"
```

### Cards
```tsx
className="bg-card/50 border-border/30"  // Standard card
className="hover:border-primary/20 hover:bg-card/40 transition-all"
```

### Typography
```tsx
className="text-xl sm:text-2xl font-bold"    // Page title
className="text-sm font-medium"              // Card title
className="text-xs text-muted-foreground"    // Meta text
```

### Colors
```tsx
className="text-primary"           // Cyber-green
className="text-destructive"       // Red (errors)
className="text-foreground"        // Primary text
className="text-muted-foreground"  // Secondary text
className="bg-primary"             // Cyber-green bg
className="bg-card"                // Card background
```

### Icons
```tsx
className="h-4 w-4 text-primary flex-shrink-0"    // Button/card icons
className="h-6 w-6 text-primary"                  // Grid item icons
className="h-7 w-7 sm:h-8 sm:w-8 text-primary"    // Page header icons
```

### Status Indicators
```tsx
<div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
```

---

## 🚨 Common Tasks

### Add New Page
1. Create: `frontend/src/components/pages/MyPage.tsx`
2. Add route in `App.tsx`
3. Add navigation item in `Sidebar.tsx`

### Add Statistics Card
```tsx
<Card className="bg-card/50 border-border/30 hover:border-primary/20 transition-colors">
  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
    <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
      Label
    </CardTitle>
    <Icon className="h-4 w-4 text-primary" />
  </CardHeader>
  <CardContent>
    <div className="text-xl sm:text-2xl font-bold">{value}</div>
    <div className="text-xs text-primary">{change}</div>
  </CardContent>
</Card>
```

### Add Tab Section
```tsx
<TabsList className="grid w-full grid-cols-3 mb-4">
  <TabsTrigger value="tab1" className="px-3 py-2 text-xs sm:text-sm">
    Tab 1
  </TabsTrigger>
</TabsList>
<TabsContent value="tab1" className="space-y-4">
  {/* Content */}
</TabsContent>
```

### Add Data Table
```tsx
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';

<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Column 1</TableHead>
      <TableHead>Column 2</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {data.map(item => (
      <TableRow key={item.id}>
        <TableCell>{item.col1}</TableCell>
        <TableCell>{item.col2}</TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>
```

---

## 🐛 Debugging

### Check Application Status
```bash
# Check ports
netstat -ano | findstr ":3000 :5003"

# Kill process on port
npx kill-port 3000
npx kill-port 5003

# Check backend health
curl http://localhost:5003/health
```

### Common Issues

**Port already in use**
```bash
npx kill-port 3000 && npx kill-port 5003
```

**Module not found**
```bash
rm -rf node_modules package-lock.json
npm install
```

**API calls fail**
- Check backend is running: `http://localhost:5003/health`
- Check CORS configuration
- Check browser Network tab (F12)

**Styles not working**
- Restart dev server
- Clear browser cache (Ctrl+Shift+Del)

---

## 📦 Available Components

### UI Components (shadcn/ui)
```
Accordion     AlertDialog    Avatar        Badge
Breadcrumb    Button         Calendar      Card
Carousel      Chart          Checkbox      Collapsible
Command       ContextMenu    Dialog        Drawer
DropdownMenu  Form           HoverCard     Input
InputOtp      Label          Menubar       NavigationMenu
Pagination    Popover        Progress      RadioGroup
Resizable     ScrollArea     Select        Separator
Sheet         Skeleton       Slider        Switch
Table         Tabs           Textarea      Toggle
ToggleGroup   Tooltip
```

### Custom Components
```
LoadingSpinner    ErrorFallback     SentryTempLogo
ThreatAlert       Sidebar           Header
```

---

## 🎨 Color System

```css
/* Brand Colors */
--primary: #00ff88           /* Cyber-green */
--cyber-green: #10b981       /* Standard green */
--destructive: #ff4757       /* Danger red */
--warning: #ffa726           /* Warning orange */

/* Background */
--background: #0a0b0f        /* Page background */
--card: #0f1015              /* Card background */
--border: #2a2b30            /* Border color */

/* Text */
--foreground: #f0f0f0        /* Primary text */
--muted-foreground: #888888  /* Secondary text */
```

---

## 📱 Responsive Breakpoints

```css
sm: 640px   /* Small devices */
md: 768px   /* Medium devices */
lg: 1024px  /* Large devices */
xl: 1280px  /* Extra large */
```

---

## 🔐 Authentication

```tsx
// Login
await authService.login('you@example.com', 'your-password');

// Logout
authService.logout();

// Check auth status
const isLoggedIn = authService.isAuthenticated();

// Get current user
const user = authService.getCurrentUser();

// Protected Route
import { ProtectedRoute } from './ProtectedRoute';
<Route path="/dashboard" element={
  <ProtectedRoute><Dashboard /></ProtectedRoute>
} />
```

---

## 📚 Documentation

- **Full Tutorial**: `docs/COMPLETE-TUTORIAL.md`
- **Design System**: `docs/DESIGN-SYSTEM-MASTER.md`
- **Quick Start**: `docs/QUICKSTART.md`
- **Deployment**: `docs/DEPLOYMENT-CHECKLIST.md`
- **This Reference**: `docs/QUICK-REFERENCE.md`

---

## 🆘 Need Help?

1. Check the **Full Tutorial**: `docs/COMPLETE-TUTORIAL.md`
2. Review **Design System**: `docs/DESIGN-SYSTEM-MASTER.md`
3. Look at **existing pages** for examples
4. Check **browser console** for errors (F12)
5. Email: support@sentrytemp.studio

---

**SentryTemp** - Built by SentryTemp Studio 🚀



