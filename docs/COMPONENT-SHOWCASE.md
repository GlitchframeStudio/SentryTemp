# SentryTemp - Component Showcase

**All Available Components with Code Examples**

---

## ðŸ“¦ Complete Component List

### Location: `frontend/src/components/ui/`

Total: **48 Components** + Custom Icons and Layouts

---

## 1. Button Component

**File**: `Button.tsx`  
**Import**: `import { Button } from '../ui/Button';`

### Variants

```tsx
// Primary (default)
<Button>Primary Action</Button>

// Destructive (red)
<Button variant="destructive">Delete</Button>

// Outline
<Button variant="outline">Cancel</Button>

// Ghost (subtle)
<Button variant="ghost">Ghost Button</Button>

// Link style
<Button variant="link">Link Button</Button>

// Secondary
<Button variant="secondary">Secondary</Button>
```

### Sizes

```tsx
<Button size="sm">Small</Button>
<Button size="default">Default</Button>
<Button size="lg">Large</Button>
<Button size="icon"><Icon className="h-4 w-4" /></Button>
```

### With Icons

```tsx
import { Save, Trash } from 'lucide-react';

<Button>
  <Save className="h-4 w-4" />
  Save Changes
</Button>

<Button variant="destructive">
  <Trash className="h-4 w-4" />
  Delete Item
</Button>
```

### States

```tsx
<Button disabled>Disabled</Button>
<Button className="w-full">Full Width</Button>
```

---

## 2. Card Component

**File**: `Card.tsx`  
**Import**: `import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../ui/Card';`

### Basic Card

```tsx
<Card>
  <CardHeader>
    <CardTitle>Card Title</CardTitle>
    <CardDescription>Card description goes here</CardDescription>
  </CardHeader>
  <CardContent>
    <p>Main card content</p>
  </CardContent>
  <CardFooter>
    <Button>Action</Button>
  </CardFooter>
</Card>
```

### Styled Card (SentryTemp Standard)

```tsx
<Card className="bg-card/50 border-border/30 hover:border-primary/20 transition-colors">
  <CardHeader className="pb-3">
    <CardTitle className="flex items-center space-x-2 text-sm font-medium">
      <Icon className="h-4 w-4 text-primary flex-shrink-0" />
      <span>Card Title</span>
    </CardTitle>
  </CardHeader>
  <CardContent>
    <p className="text-sm text-muted-foreground">Content</p>
  </CardContent>
</Card>
```

### Statistics Card

```tsx
<Card className="bg-card/50 border-border/30 hover:border-primary/20 transition-colors">
  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
    <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
      Total Users
    </CardTitle>
    <Users className="h-4 w-4 text-primary" />
  </CardHeader>
  <CardContent>
    <div className="text-xl sm:text-2xl font-bold text-foreground">2,543</div>
    <div className="text-xs text-primary">+12% from last month</div>
  </CardContent>
</Card>
```

---

## 3. Badge Component

**File**: `Badge.tsx`  
**Import**: `import { Badge } from '../ui/Badge';`

### Variants

```tsx
<Badge variant="default">Active</Badge>
<Badge variant="outline">Low Priority</Badge>
<Badge variant="secondary">Medium</Badge>
<Badge variant="destructive">Critical</Badge>
```

### With Icons

```tsx
import { CheckCircle, AlertTriangle } from 'lucide-react';

<Badge variant="default" className="text-xs">
  <CheckCircle className="h-3 w-3" />
  Verified
</Badge>

<Badge variant="destructive" className="text-xs">
  <AlertTriangle className="h-3 w-3" />
  High Risk
</Badge>
```

### Custom Colors

```tsx
<Badge className="bg-amber-500/10 border-amber-500/20 text-amber-500 text-xs">
  Warning
</Badge>

<Badge className="bg-blue-500/10 border-blue-500/20 text-blue-500 text-xs">
  Info
</Badge>
```

---

## 4. Tabs Component

**File**: `Tabs.tsx`  
**Import**: `import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/Tabs';`

