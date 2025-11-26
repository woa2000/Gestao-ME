import { Search, Bell, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import userAvatar from "@assets/generated_images/professional_headshot_of_a_business_user.png";

export function Header({ title }: { title: string }) {
  return (
    <header className="h-20 px-8 border-b bg-background/80 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between">
      <div>
        <h2 className="text-2xl font-heading font-bold text-foreground">{title}</h2>
        <p className="text-sm text-muted-foreground">Bem-vindo de volta, Ana</p>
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

        {/* Profile */}
        <div className="flex items-center gap-3 pl-2 border-l border-border ml-2">
          <div className="text-right hidden lg:block">
            <p className="text-sm font-medium leading-none">Ana Silva</p>
            <p className="text-xs text-muted-foreground">CEO</p>
          </div>
          <Avatar className="h-10 w-10 border-2 border-background ring-2 ring-border/50 cursor-pointer hover:ring-accent/50 transition-all">
            <AvatarImage src={userAvatar} alt="Ana Silva" />
            <AvatarFallback>AS</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}