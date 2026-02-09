import { useFormContext } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { fetchAddressByCep } from "@/services/viaCep";
import { Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

interface AddressFormProps {
  prefix?: string; // Optional prefix for nested fields (e.g. "address.")
  readOnly?: boolean;
}

export function AddressForm({ prefix = "", readOnly = false }: AddressFormProps) {
  const { register, setValue, watch, formState: { errors } } = useFormContext();
  const [isLoadingCep, setIsLoadingCep] = useState(false);

  // Helper to get field names with prefix
  const getFieldName = (name: string) => prefix ? `${prefix}.${name}` : name;

  const cepValue = watch(getFieldName("cep"));

  // Mask CEP
  const handleCepChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 8) value = value.slice(0, 8);
    if (value.length > 5) {
      value = `${value.slice(0, 5)}-${value.slice(5)}`;
    }
    setValue(getFieldName("cep"), value, { shouldValidate: true });
  };

  const handleBlurCep = async () => {
    const cep = cepValue?.replace(/\D/g, "");
    if (cep?.length === 8) {
      setIsLoadingCep(true);
      try {
        const address = await fetchAddressByCep(cep);
        if (address) {
          setValue(getFieldName("rua"), address.logradouro, { shouldValidate: true });
          setValue(getFieldName("bairro"), address.bairro, { shouldValidate: true });
          setValue(getFieldName("cidade"), address.localidade, { shouldValidate: true });
          setValue(getFieldName("estado"), address.uf, { shouldValidate: true });
          setValue(getFieldName("complemento"), address.complemento, { shouldValidate: true });
          
          toast({
            title: "Endereço encontrado",
            description: `${address.logradouro}, ${address.bairro} - ${address.localidade}/${address.uf}`,
          });
          
          // Focus number field
          const numberInput = document.getElementById(getFieldName("numero"));
          if (numberInput) numberInput.focus();
        } else {
            toast({
                title: "CEP não encontrado",
                description: "Verifique o CEP digitado.",
                variant: "destructive"
            });
        }
      } catch (error) {
        toast({
            title: "Erro ao buscar CEP",
            description: "Não foi possível buscar o endereço.",
            variant: "destructive"
        });
      } finally {
        setIsLoadingCep(false);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2 col-span-1">
          <Label htmlFor={getFieldName("cep")}>CEP</Label>
          <div className="relative">
            <Input 
              id={getFieldName("cep")} 
              placeholder="00000-000"
              maxLength={9}
              {...register(getFieldName("cep"))}
              onChange={(e) => {
                handleCepChange(e);
                // Also trigger original onChange from register if needed, but usually setValue handles it
              }}
              onBlur={handleBlurCep}
              disabled={readOnly}
            />
            {isLoadingCep && (
                <div className="absolute right-3 top-2.5">
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                </div>
            )}
            {!isLoadingCep && (
                 <div className="absolute right-3 top-2.5 pointer-events-none">
                    <Search className="h-4 w-4 text-muted-foreground/50" />
                </div>
            )}
          </div>
          {/* Error handling would go here if we could access specific error easily without type safety overhead or passing errors explicitly */}
        </div>
        <div className="space-y-2 col-span-2">
          <Label htmlFor={getFieldName("rua")}>Logradouro</Label>
          <Input id={getFieldName("rua")} {...register(getFieldName("rua"))} disabled={readOnly} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor={getFieldName("numero")}>Número</Label>
          <Input id={getFieldName("numero")} {...register(getFieldName("numero"))} disabled={readOnly} />
        </div>
        <div className="space-y-2">
          <Label htmlFor={getFieldName("complemento")}>Complemento</Label>
          <Input id={getFieldName("complemento")} {...register(getFieldName("complemento"))} disabled={readOnly} />
        </div>
        <div className="space-y-2">
          <Label htmlFor={getFieldName("bairro")}>Bairro</Label>
          <Input id={getFieldName("bairro")} {...register(getFieldName("bairro"))} disabled={readOnly} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2 col-span-2">
          <Label htmlFor={getFieldName("cidade")}>Cidade</Label>
          <Input id={getFieldName("cidade")} {...register(getFieldName("cidade"))} disabled={readOnly} />
        </div>
        <div className="space-y-2">
          <Label htmlFor={getFieldName("estado")}>Estado (UF)</Label>
          <Input id={getFieldName("estado")} maxLength={2} {...register(getFieldName("estado"))} disabled={readOnly} />
        </div>
      </div>
    </div>
  );
}