### Full Example

```tsx
import { useState } from 'react';

function MyComponent() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 mb-4">
        <TabsTrigger value="overview" className="px-3 py-2 text-xs sm:text-sm">
          Overview
        </TabsTrigger>
        <TabsTrigger value="details" className="px-3 py-2 text-xs sm:text-sm">
          Details
        </TabsTrigger>
        <TabsTrigger value="activity" className="px-3 py-2 text-xs sm:text-sm">
          Activity
        </TabsTrigger>
        <TabsTrigger value="settings" className="px-3 py-2 text-xs sm:text-sm">
          Settings
        </TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Overview content...</p>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="details" className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Details content...</p>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
```

---

## 5. Input Component

**File**: `Input.tsx`  
**Import**: `import { Input } from '../ui/Input';`

### Text Input

```tsx
import { Label } from '../ui/Label';

<div className="space-y-2">
  <Label htmlFor="email">Email Address</Label>
  <Input 
    id="email"
    type="email" 
    placeholder="you@example.com"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
  />
</div>
```

### Password Input

```tsx
<div className="space-y-2">
  <Label htmlFor="password">Password</Label>
  <Input 
    id="password"
    type="password" 
    placeholder="Enter password"
  />
</div>
```

### Number Input

```tsx
<Input 
  type="number" 
  placeholder="Enter amount"
  min="0"
  max="100"
/>
```

### Disabled Input

```tsx
<Input disabled placeholder="Disabled input" />
```

### With Icon

```tsx
<div className="relative">
  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
  <Input className="pl-10" placeholder="Search..." />
</div>
```

---

## 6. Select Component

**File**: `Select.tsx`  
**Import**: `import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';`

### Basic Select

```tsx
<Select value={value} onValueChange={setValue}>
  <SelectTrigger className="w-full">
    <SelectValue placeholder="Select an option" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="option1">Option 1</SelectItem>
    <SelectItem value="option2">Option 2</SelectItem>
    <SelectItem value="option3">Option 3</SelectItem>
  </SelectContent>
</Select>
```

### With Label

```tsx
<div className="space-y-2">
  <Label>Select Priority</Label>
  <Select value={priority} onValueChange={setPriority}>
    <SelectTrigger>
      <SelectValue placeholder="Choose priority" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="low">Low Priority</SelectItem>
      <SelectItem value="medium">Medium Priority</SelectItem>
      <SelectItem value="high">High Priority</SelectItem>
      <SelectItem value="critical">Critical</SelectItem>
    </SelectContent>
  </Select>
</div>
```

---

## 7. Dialog (Modal) Component

**File**: `Dialog.tsx`  
**Import**: `import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/Dialog';`

### Confirmation Dialog

```tsx
import { useState } from 'react';
import { Button } from '../ui/Button';

function MyComponent() {
  const [open, setOpen] = useState(false);

  const handleConfirm = () => {
    // Your action here
    setOpen(false);
  };

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        Delete Item
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Are you absolutely sure?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete the item.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirm}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
```

### Form Dialog

```tsx
<Dialog open={open} onOpenChange={setOpen}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Add New User</DialogTitle>
      <DialogDescription>
        Enter user details below
      </DialogDescription>
    </DialogHeader>
    <div className="space-y-4 py-4">
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" placeholder="John Doe" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" placeholder="john@example.com" />
      </div>
    </div>
    <DialogFooter>
      <Button type="submit">Create User</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

---

## 8. Alert Component

**File**: `Alert.tsx`  
**Import**: `import { Alert, AlertDescription, AlertTitle } from '../ui/Alert';`

### Default Alert

```tsx
<Alert>
  <AlertCircle className="h-4 w-4" />
  <AlertTitle>Heads up!</AlertTitle>
  <AlertDescription>
    You can add components to your app using the CLI.
  </AlertDescription>
</Alert>
```

### Destructive Alert

```tsx
<Alert variant="destructive">
  <AlertTriangle className="h-4 w-4" />
  <AlertTitle>Error</AlertTitle>
  <AlertDescription>
    Your session has expired. Please log in again.
  </AlertDescription>
