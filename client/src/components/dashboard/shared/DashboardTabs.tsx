import { Button } from "@/components/ui/button";

interface DashboardTabsProps {
  activeTab: 'financial' | 'commercial';
  onTabChange: (tab: 'financial' | 'commercial') => void;
}

export function DashboardTabs({ activeTab, onTabChange }: DashboardTabsProps) {
  return (
    <div className="flex space-x-2 bg-secondary p-1 rounded-xl w-fit mb-6">
      <Button
        variant={activeTab === 'financial' ? 'default' : 'ghost'}
        className={`rounded-lg transition-all ${activeTab === 'financial' ? 'shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
        onClick={() => onTabChange('financial')}
      >
        Financeiro
      </Button>
      <Button
        variant={activeTab === 'commercial' ? 'default' : 'ghost'}
        className={`rounded-lg transition-all ${activeTab === 'commercial' ? 'shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
        onClick={() => onTabChange('commercial')}
      >
        Comercial
      </Button>
    </div>
  );
}
