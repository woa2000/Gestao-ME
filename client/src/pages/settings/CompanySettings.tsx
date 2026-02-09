import { MainLayout } from "@/components/layout/MainLayout";
import { PageContainer, PageHeader } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Building2, Save, Upload, Loader2, AlertCircle } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { companyApi } from "@/services/companyApi";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import type { UpdateCompanyRequest } from "@/types/company.types";
import { AddressForm } from "@/components/common/AddressForm";

const companySchema = z.object({
  nome: z.string().min(1, "Razão Social é obrigatória"),
  nomeFantasia: z.string().optional(),
  cnpj: z.string().min(1, "CNPJ é obrigatório"),
  telefone: z.string().optional(),
  emailFinanceiro: z.string().email("Email inválido").optional().or(z.literal('')),
  cep: z.string().optional(),
  rua: z.string().optional(),
  numero: z.string().optional(),
  complemento: z.string().optional(),
  bairro: z.string().optional(),
  cidade: z.string().optional(),
  estado: z.string().max(2, "UF deve ter 2 letras").optional().or(z.literal('')),
});

type CompanyFormValues = z.infer<typeof companySchema>;

export default function CompanySettings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: company, isLoading, error } = useQuery({
    queryKey: ['company'],
    queryFn: () => companyApi.getCompany(),
    retry: 1
  });

  const methods = useForm<CompanyFormValues>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      nome: "",
      nomeFantasia: "",
      cnpj: "", // Will be populated
      telefone: "",
      emailFinanceiro: "",
      cep: "",
      rua: "",
      numero: "",
      complemento: "",
      bairro: "",
      cidade: "",
      estado: "",
    }
  });

  // Update form when data loads
  useEffect(() => {
    if (company) {
      methods.reset({
        nome: company.nome,
        nomeFantasia: company.nomeFantasia || "",
        cnpj: company.cnpj,
        telefone: company.telefone || "",
        emailFinanceiro: company.emailFinanceiro || "",
        cep: company.cep || "",
        rua: company.rua || "",
        numero: company.numero || "",
        complemento: company.complemento || "",
        bairro: company.bairro || "",
        cidade: company.cidade || "",
        estado: company.estado || "",
      });
    }
  }, [company, methods]);

  const updateMutation = useMutation({
    mutationFn: (data: CompanyFormValues) => {
      const request: UpdateCompanyRequest = {
        nome: data.nome,
        nomeFantasia: data.nomeFantasia || undefined,
        telefone: data.telefone || undefined,
        emailFinanceiro: data.emailFinanceiro || undefined,
        cep: data.cep || undefined,
        rua: data.rua || undefined,
        numero: data.numero || undefined,
        complemento: data.complemento || undefined,
        bairro: data.bairro || undefined,
        cidade: data.cidade || undefined,
        estado: data.estado || undefined,
      };
      return companyApi.updateCompany(request);
    },
    onSuccess: () => {
      toast({
        title: "Sucesso",
        description: "Dados da empresa atualizados com sucesso.",
        variant: "default",
      });
      queryClient.invalidateQueries({ queryKey: ['company'] });
    },
    onError: (err) => {
      toast({
        title: "Erro",
        description: "Não foi possível salvar as alterações. Tente novamente.",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: CompanyFormValues) => {
    updateMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <MainLayout title="Dados da Empresa">
        <PageContainer>
          <PageHeader 
            title="Dados da Empresa" 
            description="Gerencie as informações da sua organização." 
          />
          <div className="flex h-[400px] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </PageContainer>
      </MainLayout>
    );
  }

  if (error) {
    return (
         <MainLayout title="Dados da Empresa">
            <PageContainer>
                <PageHeader 
                    title="Dados da Empresa" 
                    description="Gerencie as informações da sua organização." 
                />
                <Card className="border-destructive/50 bg-destructive/5">
                    <CardContent className="pt-6 flex flex-col items-center gap-4 text-center">
                        <AlertCircle className="h-10 w-10 text-destructive" />
                        <div>
                            <h3 className="font-semibold text-lg">Erro ao carregar dados</h3>
                            <p className="text-muted-foreground">Não foi possível carregar as informações da empresa.</p>
                        </div>
                        <Button onClick={() => window.location.reload()} variant="outline">Tentar Novamente</Button>
                    </CardContent>
                </Card>
            </PageContainer>
         </MainLayout>
    )
  }

  return (
    <MainLayout title="Dados da Empresa">
      <PageContainer>
        <PageHeader 
          title="Dados da Empresa" 
          description="Gerencie as informações da sua organização." 
        />
        
        <FormProvider {...methods}>
            <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-6">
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
                        <Button variant="outline" size="sm" type="button" disabled>Alterar Logo (Em breve)</Button>
                    </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="nome">Razão Social</Label>
                        <Input id="nome" {...methods.register("nome")} />
                        {methods.formState.errors.nome && <span className="text-xs text-destructive">{methods.formState.errors.nome.message}</span>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="nomeFantasia">Nome Fantasia</Label>
                        <Input id="nomeFantasia" {...methods.register("nomeFantasia")} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="cnpj">CNPJ</Label>
                        <Input id="cnpj" {...methods.register("cnpj")} disabled className="bg-muted text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">CNPJ não pode ser alterado.</span>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="telefone">Telefone Comercial</Label>
                        <Input id="telefone" {...methods.register("telefone")} />
                    </div>
                    </div>

                    <div className="space-y-2">
                    <Label htmlFor="emailFinanceiro">Email Financeiro</Label>
                    <Input id="emailFinanceiro" type="email" {...methods.register("emailFinanceiro")} />
                    {methods.formState.errors.emailFinanceiro && <span className="text-xs text-destructive">{methods.formState.errors.emailFinanceiro.message}</span>}
                    <p className="text-xs text-muted-foreground">Usado para notificações de cobrança.</p>
                    </div>
                </CardContent>
                </Card>

                <Card>
                <CardHeader>
                    <CardTitle>Endereço</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <AddressForm />
                </CardContent>
                </Card>

                <div className="flex justify-end gap-4 pb-8">
                    <Button variant="outline" type="button" onClick={() => methods.reset()} disabled={!methods.formState.isDirty || updateMutation.isPending}>
                        Cancelar
                    </Button>
                    <Button className="gap-2" type="submit" disabled={updateMutation.isPending}>
                        {updateMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        {updateMutation.isPending ? "Salvando..." : "Salvar Alterações"}
                    </Button>
                </div>
            </form>
        </FormProvider>
      </PageContainer>
    </MainLayout>
  );
}