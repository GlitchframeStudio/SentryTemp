import { useState } from 'react';
import { Card, CardContent } from '../components/ui/Card';
import { Bell, AlertTriangle, CheckCircle, X, Info, Search } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { motion, Variants } from 'framer-motion';

interface Notification {
  id: number;
  title: string;
  message: string;
  time: string;
  type: 'critical' | 'warning' | 'info' | 'success';
  read: boolean;
  category: 'threat' | 'system' | 'backup' | 'update';
}

export function Notifications() {
  const [filter, setFilter] = useState<'all' | 'unread' | 'critical'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: 1,
      title: 'Critical Threat Detected',
      message: 'Malware signature detected on endpoint 192.168.1.45. Immediate action required.',
      time: '2 min ago',
      type: 'critical',
      read: false,
      category: 'threat'
    },
    {
      id: 2,
      title: 'Failed Login Attempts',
      message: 'Multiple failed login attempts detected from IP 203.0.113.10',
      time: '15 min ago',
      type: 'warning',
      read: false,
      category: 'threat'
    },
    {
      id: 3,
      title: 'System Update Available',
      message: 'Security patch v2.1.3 is ready for installation',
      time: '1 hour ago',
      type: 'info',
      read: true,
      category: 'update'
    },
    {
      id: 4,
      title: 'Backup Completed Successfully',
      message: 'Daily system backup finished at 02:00 AM',
      time: '3 hours ago',
      type: 'success',
      read: true,
      category: 'backup'
    },
    {
      id: 5,
      title: 'Anomaly Detected',
      message: 'Unusual traffic patterns detected on network segment 192.168.100.0/24',
      time: '4 hours ago',
      type: 'warning',
      read: false,
      category: 'threat'
    },
    {
      id: 6,
      title: 'Vulnerability Scan Complete',
      message: 'Weekly vulnerability scan completed. 3 medium-risk vulnerabilities found.',
      time: '6 hours ago',
      type: 'info',
      read: true,
      category: 'system'
    },
    {
      id: 7,
      title: 'DLP Policy Violation',
      message: 'Sensitive data transfer attempt blocked by Data Loss Prevention system',
      time: '8 hours ago',
      type: 'warning',
      read: false,
      category: 'threat'
    },
    {
      id: 8,
      title: 'System Performance Alert',
      message: 'Server CPU usage exceeded 90% threshold for 5 minutes',
      time: '12 hours ago',
      type: 'warning',
      read: true,
      category: 'system'
    }
  ]);

  const markAsRead = (id: number) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notif => ({ ...notif, read: true }))
    );
  };

  const deleteNotification = (id: number) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'critical':
        return <AlertTriangle className="h-5 w-5 text-destructive" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'info':
      default:
        return <Info className="h-5 w-5 text-blue-400" />;
    }
  };

  const filteredNotifications = notifications.filter(notification => {
    const matches =
      filter === 'all' ||
      (filter === 'unread' && !notification.read) ||
      (filter === 'critical' && notification.type === 'critical');

    const matchesSearch =
      searchQuery === '' ||
      notification.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notification.message.toLowerCase().includes(searchQuery.toLowerCase());

    return matches && matchesSearch;
  });

  const unreadCount = notifications.filter(n => !n.read).length;


  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants: Variants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 15
      }
    }
  };


  return (
    <motion.div
      className="page-container"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div className="flex items-center justify-between" variants={itemVariants}>
        <div className="flex items-center space-x-2 sm:space-x-3">
          <Bell className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 text-primary flex-shrink-0 animate-pulse" />
          <div className="flex flex-col">
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground truncate tracking-tight flex items-center gap-2">
              Notifications
              {unreadCount > 0 && (
                <Badge variant="destructive" className="ml-2 animate-pulse rounded-full px-2 text-xs">
                  {unreadCount} unread
                </Badge>
              )}
            </h1>
            <span className="text-[10px] sm:text-xs md:text-sm text-muted-foreground flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-yellow-500 animate-ping" />
              Alerts and system updates
            </span>
          </div>
        </div>
        <Button onClick={markAllAsRead} variant="outline" size="sm" className="hidden sm:flex border-primary/20 hover:bg-primary/20">
          Mark All as Read
        </Button>
        <Button onClick={markAllAsRead} variant="outline" size="sm" className="sm:hidden border-primary/20 hover:bg-primary/20">
          Mark Read
        </Button>
      </motion.div>

      {/* Filters and Search */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 items-center justify-between pb-4 border-b border-white/5">
        <div className="flex space-x-2 bg-card/30 p-1 rounded-lg border border-white/5">
          <Button
            variant={filter === 'all' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setFilter('all')}
            className={`text-xs ${filter === 'all' ? '' : 'text-muted-foreground hover:text-foreground'}`}
          >
            All ({notifications.length})
          </Button>
          <Button
            variant={filter === 'unread' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setFilter('unread')}
            className={`text-xs ${filter === 'unread' ? '' : 'text-muted-foreground hover:text-foreground'}`}
          >
            Unread ({unreadCount})
          </Button>
          <Button
            variant={filter === 'critical' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setFilter('critical')}
            className={`text-xs ${filter === 'critical' ? 'bg-destructive/90 text-white' : 'text-muted-foreground hover:text-foreground'}`}
          >
            Critical ({notifications.filter(n => n.type === 'critical').length})
          </Button>
        </div>
        <div className="w-full sm:w-64 relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search notifications..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9 bg-card/50 border-white/10 text-xs focus-visible:ring-primary/30"
          />
        </div>
      </motion.div>

      {/* Notifications List */}
      <motion.div className="space-y-3" variants={itemVariants}>
        {filteredNotifications.length === 0 ? (
          <Card className="bg-card/50 border-primary/20 border-dashed">
            <CardContent className="p-8 text-center">
              <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">No notifications found corresponding to your filters.</p>
            </CardContent>
          </Card>
        ) : (
          filteredNotifications.map((notification) => (
            <motion.div key={notification.id} variants={itemVariants} className="group">
              <div
                className={`glass-card p-4 transition-all hover:bg-card/80 hover:border-primary/30 flex items-start space-x-4 ${!notification.read ? 'bg-primary/5 border-primary/20' : ''}`}
              >
                <div className={`flex-shrink-0 p-2 rounded-full border shadow-sm ${notification.type === 'critical' ? 'bg-destructive/10 border-destructive/20' :
                  notification.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20' :
                    notification.type === 'warning' ? 'bg-yellow-500/10 border-yellow-500/20' :
                      'bg-blue-500/10 border-blue-500/20'
                  }`}>
                  {getIcon(notification.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 pr-2">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className={`font-medium text-sm sm:text-base ${!notification.read ? 'text-primary' : 'text-foreground'}`}>
                          {notification.title}
                        </h3>
                        {!notification.read && <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />}
                      </div>

                      <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 sm:line-clamp-none">
                        {notification.message}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1 bg-white/5 px-1.5 py-0.5 rounded">
                          <Info className="h-3 w-3 opacity-70" />
                          {notification.time}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded border border-white/5 bg-white/5 uppercase font-medium text-muted-foreground">
                          {notification.category}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center space-y-1 sm:space-y-0 sm:space-x-1 ml-2 opacity-50 group-hover:opacity-100 transition-opacity">
                      {!notification.read && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => markAsRead(notification.id)}
                          className="text-primary hover:text-primary hover:bg-primary/10 h-8 w-8 sm:w-auto p-0 sm:px-3"
                          title="Mark as read"
                        >
                          <CheckCircle className="h-4 w-4 sm:mr-2" />
                          <span className="hidden sm:inline">Read</span>
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteNotification(notification.id)}
                        className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        title="Delete notification"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </motion.div>

      {filteredNotifications.length > 0 && (
        <motion.div className="text-center pt-2" variants={itemVariants}>
          <p className="text-xs text-muted-foreground">
            Showing {filteredNotifications.length} of {notifications.length} notifications
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}

