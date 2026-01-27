import { MainLayout } from "@/components/layout/MainLayout";
import { PageContainer, PageHeader } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Save, Upload } from "lucide-react";

export default function CompanySettings() {
  return (
    <MainLayout title="Dados da Empresa">
      <PageContainer>
        <PageHeader 
          title="Dados da Empresa" 
          description="Gerencie as informações da sua organização." 
        />
        <Card>
          <CardHeader>
            <CardTitle>Perfil da Empresa</CardTitle>
            <CardDescription>Gerencie as informações visíveis nos relatórios e documentos.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Logo Upload */}
            <div className="flex items-center gap-6">
              <div className="h-24 w-24 rounded-xl bg-secondary flex items-center justify-center border-2 border-dashed border-border hover:border-primary/50 transition-colors cursor-pointer group">
                <Upload className="h-8 w-8 text-muted-foreground group-hover:text-primary" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-medium">Logotipo</h4>
                <p className="text-xs text-muted-foreground">JPG ou PNG. Max 2MB.</p>
                <Button variant="outline" size="sm">Alterar Logo</Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Razão Social</Label>
                <Input id="name" defaultValue="Minha Empresa Ltda" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fantasy">Nome Fantasia</Label>
                <Input id="fantasy" defaultValue="Minha Empresa" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cnpj">CNPJ</Label>
                <Input id="cnpj" defaultValue="00.000.000/0001-00" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Telefone Comercial</Label>
                <Input id="phone" defaultValue="(11) 3333-4444" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Financeiro</Label>
              <Input id="email" type="email" defaultValue="financeiro@minhaempresa.com" />
              <p className="text-xs text-muted-foreground">Usado para notificações de cobrança.</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Endereço</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2 col-span-1">
                <Label htmlFor="cep">CEP</Label>
                <Input id="cep" defaultValue="01001-000" />
              </div>
              <div className="space-y-2 col-span-2">
                <Label htmlFor="street">Rua</Label>
                <Input id="street" defaultValue="Av. Paulista" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="number">Número</Label>
                <Input id="number" defaultValue="1000" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="comp">Complemento</Label>
                <Input id="comp" defaultValue="Conj 101" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="neighborhood">Bairro</Label>
                <Input id="neighborhood" defaultValue="Bela Vista" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2 col-span-2">
                <Label htmlFor="city">Cidade</Label>
                <Input id="city" defaultValue="São Paulo" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">Estado</Label>
                <Input id="state" defaultValue="SP" />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button variant="outline">Cancelar</Button>
          <Button className="gap-2">
            <Save className="h-4 w-4" /> Salvar Alterações
          </Button>
        </div>
      </PageContainer>
    </MainLayout>
  );
}