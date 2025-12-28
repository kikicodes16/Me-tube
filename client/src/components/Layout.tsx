import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { 
  Video, 
  Upload, 
  User as UserIcon, 
  LogOut, 
  Menu,
  Home
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout, isAuthenticated } = useAuth();
  const [location] = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const NavContent = () => (
    <nav className="space-y-2 p-4">
      <Link href="/" onClick={() => setIsMobileOpen(false)}>
        <div className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors cursor-pointer ${location === '/' ? 'bg-primary/10 text-primary' : 'hover:bg-muted text-muted-foreground hover:text-foreground'}`}>
          <Home className="w-5 h-5" />
          <span className="font-medium">Home</span>
        </div>
      </Link>
      
      {isAuthenticated && (
        <Link href="/upload" onClick={() => setIsMobileOpen(false)}>
          <div className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors cursor-pointer ${location === '/upload' ? 'bg-primary/10 text-primary' : 'hover:bg-muted text-muted-foreground hover:text-foreground'}`}>
            <Upload className="w-5 h-5" />
            <span className="font-medium">Upload</span>
          </div>
        </Link>
      )}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Mobile Menu */}
            <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
              <SheetTrigger asChild className="lg:hidden">
                <Button variant="ghost" size="icon" className="-ml-2">
                  <Menu className="w-6 h-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0">
                <div className="p-6 border-b border-border/50">
                  <Link href="/">
                    <div className="flex items-center gap-2 font-display font-bold text-2xl text-primary cursor-pointer">
                      <Video className="w-8 h-8" />
                      <span>StreamUI</span>
                    </div>
                  </Link>
                </div>
                <NavContent />
              </SheetContent>
            </Sheet>

            {/* Logo */}
            <Link href="/">
              <div className="flex items-center gap-2 font-display font-bold text-2xl tracking-tight cursor-pointer">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground">
                  <Video className="w-5 h-5" />
                </div>
                <span className="hidden sm:inline">StreamUI</span>
              </div>
            </Link>
          </div>

          {/* User Actions */}
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <Link href="/upload">
                  <Button className="hidden sm:flex gap-2">
                    <Upload className="w-4 h-4" />
                    <span>Upload</span>
                  </Button>
                </Link>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                      <Avatar className="h-10 w-10 border border-border">
                        <AvatarImage src={user?.profileImageUrl} alt={user?.username || ''} />
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {user?.username?.[0]?.toUpperCase() || <UserIcon className="w-4 h-4" />}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <div className="flex items-center justify-start gap-2 p-2">
                      <div className="flex flex-col space-y-1 leading-none">
                        {user?.username && <p className="font-medium">{user.username}</p>}
                        {user?.email && (
                          <p className="w-[200px] truncate text-xs text-muted-foreground">
                            {user.email}
                          </p>
                        )}
                      </div>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive focus:text-destructive cursor-pointer" onClick={() => logout()}>
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Button onClick={() => window.location.href = "/api/login"}>
                Log In
              </Button>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1 flex container mx-auto px-4 py-6 gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="sticky top-24 rounded-2xl border border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden">
            <NavContent />
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