</Alert>
```

---

## 9. Table Component

**File**: `Table.tsx`  
**Import**: `import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';`

### Data Table

```tsx
const data = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User' },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'User' },
];

<Card>
  <CardHeader>
    <CardTitle>Users</CardTitle>
  </CardHeader>
  <CardContent>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Role</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((user) => (
          <TableRow key={user.id}>
            <TableCell className="font-medium">{user.name}</TableCell>
            <TableCell>{user.email}</TableCell>
            <TableCell>
              <Badge variant="outline">{user.role}</Badge>
            </TableCell>
            <TableCell className="text-right">
              <Button variant="ghost" size="sm">Edit</Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </CardContent>
</Card>
```

---

## 10. Tooltip Component

**File**: `Tooltip.tsx`  
**Import**: `import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/Tooltip';`

### Basic Tooltip

```tsx
<TooltipProvider>
  <Tooltip>
    <TooltipTrigger asChild>
      <Button variant="outline">Hover me</Button>
    </TooltipTrigger>
    <TooltipContent>
      <p>This is a tooltip</p>
    </TooltipContent>
  </Tooltip>
</TooltipProvider>
```

### Icon with Tooltip

```tsx
<TooltipProvider>
  <Tooltip>
    <TooltipTrigger asChild>
      <Button variant="ghost" size="icon">
        <Info className="h-4 w-4" />
      </Button>
    </TooltipTrigger>
    <TooltipContent>
      <p>More information</p>
    </TooltipContent>
  </Tooltip>
</TooltipProvider>
```

---

## 11. Progress Component

**File**: `Progress.tsx`  
**Import**: `import { Progress } from '../ui/Progress';`

### Basic Progress

```tsx
<Progress value={33} className="w-full" />
<Progress value={66} className="w-full" />
<Progress value={100} className="w-full" />
```

### With Label

```tsx
<div className="space-y-2">
  <div className="flex justify-between text-sm">
    <span>Loading...</span>
    <span>{progress}%</span>
  </div>
  <Progress value={progress} />
</div>
```

---

## 12. Switch Component

**File**: `Switch.tsx`  
**Import**: `import { Switch } from '../ui/Switch';`

### Basic Switch

```tsx
<Switch checked={enabled} onCheckedChange={setEnabled} />
```

### With Label

```tsx
<div className="flex items-center space-x-2">
  <Switch id="notifications" checked={enabled} onCheckedChange={setEnabled} />
  <Label htmlFor="notifications">Enable notifications</Label>
</div>
```

---

## 13. Checkbox Component

**File**: `Checkbox.tsx`  
**Import**: `import { Checkbox } from '../ui/Checkbox';`

### Basic Checkbox

```tsx
<Checkbox checked={checked} onCheckedChange={setChecked} />
```

### With Label

```tsx
<div className="flex items-center space-x-2">
  <Checkbox id="terms" />
  <Label htmlFor="terms">Accept terms and conditions</Label>
</div>
```

### Multiple Checkboxes

```tsx
<div className="space-y-2">
  <div className="flex items-center space-x-2">
    <Checkbox id="option1" />
    <Label htmlFor="option1">Option 1</Label>
  </div>
  <div className="flex items-center space-x-2">
    <Checkbox id="option2" />
    <Label htmlFor="option2">Option 2</Label>
  </div>
  <div className="flex items-center space-x-2">
    <Checkbox id="option3" />
    <Label htmlFor="option3">Option 3</Label>
  </div>
</div>
```

---

## 14. RadioGroup Component

**File**: `RadioGroup.tsx`  
**Import**: `import { RadioGroup, RadioGroupItem } from '../ui/RadioGroup';`

### Basic Radio Group

