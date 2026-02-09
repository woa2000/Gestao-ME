import { Search, Bell, Calendar, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useQuery } from "@tanstack/react-query";
import { usersApi } from "@/lib/usersApi";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";

export function Header({ title }: { title: string }) {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

  const handleLogout = async () => {
    await logout();
    setLocation("/signin");
  };

  const { data: userData } = useQuery({
    queryKey: ["me"],
    queryFn: usersApi.getMe,
    enabled: !!user,
  });

  const currentUser = userData || user;
  
  const userInitials = currentUser?.nome 
    ? currentUser.nome.substring(0, 2).toUpperCase() 
    : (currentUser?.email?.substring(0, 2).toUpperCase() || "??");

  const userName = currentUser?.nome || currentUser?.email?.split("@")[0] || "Usuário";
  
  const apiUrl = import.meta.env.VITE_API_URL || "";
  const avatarUrl = currentUser?.avatarUrl 
    ? (currentUser.avatarUrl.startsWith("http") ? currentUser.avatarUrl : `${apiUrl}${currentUser.avatarUrl}`)
    : undefined;

  return (
    <header className="h-20 px-8 border-b bg-background/80 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between">
      <div>
        <h2 className="text-2xl font-heading font-bold text-foreground">{title}</h2>
        <p className="text-sm text-muted-foreground">Bem-vindo de volta, {userName}</p>
      </div>

      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Buscar..." 
            className="h-10 pl-10 pr-4 rounded-full bg-secondary border-none text-sm w-64 focus:ring-2 focus:ring-accent/20 outline-none transition-all"
          />
        </div>

        {/* Date Filter (Mock) */}
        <Button variant="outline" className="hidden md:flex rounded-full border-border hover:bg-secondary gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Este Mês</span>
        </Button>

        {/* Notifications */}
        <Button size="icon" variant="ghost" className="rounded-full relative hover:bg-secondary">
          <Bell className="h-5 w-5 text-muted-foreground" />
          <span className="absolute top-2 right-2 h-2 w-2 bg-accent rounded-full border-2 border-background"></span>
        </Button>

        {/* Profile Dropdown */}
        <div className="flex items-center gap-3 pl-2 border-l border-border ml-2">
          <div className="text-right hidden lg:block">
            <p className="text-sm font-medium leading-none">{userName}</p>
            <p className="text-xs text-muted-foreground">{user?.email}</p>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Avatar className="h-10 w-10 border-2 border-background ring-2 ring-border/50 cursor-pointer hover:ring-accent/50 transition-all">
                <AvatarImage src={avatarUrl} alt={userName} />
                <AvatarFallback>{userInitials}</AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Minha Conta</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setLocation("/settings/account")}>
                <User className="mr-2 h-4 w-4" />
                <span>Perfil</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-600">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Sair</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}