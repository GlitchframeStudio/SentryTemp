# SentryTemp - Complete Tutorial & Component Guide

**Version:** 3.0.0  
**Last Updated:** October 27, 2025  
**By:** SentryTemp Studio, Bern, Switzerland

---

## 📚 Table of Contents

1. [Getting Started](#1-getting-started)
2. [Application Setup](#2-application-setup)
3. [Understanding the Architecture](#3-understanding-the-architecture)
4. [Component Library Guide](#4-component-library-guide)
5. [Building Your First Page](#5-building-your-first-page)
6. [Working with Existing Pages](#6-working-with-existing-pages)
7. [API Integration](#7-api-integration)
8. [Authentication System](#8-authentication-system)
9. [Styling & Theming](#9-styling--theming)
10. [Testing & Debugging](#10-testing--debugging)
11. [Deployment Guide](#11-deployment-guide)
12. [Troubleshooting](#12-troubleshooting)

---

## 1. Getting Started

### 1.1 What is SentryTemp?

SentryTemp is a **comprehensive cybersecurity monitoring platform** designed for enterprise environments. It provides:

- 🛡️ Real-time threat detection and monitoring
- 🌐 Network security visualization
- 🔒 Data loss prevention (DLP)
- 📊 Security analytics and reporting
- ⚡ Live monitoring with WebSocket updates

### 1.2 Prerequisites

Before you begin, make sure you have:

```bash
✅ Node.js 18+ (check: node --version)
✅ npm 9+ (check: npm --version)
✅ PostgreSQL 12+ (optional - app works with mock data)
✅ Git (check: git --version)
✅ Code Editor (VS Code recommended)
```

### 1.3 Project Structure Overview

```
SentryTemp/
├── 📁 frontend/                 # React + TypeScript Application
│   ├── src/
│   │   ├── components/         # All React components
│   │   │   ├── ui/            # Reusable UI components (shadcn/ui)
│   │   │   ├── pages/         # Page components
│   │   │   ├── layout/        # Layout components (Sidebar, Header)
│   │   │   ├── auth/          # Authentication components
│   │   │   ├── icons/         # Custom icon components
│   │   │   └── ...            # Other feature components
│   │   ├── services/          # API service layer
│   │   ├── contexts/          # React context providers
│   │   ├── hooks/             # Custom React hooks
│   │   ├── types/             # TypeScript type definitions
│   │   └── styles/            # Global styles
│   └── public/                # Static assets (logo, favicon)
│
├── 📁 backend/                  # Node.js + Express API
│   ├── src/
│   │   ├── routes/            # API route handlers
│   │   ├── middleware/        # Express middleware
│   │   ├── services/          # Business logic
│   │   ├── models/            # Data models
│   │   └── config/            # Configuration files
│   └── server.js              # Entry point
│
├── 📁 database/                 # Database setup scripts
├── 📁 docs/                     # Documentation
│   ├── DESIGN-SYSTEM-MASTER.md # Complete design system
│   ├── QUICKSTART.md          # Quick start guide
│   ├── DEPLOYMENT-CHECKLIST.md # Production deployment
│   └── COMPLETE-TUTORIAL.md   # This file!
│
└── 🔧 Configuration Files
    ├── docker-compose.yml     # Docker setup
    ├── package.json           # Root package configuration
    ├── start-app.bat         # Windows startup script
    └── start-app.sh          # Linux/Mac startup script
```

---

## 2. Application Setup

### 2.1 Quick Setup (5 Minutes)

#### Step 1: Get the Code

```bash
# Navigate to the project directory
cd "C:\Path\To\SentryTemp"
```

#### Step 2: Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

#### Step 3: Start the Application

**Option A: Using Startup Scripts (Recommended)**

```bash
# Windows
start-app.bat

# Linux/Mac
./start-app.sh
```

**Option B: Manual Start**

```bash
# Terminal 1: Start Backend
cd backend
npm start

# Terminal 2: Start Frontend
cd frontend
npm start
```

#### Step 4: Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5003
- **First run**: create your admin account on the welcome screen (there is no default password)

### 2.2 Environment Configuration

The app works out-of-the-box with mock data, but you can configure it:

#### Backend Configuration (`.env`)

```bash
# Server Configuration
PORT=5003
NODE_ENV=development

# Database (Optional - app works without)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sentrytemp
DB_USER=postgres
DB_PASSWORD=your_password

# Authentication
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=24h

# CORS
ALLOWED_ORIGINS=http://localhost:3000
```

#### Frontend Configuration

No configuration needed! The frontend automatically connects to:
- Backend: `http://localhost:5003`
- WebSocket: `ws://localhost:5003`

---

## 3. Understanding the Architecture

### 3.1 Technology Stack

#### Frontend
- **React 18** - UI library
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - Component library
- **Lucide React** - Icon library
- **Framer Motion** - Animations

#### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **PostgreSQL** - Database (optional)
- **WebSocket** - Real-time updates
- **JWT** - Authentication

### 3.2 Application Flow

```
User Browser
    ↓
[Frontend React App]
    ├── UI Components (shadcn/ui)
    ├── Page Components
    └── API Service Layer
         ↓
    [HTTP/WebSocket]
         ↓
[Backend Express API]
    ├── Authentication Middleware
    ├── Route Handlers
    ├── Business Logic Services
    └── Database Layer (optional)
```

### 3.3 Data Flow Example

**Scenario**: User logs in and views the dashboard

1. **User Action**: Enters credentials and clicks "Login"
2. **Frontend**: `LoginForm.tsx` sends credentials to API
3. **API Call**: `authService.login()` → `POST /api/auth/login`
4. **Backend**: Validates credentials, generates JWT token
5. **Response**: Returns token + user data
6. **Frontend**: Stores token, redirects to dashboard
7. **Dashboard**: Loads and displays security metrics
8. **WebSocket**: Establishes connection for real-time updates

---

## 4. Component Library Guide

### 4.1 Available Components

#### UI Components (shadcn/ui based)

All components are in `frontend/src/components/ui/`

| Component | File | Usage |
|-----------|------|-------|
| Button | `Button.tsx` | Clickable actions |
| Card | `Card.tsx` | Container for content |
| Badge | `Badge.tsx` | Status indicators |
| Tabs | `Tabs.tsx` | Tab navigation |
| Input | `Input.tsx` | Form inputs |
| Select | `Select.tsx` | Dropdowns |
| Dialog | `Dialog.tsx` | Modal dialogs |
| Alert | `Alert.tsx` | Alert messages |
| Table | `Table.tsx` | Data tables |
| Progress | `Progress.tsx` | Progress bars |
| Skeleton | `Skeleton.tsx` | Loading placeholders |
| Tooltip | `Tooltip.tsx` | Hover tooltips |

#### Custom Components

| Component | Location | Purpose |
|-----------|----------|---------|
| Sidebar | `layout/Sidebar.tsx` | Main navigation |
| Header | `layout/Header.tsx` | Top header bar |
| ThreatAlert | `icons/ThreatAlert.tsx` | Custom security icon |
| LoadingSpinner | `ui/LoadingSpinner.tsx` | Loading indicator |
| ErrorFallback | `ui/ErrorFallback.tsx` | Error boundaries |

### 4.2 Component Usage Examples

#### 4.2.1 Button Component

```tsx
import { Button } from '../components/ui/Button';

// Primary button (default)
<Button onClick={handleClick}>
  Click Me
</Button>

// Button with icon
<Button>
  <Icon className="h-4 w-4" />
  Save Changes
</Button>

// Button variants
<Button variant="default">Primary</Button>
<Button variant="destructive">Delete</Button>
<Button variant="outline">Cancel</Button>
<Button variant="ghost">Ghost</Button>

// Button sizes
<Button size="sm">Small</Button>
<Button size="default">Default</Button>
<Button size="lg">Large</Button>
<Button size="icon"><Icon /></Button>

// Disabled state
<Button disabled>Disabled</Button>
```

#### 4.2.2 Card Component

```tsx
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';

// Basic card
<Card className="bg-card/50 border-border/30">
  <CardHeader className="pb-3">
    <CardTitle className="flex items-center space-x-2 text-sm font-medium">
      <Icon className="h-4 w-4 text-primary flex-shrink-0" />
      <span>Card Title</span>
    </CardTitle>
  </CardHeader>
  <CardContent>
    <p className="text-sm text-muted-foreground">
      Card content goes here
    </p>
  </CardContent>
</Card>

// Statistics card
<Card className="bg-card/50 border-border/30 hover:border-primary/20 transition-colors">
  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
    <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
      Total Threats
    </CardTitle>
    <div className="text-primary">
      <Icon className="h-4 w-4" />
    </div>
  </CardHeader>
  <CardContent>
    <div className="text-xl sm:text-2xl font-bold text-foreground">
      1,234
    </div>
    <div className="text-xs text-primary">
      +12% from yesterday
    </div>
  </CardContent>
</Card>
```

#### 4.2.3 Badge Component

```tsx
import { Badge } from '../components/ui/Badge';

// Badge variants
<Badge variant="default">Active</Badge>
<Badge variant="outline">Low</Badge>
<Badge variant="secondary">Medium</Badge>
<Badge variant="destructive">Critical</Badge>

// Badge with icon
<Badge variant="outline" className="text-xs">
  <Icon className="h-3 w-3" />
  Status
</Badge>

// Custom colored badge
<Badge className="bg-amber-500/10 border-amber-500/20 text-amber-500 text-xs">
  Warning
</Badge>
```

#### 4.2.4 Tabs Component

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs';
import { useState } from 'react';

function MyPage() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      {/* Tab navigation */}
      <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 mb-4">
        <TabsTrigger value="overview" className="px-3 py-2 text-xs sm:text-sm">
          Overview
        </TabsTrigger>
        <TabsTrigger value="details" className="px-3 py-2 text-xs sm:text-sm">
          Details
        </TabsTrigger>
        <TabsTrigger value="history" className="px-3 py-2 text-xs sm:text-sm">
          History
        </TabsTrigger>
        <TabsTrigger value="settings" className="px-3 py-2 text-xs sm:text-sm">
          Settings
        </TabsTrigger>
      </TabsList>
      
      {/* Tab content */}
      <TabsContent value="overview" className="space-y-4">
        <div>Overview content...</div>
      </TabsContent>
      
      <TabsContent value="details" className="space-y-4">
        <div>Details content...</div>
      </TabsContent>
      
      <TabsContent value="history" className="space-y-4">
        <div>History content...</div>
      </TabsContent>
      
      <TabsContent value="settings" className="space-y-4">
        <div>Settings content...</div>
      </TabsContent>
    </Tabs>
  );
}
```

#### 4.2.5 Input Component

```tsx
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';

// Basic input
<Input type="text" placeholder="Enter text..." />

// Input with label
<div>
  <Label htmlFor="email">Email</Label>
  <Input 
    id="email" 
    type="email" 
    placeholder="you@example.com"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
  />
</div>

// Password input
<Input type="password" placeholder="Enter password" />

// Disabled input
<Input disabled placeholder="Disabled input" />
```

#### 4.2.6 Dialog (Modal) Component

```tsx
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/Dialog';
import { Button } from '../components/ui/Button';
import { useState } from 'react';

function MyComponent() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        Open Dialog
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you sure?</DialogTitle>
            <DialogDescription>
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end space-x-2 mt-4">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirm}>
              Confirm
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
```

---

## 5. Building Your First Page

### 5.1 Page Template

Let's create a new page called "Alerts Management"

**Step 1: Create the Page File**

Create: `frontend/src/components/pages/AlertsManagement.tsx`

```tsx
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/Tabs';
import { AlertTriangle, Bell, CheckCircle } from 'lucide-react';

export function AlertsManagement() {
  const [activeTab, setActiveTab] = useState('active');

  return (
    <div className="p-4 md:p-6 space-y-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center space-x-3">
          <Bell className="h-7 w-7 sm:h-8 sm:w-8 text-primary flex-shrink-0" />
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">
              Alerts Management
            </h2>
            <span className="text-xs sm:text-sm text-muted-foreground">
              Monitor and manage security alerts
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <div className="h-2 w-2 rounded-full bg-primary animate-pulse"></div>
          <span className="text-xs sm:text-sm text-muted-foreground">
            15 Active Alerts
          </span>
        </div>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <Card className="bg-card/50 border-border/30 hover:border-primary/20 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
              Active Alerts
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold text-foreground">15</div>
            <div className="text-xs text-primary">+3 today</div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/30 hover:border-primary/20 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
              Critical
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold text-foreground">5</div>
            <div className="text-xs text-destructive">Immediate attention</div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/30 hover:border-primary/20 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
              Resolved Today
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold text-foreground">28</div>
            <div className="text-xs text-primary">+12 from yesterday</div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/30 hover:border-primary/20 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
              Avg Response Time
            </CardTitle>
            <Bell className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold text-foreground">8m</div>
            <div className="text-xs text-primary">-2m from yesterday</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs Section */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 mb-4">
          <TabsTrigger value="active" className="px-3 py-2 text-xs sm:text-sm">
            Active
          </TabsTrigger>
          <TabsTrigger value="resolved" className="px-3 py-2 text-xs sm:text-sm">
            Resolved
          </TabsTrigger>
          <TabsTrigger value="archived" className="px-3 py-2 text-xs sm:text-sm">
            Archived
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          <Card className="bg-card/50 border-border/30">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center space-x-2 text-sm font-medium">
                <AlertTriangle className="h-4 w-4 text-primary flex-shrink-0" />
                <span>Active Alerts (15)</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div 
                  key={i}
                  className="p-4 rounded-lg bg-card/30 border border-border/30 hover:border-primary/20 hover:bg-card/40 transition-all duration-200"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <Badge variant="destructive" className="text-xs">
                          Critical
                        </Badge>
                        <span className="text-sm font-medium text-foreground">
                          Suspicious Login Attempt
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">
                        Multiple failed login attempts detected from IP 192.168.1.{i}
                      </p>
                      <div className="text-xs text-muted-foreground">
                        2 minutes ago
                      </div>
                    </div>
                    <Button size="sm" variant="outline">
                      Investigate
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="resolved" className="space-y-4">
          <Card className="bg-card/50 border-border/30">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center space-x-2 text-sm font-medium">
                <CheckCircle className="h-4 w-4 text-primary flex-shrink-0" />
                <span>Resolved Alerts</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                28 alerts resolved today
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="archived" className="space-y-4">
          <Card className="bg-card/50 border-border/30">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center space-x-2 text-sm font-medium">
                <Bell className="h-4 w-4 text-primary flex-shrink-0" />
                <span>Archived Alerts</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Archive history available here
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
```

**Step 2: Add Route to App**

Edit: `frontend/src/App.tsx`

```tsx
import { AlertsManagement } from './components/pages/AlertsManagement';

// Inside your Routes
<Route path="/alerts" element={<AlertsManagement />} />
```

**Step 3: Add to Navigation**

Edit: `frontend/src/components/layout/Sidebar.tsx`

```tsx
import { Bell } from 'lucide-react';

// In navigation items array
{
  name: 'Alerts',
  href: '/alerts',
  icon: Bell,
  isCustomIcon: false
}
```

### 5.2 Key Patterns Explained

#### Pattern 1: Page Container
```tsx
<div className="p-4 md:p-6 space-y-4">
```
- `p-4`: 16px padding on mobile
- `md:p-6`: 24px padding on desktop
- `space-y-4`: 16px spacing between sections

#### Pattern 2: Responsive Header
```tsx
<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
```
- Stacks vertically on mobile
- Horizontal layout on desktop
- Consistent spacing with `gap-3`

#### Pattern 3: Statistics Grid
```tsx
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
```
- 1 column on mobile
- 2 columns on tablets
- 4 columns on desktop

#### Pattern 4: Hover Effects
```tsx
className="hover:border-primary/20 hover:bg-card/40 transition-all duration-200"
```
- Border lights up on hover
- Background lightens slightly
- Smooth 200ms transition

---

## 6. Working with Existing Pages

### 6.1 Page Locations

All pages are in: `frontend/src/components/pages/`

| Page | File | Route |
|------|------|-------|
| Dashboard | `Dashboard.tsx` | `/` |
| Threat Monitor | `ThreatMonitor.tsx` | `/threats` |
| Network Monitor | `NetworkMonitor.tsx` | `/network` |
| Data Surveillance | `DataSurveillance.tsx` | `/data-surveillance` |
| Data Loss Prevention | `DataLossPrevention.tsx` | `/dlp` |
| Asset Manager | `AssetManager.tsx` | `/assets` |
| Security Logs | `SecurityLogs.tsx` | `/logs` |
| Settings | `Settings.tsx` | `/settings` |

### 6.2 Common Modifications

#### 6.2.1 Adding a New Statistic Card

```tsx
<Card className="bg-card/50 border-border/30 hover:border-primary/20 transition-colors">
  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
    <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
      Your Metric Name
    </CardTitle>
    <YourIcon className="h-4 w-4 text-primary" />
  </CardHeader>
  <CardContent>
    <div className="text-xl sm:text-2xl font-bold text-foreground">
      {yourValue}
    </div>
    <div className="text-xs text-primary">
      {yourChange}
    </div>
  </CardContent>
</Card>
```

#### 6.2.2 Adding a New Tab

```tsx
// In TabsList
<TabsTrigger value="new-tab" className="px-3 py-2 text-xs sm:text-sm">
  New Tab
</TabsTrigger>

// Add corresponding TabsContent
<TabsContent value="new-tab" className="space-y-4">
  {/* Your tab content */}
</TabsContent>
```

#### 6.2.3 Adding Data Tables

```tsx
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';

<Card className="bg-card/50 border-border/30">
  <CardHeader className="pb-3">
    <CardTitle>Data Table</CardTitle>
  </CardHeader>
  <CardContent>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Column 1</TableHead>
          <TableHead>Column 2</TableHead>
          <TableHead>Column 3</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((item) => (
          <TableRow key={item.id}>
            <TableCell>{item.col1}</TableCell>
            <TableCell>{item.col2}</TableCell>
            <TableCell>{item.col3}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </CardContent>
</Card>
```

---

## 7. API Integration

### 7.1 API Service Layer

All API calls go through: `frontend/src/services/`

#### 7.1.1 Auth Service

Location: `frontend/src/services/authService.ts`

```tsx
import { authService } from '../services/authService';

// Login
const handleLogin = async () => {
  try {
    const response = await authService.login(email, password);
    console.log('Logged in:', response.user);
  } catch (error) {
    console.error('Login failed:', error);
  }
};

// Register
const handleRegister = async () => {
  try {
    const response = await authService.register(email, password, name);
    console.log('Registered:', response.user);
  } catch (error) {
    console.error('Registration failed:', error);
  }
};

// Logout
const handleLogout = () => {
  authService.logout();
};

// Check if logged in
const isLoggedIn = authService.isAuthenticated();

// Get current user
const currentUser = authService.getCurrentUser();
```

#### 7.1.2 Dashboard Service

Location: `frontend/src/services/dashboardService.ts`

```tsx
import { dashboardService } from '../services/dashboardService';

// Get dashboard statistics
const loadStats = async () => {
  try {
    const stats = await dashboardService.getStats();
    setStatistics(stats);
  } catch (error) {
    console.error('Failed to load stats:', error);
  }
};
```

#### 7.1.3 Threats Service

```tsx
import { threatsService } from '../services/threatsService';

// Get recent threats
const loadThreats = async () => {
  try {
    const threats = await threatsService.getRecent();
    setThreats(threats);
  } catch (error) {
    console.error('Failed to load threats:', error);
  }
};

// Get threat by ID
const loadThreatDetails = async (id: string) => {
  try {
    const threat = await threatsService.getById(id);
    setThreatDetails(threat);
  } catch (error) {
    console.error('Failed to load threat:', error);
  }
};
```

### 7.2 Making Custom API Calls

#### 7.2.1 GET Request

```tsx
import { apiService } from '../services/apiService';

const fetchData = async () => {
  try {
    const response = await apiService.get('/api/your-endpoint');
    console.log(response.data);
  } catch (error) {
    console.error('Error:', error);
  }
};
```

#### 7.2.2 POST Request

```tsx
import { apiService } from '../services/apiService';

const sendData = async () => {
  try {
    const response = await apiService.post('/api/your-endpoint', {
      key: 'value',
      another: 'data'
    });
    console.log(response.data);
  } catch (error) {
    console.error('Error:', error);
  }
};
```

#### 7.2.3 With Loading State

```tsx
import { useState } from 'react';
import { apiService } from '../services/apiService';

function MyComponent() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiService.get('/api/endpoint');
      setData(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <div>Error: {error}</div>;
  if (!data) return <div>No data</div>;

  return <div>{/* Render data */}</div>;
}
```

### 7.3 WebSocket Integration

```tsx
import { useEffect, useState } from 'react';

function RealTimeComponent() {
  const [liveData, setLiveData] = useState([]);

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:5003');

    ws.onopen = () => {
      console.log('WebSocket connected');
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setLiveData(prev => [...prev, data]);
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
    };

    // Cleanup
    return () => {
      ws.close();
    };
  }, []);

  return (
    <div>
      {liveData.map((item, index) => (
        <div key={index}>{item.message}</div>
      ))}
    </div>
  );
}
```

---

## 8. Authentication System

### 8.1 How Authentication Works

```
1. User enters credentials
   ↓
2. Frontend sends POST /api/auth/login
   ↓
3. Backend validates credentials
   ↓
4. Backend generates JWT token
   ↓
5. Frontend receives token + user data
   ↓
6. Token stored in localStorage
   ↓
7. Token included in all subsequent requests
```

### 8.2 Login Component

```tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';
import { authService } from '../../services/authService';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await authService.login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>

      {error && (
        <div className="text-sm text-destructive">{error}</div>
      )}

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? 'Logging in...' : 'Login'}
      </Button>
    </form>
  );
}
```

### 8.3 Protected Routes

```tsx
import { Navigate } from 'react-router-dom';
import { authService } from '../services/authService';

export function ProtectedRoute({ children }) {
  if (!authService.isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// Usage in App.tsx
<Route 
  path="/dashboard" 
  element={
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  } 
/>
```

### 8.4 Test Accounts

There are no built-in accounts. Create your admin on first run, then add test users from the Admin panel. With `SEED_DEMO_DATA=true` the database also contains demo accounts, but their sign-in is disabled.

---

## 9. Styling & Theming

### 9.1 Tailwind CSS Basics

```tsx
// Spacing
className="p-4"          // padding: 16px
className="m-2"          // margin: 8px
className="space-y-4"    // gap between children: 16px

// Colors
className="bg-primary"   // Cyber-green background
className="text-foreground" // Primary text color
className="border-border"   // Border color

// Sizing
className="w-full"       // width: 100%
className="h-4"          // height: 16px

// Flexbox
className="flex items-center justify-between"

// Grid
className="grid grid-cols-2 gap-4"

// Typography
className="text-sm"      // font-size: 14px
className="font-bold"    // font-weight: 700

// Hover/Focus
className="hover:bg-primary/20"
className="focus:ring-2"
```

### 9.2 Design System Colors

```tsx
// ✅ Use design system variables
className="bg-primary text-primary-foreground"
className="bg-card border-border"
className="text-muted-foreground"

// ❌ Don't use hardcoded colors
className="bg-[#00ff88]"
```

### 9.3 Responsive Design

```tsx
// Mobile-first approach
className="text-sm sm:text-base lg:text-lg"
className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
className="p-4 md:p-6"

// Breakpoints:
// sm: 640px
// md: 768px
// lg: 1024px
// xl: 1280px
```

### 9.4 Common Class Patterns

#### Card Styling
```tsx
className="bg-card/50 border-border/30 hover:border-primary/20 transition-colors"
```

#### Button Padding
```tsx
className="px-3 py-2 text-xs sm:text-sm"
```

#### Icon Sizing
```tsx
className="h-4 w-4 text-primary flex-shrink-0"
```

#### Status Dot
```tsx
className="h-2 w-2 rounded-full bg-primary animate-pulse"
```

---

## 10. Testing & Debugging

### 10.1 Running the Application

```bash
# Terminal 1: Backend
cd backend
npm start

# Terminal 2: Frontend
cd frontend
npm start

# Or use startup script
./start-app.sh  # Linux/Mac
start-app.bat   # Windows
```

### 10.2 Checking Application Status

```bash
# Check if ports are in use
netstat -ano | findstr ":3000 :5003"

# Check running processes
tasklist | findstr "node"

# Kill process by port (Windows)
npx kill-port 3000
npx kill-port 5003
```

### 10.3 Common Debugging Tools

#### Browser DevTools

```javascript
// Console debugging
console.log('Debug:', data);
console.error('Error:', error);
console.table(arrayData);

// React DevTools
// Install: React Developer Tools extension
// Access: F12 → React tab
```

#### Network Requests

```
1. Open DevTools (F12)
2. Go to Network tab
3. Filter: XHR/Fetch
4. Watch API calls in real-time
```

### 10.4 Common Issues & Solutions

#### Issue: "Port already in use"
```bash
# Kill process on port
npx kill-port 3000
npx kill-port 5003
```

#### Issue: "Module not found"
```bash
# Reinstall dependencies
cd frontend
rm -rf node_modules package-lock.json
npm install
```

#### Issue: "CORS error"
```javascript
// Backend: Check CORS configuration in server.js
// Should allow: http://localhost:3000
```

#### Issue: "401 Unauthorized"
```javascript
// Check if token is present
console.log(localStorage.getItem('token'));

// Re-login if needed
```

---

## 11. Deployment Guide

### 11.1 Pre-Deployment Checklist

```
✅ Change default credentials
✅ Set secure JWT_SECRET
✅ Configure database connection
✅ Set NODE_ENV=production
✅ Build frontend for production
✅ Configure HTTPS
✅ Set up firewall rules
✅ Configure backup strategy
```

### 11.2 Building for Production

#### Frontend Build
```bash
cd frontend
npm run build

# Output: frontend/build/
```

#### Backend Production Mode
```bash
cd backend
NODE_ENV=production npm start
```

### 11.3 Docker Deployment

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild after changes
docker-compose up -d --build
```

### 11.4 Environment Variables

```bash
# Production .env
NODE_ENV=production
PORT=5003
DB_HOST=your-database-host
DB_NAME=sentrytemp_production
JWT_SECRET=very-long-secure-secret-key-here
ALLOWED_ORIGINS=https://yourdomain.com
```

---

## 12. Troubleshooting

### 12.1 Installation Issues

#### Problem: npm install fails
```bash
# Solution 1: Clear cache
npm cache clean --force
npm install

# Solution 2: Update npm
npm install -g npm@latest

# Solution 3: Delete and reinstall
rm -rf node_modules package-lock.json
npm install
```

### 12.2 Runtime Issues

#### Problem: Blank page after npm start
```bash
# Check console for errors (F12)
# Common causes:
1. Syntax error in code
2. Missing import
3. Wrong component name
```

#### Problem: API calls fail
```bash
# Check:
1. Backend is running (http://localhost:5003/health)
2. CORS is configured
3. Token is valid
4. Network tab in DevTools
```

#### Problem: Styles not applying
```bash
# Restart development server
# Clear browser cache (Ctrl+Shift+Del)
# Check Tailwind config
```

### 12.3 Performance Issues

#### Problem: Slow loading
```bash
# Solutions:
1. Check Network tab for slow requests
2. Optimize images
3. Use React.memo for expensive components
4. Implement pagination for large lists
```

### 12.4 Getting Help

- **Documentation**: Check `/docs` folder
- **Design System**: `docs/DESIGN-SYSTEM-MASTER.md`
- **API Docs**: Backend route files in `backend/src/routes/`
- **Component Examples**: `docs/COMPLETE-TUTORIAL.md` (this file)

---

## 🎓 Next Steps

Now that you understand the basics, try:

1. ✅ **Create a new page** using the template
2. ✅ **Modify an existing page** (add a card or tab)
3. ✅ **Make an API call** from a component
4. ✅ **Add a new navigation item**
5. ✅ **Customize the color scheme** (if needed)
6. ✅ **Build a new feature** end-to-end

---

## 📞 Support

**Questions? Issues? Ideas?**

- Email: support@sentrytemp.studio
- GitHub: Create an issue
- Documentation: Check `/docs` folder

---

**SentryTemp** - Built with ❤️ by SentryTemp Studio, Bern, Switzerland

*Last Updated: October 27, 2025*



