import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, MoreHorizontal, Wallet, Landmark, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";

const accounts = [
  {
    id: 1,
    name: "Banco Inter",
    type: "Conta Corrente",
    balance: 12450.00,
    bank: "Inter",
    color: "bg-orange-500",
    icon: Landmark,
    default: true
  },
  {
    id: 2,
    name: "Itaú Empresas",
    type: "Conta Corrente",
    balance: 45200.50,
    bank: "Itaú",
    color: "bg-blue-600",
    icon: Landmark,
    default: false
  },
  {
    id: 3,
    name: "Caixinha Nubank",
    type: "Investimento",
    balance: 85000.00,
    bank: "Nubank",
    color: "bg-purple-600",
    icon: Wallet,
    default: false
  },
  {
    id: 4,
    name: "Cartão Corporativo",
    type: "Cartão de Crédito",
    balance: -3200.00,
    bank: "Mastercard",
    color: "bg-slate-700",
    icon: CreditCard,
    default: false
  }
];

export default function AccountSettings() {
  return (
    <MainLayout title="Contas Bancárias">
      <div className="max-w-5xl space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-medium">Minhas Contas</h2>
            <p className="text-sm text-muted-foreground">Gerencie onde seu dinheiro entra e sai.</p>
          </div>
          <Button className="gap-2">
            <Plus className="h-4 w-4" /> Nova Conta
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {accounts.map((account) => (
            <Card key={account.id} className="group hover:shadow-md transition-all cursor-pointer border-border/50">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-4">
                    <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center text-white shadow-md", account.color)}>
                      <account.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">{account.name}</h3>
                      <p className="text-sm text-muted-foreground">{account.type}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </div>

                <div className="flex items-end justify-between pt-4 border-t border-border/50">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Saldo Atual</p>
                    <p className={cn(
                      "text-xl font-bold font-heading",
                      account.balance < 0 ? "text-red-600" : "text-foreground"
                    )}>
                      R$ {Math.abs(account.balance).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      {account.balance < 0 && <span className="text-sm ml-1">(Devedor)</span>}
                    </p>
                  </div>
                  {account.default && (
                    <div className="bg-secondary text-xs font-medium px-2 py-1 rounded-md text-muted-foreground">
                      Padrão
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Add New Card Placeholder */}
          <div className="border-2 border-dashed border-border/50 rounded-xl flex flex-col items-center justify-center gap-4 p-6 cursor-pointer hover:bg-secondary/30 hover:border-primary/30 transition-all min-h-[200px]">
            <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center">
              <Plus className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="font-medium text-muted-foreground">Adicionar Integração Bancária</p>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}