```tsx
<RadioGroup value={value} onValueChange={setValue}>
  <div className="flex items-center space-x-2">
    <RadioGroupItem value="option1" id="option1" />
    <Label htmlFor="option1">Option 1</Label>
  </div>
  <div className="flex items-center space-x-2">
    <RadioGroupItem value="option2" id="option2" />
    <Label htmlFor="option2">Option 2</Label>
  </div>
  <div className="flex items-center space-x-2">
    <RadioGroupItem value="option3" id="option3" />
    <Label htmlFor="option3">Option 3</Label>
  </div>
</RadioGroup>
```

---

## 15. Textarea Component

**File**: `Textarea.tsx`  
**Import**: `import { Textarea } from '../ui/Textarea';`

### Basic Textarea

```tsx
<div className="space-y-2">
  <Label htmlFor="message">Message</Label>
  <Textarea 
    id="message"
    placeholder="Type your message here..."
    value={message}
    onChange={(e) => setMessage(e.target.value)}
  />
</div>
```

### With Character Count

```tsx
<div className="space-y-2">
  <Label htmlFor="bio">Bio</Label>
  <Textarea 
    id="bio"
    placeholder="Tell us about yourself..."
    maxLength={500}
    value={bio}
    onChange={(e) => setBio(e.target.value)}
  />
  <div className="text-xs text-muted-foreground text-right">
    {bio.length}/500 characters
  </div>
</div>
```

---

## 16. Skeleton Component

**File**: `Skeleton.tsx`  
**Import**: `import { Skeleton } from '../ui/Skeleton';`

### Loading Skeletons

```tsx
// Card skeleton
<Card>
  <CardHeader>
    <Skeleton className="h-4 w-1/2" />
  </CardHeader>
  <CardContent className="space-y-2">
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-3/4" />
  </CardContent>
</Card>

// List skeleton
<div className="space-y-2">
  <Skeleton className="h-12 w-full" />
  <Skeleton className="h-12 w-full" />
  <Skeleton className="h-12 w-full" />
</div>

// Avatar skeleton
<div className="flex items-center space-x-4">
  <Skeleton className="h-12 w-12 rounded-full" />
  <div className="space-y-2">
    <Skeleton className="h-4 w-[250px]" />
    <Skeleton className="h-4 w-[200px]" />
  </div>
</div>
```

---

## 17. Popover Component

**File**: `Popover.tsx`  
**Import**: `import { Popover, PopoverContent, PopoverTrigger } from '../ui/Popover';`

### Basic Popover

```tsx
<Popover>
  <PopoverTrigger asChild>
    <Button variant="outline">Open Popover</Button>
  </PopoverTrigger>
  <PopoverContent>
    <div className="space-y-2">
      <h4 className="font-medium leading-none">Dimensions</h4>
      <p className="text-sm text-muted-foreground">
        Set the dimensions for the layer.
      </p>
    </div>
  </PopoverContent>
</Popover>
```

---

## 18. DropdownMenu Component

**File**: `DropdownMenu.tsx`  
**Import**: `import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '../ui/DropdownMenu';`

### Action Menu

```tsx
import { MoreVertical, Edit, Trash, Share } from 'lucide-react';

<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="ghost" size="icon">
      <MoreVertical className="h-4 w-4" />
    </Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent align="end">
    <DropdownMenuLabel>Actions</DropdownMenuLabel>
    <DropdownMenuItem>
      <Edit className="mr-2 h-4 w-4" />
      Edit
    </DropdownMenuItem>
    <DropdownMenuItem>
      <Share className="mr-2 h-4 w-4" />
      Share
    </DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem className="text-destructive">
      <Trash className="mr-2 h-4 w-4" />
      Delete
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

---

## 19. Accordion Component

**File**: `Accordion.tsx`  
**Import**: `import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/Accordion';`

### FAQ Accordion

