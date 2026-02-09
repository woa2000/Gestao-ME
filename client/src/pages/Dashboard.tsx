import { MainLayout } from "@/components/layout/MainLayout";
import { PageContainer } from "@/components/layout/PageLayout";
import { DashboardTabs } from "@/components/dashboard/shared/DashboardTabs";
import { FinancialDashboardView } from "@/components/dashboard/financial/FinancialDashboardView";
import { CommercialDashboardView } from "@/components/dashboard/commercial/CommercialDashboardView";
import { useState } from "react";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'financial' | 'commercial'>('financial');

  return (
    <MainLayout title="Dashboard">
      <PageContainer>
        <div className="flex flex-col space-y-4">
           {/* Tab Navigation */}
           <DashboardTabs activeTab={activeTab} onTabChange={setActiveTab} />
           
           {/* Content View */}
           {activeTab === 'financial' ? (
             <FinancialDashboardView />
           ) : (
             <CommercialDashboardView />
           )}
        </div>
      </PageContainer>
    </MainLayout>
  );
}