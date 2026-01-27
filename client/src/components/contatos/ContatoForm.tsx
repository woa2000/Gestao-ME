import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import type { Contato, CreateContatoRequest, UF_OPTIONS } from "@/types/contato.types";
import { contatosApi } from "@/services/contatosApi";

interface ContatoFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contato?: Contato | null;
  onSave: (data: CreateContatoRequest) => Promise<void>;
}

const UF_LIST: string[] = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];

export function ContatoForm({ open, onOpenChange, contato, onSave }: ContatoFormProps) {
  const [loading, setLoading] = useState(false);
  const [loadingCep, setLoadingCep] = useState(false);
  
  const [formData, setFormData] = useState<CreateContatoRequest>({
    tipoPessoa: 'PJ',
    tipoContato: 'cliente',
    razaoSocial: '',
  });

  useEffect(() => {
    if (contato) {
      setFormData({
        tipoPessoa: contato.tipoPessoa,
        tipoContato: contato.tipoContato,
        categoriaContatoId: contato.categoriaContatoId,
        documento: contato.documento,
        nomeFantasia: contato.nomeFantasia,
        razaoSocial: contato.razaoSocial,
        dataFundacao: contato.dataFundacao,
        inscricaoMunicipal: contato.inscricaoMunicipal,
        inscricaoEstadual: contato.inscricaoEstadual,
        pessoaContato: contato.pessoaContato,
        email: contato.email,
        telefone1: contato.telefone1,
        telefone2: contato.telefone2,
        telefone3: contato.telefone3,
        cep: contato.cep,
        logradouro: contato.logradouro,
        numero: contato.numero,
        complemento: contato.complemento,
        bairro: contato.bairro,
        cidade: contato.cidade,
        uf: contato.uf,
        observacoes: contato.observacoes,
      });
    } else {
      setFormData({
        tipoPessoa: 'PJ',
        tipoContato: 'cliente',
        razaoSocial: '',
      });
    }
  }, [contato, open]);

  const handleCepBlur = async () => {
    const cep = formData.cep?.replace(/\D/g, '');
    if (cep?.length !== 8) return;
    
    setLoadingCep(true);
    const address = await contatosApi.fetchAddressByCep(cep);
    setLoadingCep(false);
    
    if (address) {
      setFormData(prev => ({
        ...prev,
        logradouro: address.logradouro,
        bairro: address.bairro,
        cidade: address.cidade,
        uf: address.uf,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSave(formData);
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field: keyof CreateContatoRequest, value: string | undefined) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{contato ? 'Editar contato' : 'Novo contato'}</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Classificação */}
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Tipo Pessoa</Label>
              <Select 
                value={formData.tipoPessoa} 
                onValueChange={(v) => updateField('tipoPessoa', v as 'PF' | 'PJ')}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PF">Pessoa física</SelectItem>
                  <SelectItem value="PJ">Pessoa jurídica</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Tipo Contato</Label>
              <Select 
                value={formData.tipoContato} 
                onValueChange={(v) => updateField('tipoContato', v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cliente">Cliente</SelectItem>
                  <SelectItem value="fornecedor">Fornecedor</SelectItem>
                  <SelectItem value="ambos">Fornecedor e cliente</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Categoria</Label>
              <Select 
                value={formData.categoriaContatoId || ''} 
                onValueChange={(v) => updateField('categoriaContatoId', v || undefined)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Nenhuma</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Identificação */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{formData.tipoPessoa === 'PF' ? 'CPF' : 'CNPJ'}</Label>
              <Input
                value={formData.documento || ''}
                onChange={(e) => updateField('documento', e.target.value)}
                placeholder={formData.tipoPessoa === 'PF' ? '000.000.000-00' : '00.000.000/0000-00'}
              />
            </div>
            <div className="space-y-2">
              <Label>Nome fantasia</Label>
              <Input
                value={formData.nomeFantasia || ''}
                onChange={(e) => updateField('nomeFantasia', e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Razão social *</Label>
            <Input
              value={formData.razaoSocial}
              onChange={(e) => updateField('razaoSocial', e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Fundação</Label>
              <Input
                type="date"
                value={formData.dataFundacao || ''}
                onChange={(e) => updateField('dataFundacao', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Inscrição Municipal</Label>
              <Input
                value={formData.inscricaoMunicipal || ''}
                onChange={(e) => updateField('inscricaoMunicipal', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Inscrição Estadual</Label>
              <Input
                value={formData.inscricaoEstadual || ''}
                onChange={(e) => updateField('inscricaoEstadual', e.target.value)}
              />
            </div>
          </div>

          {/* Contato */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Pessoa de contato</Label>
              <Input
                value={formData.pessoaContato || ''}
                onChange={(e) => updateField('pessoaContato', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>E-mail</Label>
              <Input
                type="email"
                value={formData.email || ''}
                onChange={(e) => updateField('email', e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Telefone 1</Label>
              <Input
                value={formData.telefone1 || ''}
                onChange={(e) => updateField('telefone1', e.target.value)}
                placeholder="(00) 0000-0000"
              />
            </div>
            <div className="space-y-2">
              <Label>Telefone 2</Label>
              <Input
                value={formData.telefone2 || ''}
                onChange={(e) => updateField('telefone2', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Telefone 3</Label>
              <Input
                value={formData.telefone3 || ''}
                onChange={(e) => updateField('telefone3', e.target.value)}
              />
            </div>
          </div>

          {/* Endereço */}
          <div className="grid grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>CEP</Label>
              <div className="relative">
                <Input
                  value={formData.cep || ''}
                  onChange={(e) => updateField('cep', e.target.value)}
                  onBlur={handleCepBlur}
                  placeholder="00000-000"
                />
                {loadingCep && (
                  <Loader2 className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
                )}
              </div>
            </div>
            <div className="col-span-3 space-y-2">
              <Label>Endereço</Label>
              <Input
                value={formData.logradouro || ''}
                onChange={(e) => updateField('logradouro', e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Número</Label>
              <Input
                value={formData.numero || ''}
                onChange={(e) => updateField('numero', e.target.value)}
              />
            </div>
            <div className="col-span-3 space-y-2">
              <Label>Complemento</Label>
              <Input
                value={formData.complemento || ''}
                onChange={(e) => updateField('complemento', e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Bairro</Label>
              <Input
                value={formData.bairro || ''}
                onChange={(e) => updateField('bairro', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Cidade</Label>
              <Input
                value={formData.cidade || ''}
                onChange={(e) => updateField('cidade', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>UF</Label>
              <Select 
                value={formData.uf || ''} 
                onValueChange={(v) => updateField('uf', v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  {UF_LIST.map(uf => (
                    <SelectItem key={uf} value={uf}>{uf}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Observações */}
          <div className="space-y-2">
            <Label>Observações</Label>
            <Textarea
              value={formData.observacoes || ''}
              onChange={(e) => updateField('observacoes', e.target.value)}
              rows={3}
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Salvar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