```tsx
<Accordion type="single" collapsible className="w-full">
  <AccordionItem value="item-1">
    <AccordionTrigger>What is SentryTemp?</AccordionTrigger>
    <AccordionContent>
      SentryTemp is an enterprise cybersecurity monitoring platform.
    </AccordionContent>
  </AccordionItem>
  
  <AccordionItem value="item-2">
    <AccordionTrigger>How do I get started?</AccordionTrigger>
    <AccordionContent>
      Check out our Quick Start guide in the documentation.
    </AccordionContent>
  </AccordionItem>
  
  <AccordionItem value="item-3">
    <AccordionTrigger>Is it secure?</AccordionTrigger>
    <AccordionContent>
      Yes, we use industry-standard security practices and encryption.
    </AccordionContent>
  </AccordionItem>
</Accordion>
```

---

## 20. Calendar Component

**File**: `Calendar.tsx`  
**Import**: `import { Calendar } from '../ui/Calendar';`

### Date Picker

```tsx
import { useState } from 'react';

function DatePickerExample() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  return (
    <Calendar
      mode="single"
      selected={date}
      onSelect={setDate}
      className="rounded-md border"
    />
  );
}
```

---

## 21. Slider Component

**File**: `Slider.tsx`  
**Import**: `import { Slider } from '../ui/Slider';`

### Value Slider

```tsx
import { useState } from 'react';

function SliderExample() {
  const [value, setValue] = useState([50]);

  return (
    <div className="space-y-4">
      <Label>Volume: {value[0]}%</Label>
      <Slider 
        value={value} 
        onValueChange={setValue}
        max={100}
        step={1}
      />
    </div>
  );
}
```

---

## 22. Sheet (Drawer) Component

**File**: `Sheet.tsx`  
**Import**: `import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '../ui/Sheet';`

### Side Panel

```tsx
<Sheet>
  <SheetTrigger asChild>
    <Button>Open Settings</Button>
  </SheetTrigger>
  <SheetContent>
    <SheetHeader>
      <SheetTitle>Settings</SheetTitle>
      <SheetDescription>
        Make changes to your settings here.
      </SheetDescription>
    </SheetHeader>
    <div className="space-y-4 py-4">
      {/* Settings content */}
    </div>
  </SheetContent>
</Sheet>
```

---

## 23. Custom: LoadingSpinner

**File**: `LoadingSpinner.tsx`  
**Import**: `import { LoadingSpinner } from '../ui/LoadingSpinner';`

```tsx
<LoadingSpinner />
<LoadingSpinner size="lg" />
```

---

## 24. Custom: ErrorFallback

**File**: `ErrorFallback.tsx`  
**Import**: `import { ErrorFallback } from '../ui/ErrorFallback';`

```tsx
import { ErrorBoundary } from 'react-error-boundary';

<ErrorBoundary FallbackComponent={ErrorFallback}>
  <YourComponent />
</ErrorBoundary>
```

---

## 25. Custom: SentryTempLogo

**File**: `SentryTempLogo.tsx`  
**Import**: `import { SentryTempLogo } from '../ui/SentryTempLogo';`

```tsx
<SentryTempLogo className="h-8" />
<SentryTempLogo className="h-10" />
```

---

## ðŸŽ¨ All Available Icons (Lucide React)

```tsx
import {
  // Common
  Activity, AlertTriangle, Bell, CheckCircle, 
  Eye, Lock, Settings, User, Users,
  
  // Navigation
  ChevronDown, ChevronUp, ChevronLeft, ChevronRight,
  Menu, X, Home, BarChart3,
  
  // Actions
  Search, Filter, Download, Upload, Share,
  Edit, Trash, Save, Plus, Minus,
  
  // Status
  Check, AlertCircle, Info, XCircle,
  
  // Data
  FileText, Database, Server, HardDrive,
  Shield, Network, Monitor, Wifi
} from 'lucide-react';
```

---

## ðŸ“š Additional Resources

- **Full Tutorial**: `docs/COMPLETE-TUTORIAL.md`
- **Quick Reference**: `docs/QUICK-REFERENCE.md`
- **Design System**: `docs/DESIGN-SYSTEM-MASTER.md`
- **shadcn/ui Docs**: https://ui.shadcn.com/docs

---

**SentryTemp** - Component Library v3.0.0



