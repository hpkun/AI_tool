import { Link, useNavigate, useLocation } from "react-router-dom";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Shield, Download, Upload, User, LogOut,
  LayoutDashboard,
  ChevronLeft, ChevronRight
} from "lucide-react";
import { useAuth, exportData, importData } from "@/db/api";
import { toast } from "sonner";
import { useState } from "react";

export default function Sidebar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('已登出');
    navigate('/login');
  };

  const getUserDisplayName = () => {
    if (user?.username) return user.username;
    if (user?.email) return user.email.split('@')[0];
    return '用户';
  };

  const getUserInitials = () => {
    const name = getUserDisplayName();
    return name.slice(0, 2).toUpperCase();
  };

  const handleExport = async () => {
    try {
      const data = await exportData();
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mosaic-backup-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('数据导出成功');
    } catch (error) {
      toast.error('导出失败');
      console.error(error);
    }
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        await importData(text);
        toast.success('数据导入成功，正在刷新...');
        setTimeout(() => window.location.reload(), 1000);
      } catch (error) {
        toast.error('导入失败');
        console.error(error);
      }
    };
    input.click();
  };

  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    { path: '/', label: '工作台', icon: LayoutDashboard },
    { path: '/profile', label: '个人资料', icon: User },
    { path: '/admin', label: '管理', icon: Shield, adminOnly: true },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {!collapsed && (
        <div
          className="fixed inset-0 bg-black/20 z-40 lg:hidden"
          onClick={() => setCollapsed(true)}
        />
      )}

      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          flex flex-col
          bg-sidebar border-r border-sidebar-border
          transition-all duration-300 ease-in-out
          ${collapsed ? '-translate-x-full lg:translate-x-0 lg:w-[68px]' : 'translate-x-0 w-[240px]'}
        `}
      >
        {/* Branding */}
        <div className={`
          flex items-center h-16 px-4 border-b border-sidebar-border
          ${collapsed ? 'justify-center' : 'justify-between'}
        `}>
          {!collapsed && (
            <Link to="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center">
                <span className="text-white font-bold text-sm">M</span>
              </div>
              <span className="font-semibold text-base text-sidebar-foreground tracking-tight">
                AI信息管理平台
              </span>
            </Link>
          )}
          {collapsed && (
            <Link to="/" className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center hover:opacity-80 transition-opacity">
              <span className="text-white font-bold text-sm">M</span>
            </Link>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="hidden lg:flex h-7 w-7 rounded-lg"
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems
            .filter(item => !item.adminOnly || isAdmin)
            .map((item) => (
            <Button
              key={item.path}
              variant={isActive(item.path) ? "secondary" : "ghost"}
              size="sm"
              className={`
                w-full justify-start rounded-xl h-10
                ${collapsed ? 'px-0 justify-center' : 'px-3'}
                ${isActive(item.path) ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium' : 'text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50'}
              `}
              onClick={() => {
                navigate(item.path);
                setCollapsed(true);
              }}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className={`h-4 w-4 ${!collapsed && 'mr-3'}`} />
              {!collapsed && <span className="text-sm">{item.label}</span>}
            </Button>
          ))}
        </nav>

        {/* Bottom section */}
        <div className={`
          border-t border-sidebar-border p-3
          ${collapsed ? 'flex flex-col items-center gap-2' : 'space-y-2'}
        `}>
          <ModeToggle />

          {user && !collapsed && (
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" onClick={handleExport} title="导出数据" className="h-8 w-8 rounded-lg">
                <Download className="h-3.5 w-3.5" />
              </Button>
              <Button variant="ghost" size="icon" onClick={handleImport} title="导入数据" className="h-8 w-8 rounded-lg">
                <Upload className="h-3.5 w-3.5" />
              </Button>
              {isAdmin && (
                <Button variant="ghost" size="icon" onClick={() => navigate('/admin')} title="管理" className="h-8 w-8 rounded-lg">
                  <Shield className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          )}

          {/* User menu */}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className={`
                    rounded-xl hover:bg-sidebar-accent
                    ${collapsed ? 'h-8 w-8 p-0 justify-center' : 'w-full justify-start px-2 h-10'}
                  `}
                >
                  <Avatar className="h-7 w-7">
                    <AvatarImage src="" alt={getUserDisplayName()} />
                    <AvatarFallback className="text-[10px] bg-primary/10 text-primary font-medium">
                      {getUserInitials()}
                    </AvatarFallback>
                  </Avatar>
                  {!collapsed && (
                    <div className="flex-1 text-left ml-2.5 min-w-0">
                      <p className="text-sm font-medium truncate text-sidebar-foreground">
                        {getUserDisplayName()}
                      </p>
                      <p className="text-[11px] text-muted-foreground truncate">
                        {user.email || '无邮箱'}
                      </p>
                    </div>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56 rounded-xl" align="end" side={collapsed ? "right" : "top"}>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">{getUserDisplayName()}</p>
                    <p className="text-xs text-muted-foreground">{user.email || 'No email'}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Badge variant="secondary" className="text-[10px]">
                        {user.role === 'admin' ? '管理员' : '用户'}
                      </Badge>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/profile')} className="rounded-lg">
                  <User className="mr-2 h-4 w-4" />
                  个人资料
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem onClick={() => navigate('/admin')} className="rounded-lg">
                    <Shield className="mr-2 h-4 w-4" />
                    系统管理
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="rounded-lg text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  登出
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            !collapsed && (
              <Button
                variant="outline"
                size="sm"
                className="w-full rounded-xl border-sidebar-border"
                onClick={() => navigate('/login')}
              >
                <User className="h-3.5 w-3.5 mr-2" />
                登录
              </Button>
            )
          )}
        </div>
      </aside>
    </>
  );
}
