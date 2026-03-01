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
import { Loader2, Search } from "lucide-react";
import type { Contato, CreateContatoRequest } from "@/types/contato.types";
import { contatosApi } from "@/services/contatosApi";
import { useToast } from "@/hooks/use-toast";

// ─── Masks ────────────────────────────────────────────────────────────────────

const formatCep = (value: string): string => {
  const clean = value.replace(/\D/g, '').slice(0, 8);
  if (clean.length <= 5) return clean;
  return `${clean.slice(0, 5)}-${clean.slice(5)}`;
};

/**
 * Smart phone mask: landline (10 digits) → (00) 0000-0000
 *                  mobile   (11 digits) → (00) 00000-0000
 */
const formatPhone = (value: string): string => {
  const clean = value.replace(/\D/g, '').slice(0, 11);
  if (clean.length === 0) return '';
  if (clean.length <= 2) return `(${clean}`;
  if (clean.length <= 6) return `(${clean.slice(0, 2)}) ${clean.slice(2)}`;
  if (clean.length <= 10)
    return `(${clean.slice(0, 2)}) ${clean.slice(2, 6)}-${clean.slice(6)}`;
  return `(${clean.slice(0, 2)}) ${clean.slice(2, 7)}-${clean.slice(7)}`;
};

// ─── Validation ───────────────────────────────────────────────────────────────

const validateCpf = (cpf: string): boolean => {
  const c = cpf.replace(/\D/g, '');
  if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
  const digit = (factor: number): number => {
    const sum = Array.from({ length: factor - 1 }, (_, i) =>
      parseInt(c[i]) * (factor - i)
    ).reduce((a, b) => a + b, 0);
    const r = (sum * 10) % 11;
    return r >= 10 ? 0 : r;
  };
  return digit(10) === parseInt(c[9]) && digit(11) === parseInt(c[10]);
};

const validateCnpj = (cnpj: string): boolean => {
  const c = cnpj.replace(/\D/g, '');
  if (c.length !== 14 || /^(\d)\1+$/.test(c)) return false;
  const calcDigit = (digits: string, weights: number[]): number => {
    const sum = digits.split('').reduce((acc, d, i) => acc + parseInt(d) * weights[i], 0);
    const r = sum % 11;
    return r < 2 ? 0 : 11 - r;
  };
  const w1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const w2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  return (
    calcDigit(c.slice(0, 12), w1) === parseInt(c[12]) &&
    calcDigit(c.slice(0, 13), w2) === parseInt(c[13])
  );
};

const validateEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// ─── Types ────────────────────────────────────────────────────────────────────

interface ContatoFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contato?: Contato | null;
  onSave: (data: CreateContatoRequest) => Promise<void>;
}

interface FormErrors {
  documento?: string;
  email?: string;
}

const UF_LIST: string[] = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];

const NO_CATEGORY_VALUE = '__none__';

export function ContatoForm({ open, onOpenChange, contato, onSave }: ContatoFormProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [loadingCep, setLoadingCep] = useState(false);
  const [loadingDocumento, setLoadingDocumento] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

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
    setErrors({});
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

  const validateDocumento = (doc: string | undefined, tipoPessoa: 'PF' | 'PJ'): string | undefined => {
    if (!doc) return undefined;
    const clean = doc.replace(/\D/g, '');
    if (tipoPessoa === 'PF') {
      if (clean.length !== 11) return 'CPF deve ter 11 dígitos';
      if (!validateCpf(clean)) return 'CPF inválido';
    } else {
      if (clean.length !== 14) return 'CNPJ deve ter 14 dígitos';
      if (!validateCnpj(clean)) return 'CNPJ inválido';
    }
    return undefined;
  };

  const handleDocumentoBlur = () => {
    const err = validateDocumento(formData.documento, formData.tipoPessoa);
    setErrors(prev => ({ ...prev, documento: err }));
  };

  const handleEmailBlur = () => {
    if (formData.email && !validateEmail(formData.email)) {
      setErrors(prev => ({ ...prev, email: 'E-mail inválido' }));
    } else {
      setErrors(prev => ({ ...prev, email: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const docErr = validateDocumento(formData.documento, formData.tipoPessoa);
    const emailErr = formData.email && !validateEmail(formData.email) ? 'E-mail inválido' : undefined;

    if (docErr || emailErr) {
      setErrors({ documento: docErr, email: emailErr });
      return;
    }

    setLoading(true);
    try {
      await onSave(formData);
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  };

  const formatDocumento = (value: string, tipoPessoa: 'PF' | 'PJ') => {
    const clean = value.replace(/\D/g, '');

    if (tipoPessoa === 'PF') {
      if (clean.length <= 3) return clean;
      if (clean.length <= 6) return `${clean.slice(0, 3)}.${clean.slice(3)}`;
      if (clean.length <= 9) return `${clean.slice(0, 3)}.${clean.slice(3, 6)}.${clean.slice(6)}`;
      return `${clean.slice(0, 3)}.${clean.slice(3, 6)}.${clean.slice(6, 9)}-${clean.slice(9, 11)}`;
    }

    if (clean.length <= 2) return clean;
    if (clean.length <= 5) return `${clean.slice(0, 2)}.${clean.slice(2)}`;
    if (clean.length <= 8) return `${clean.slice(0, 2)}.${clean.slice(2, 5)}.${clean.slice(5)}`;
    if (clean.length <= 12) return `${clean.slice(0, 2)}.${clean.slice(2, 5)}.${clean.slice(5, 8)}/${clean.slice(8)}`;
    return `${clean.slice(0, 2)}.${clean.slice(2, 5)}.${clean.slice(5, 8)}/${clean.slice(8, 12)}-${clean.slice(12, 14)}`;
  };

  const handleDocumentoLookup = async () => {
    const cleanDocumento = (formData.documento || '').replace(/\D/g, '');
    const expectedLength = formData.tipoPessoa === 'PF' ? 11 : 14;

    if (cleanDocumento.length !== expectedLength) {
      toast({
        title: formData.tipoPessoa === 'PF' ? 'CPF inválido' : 'CNPJ inválido',
        description: `Informe ${expectedLength} dígitos para continuar.`,
        variant: 'destructive',
      });
      return;
    }

    setLoadingDocumento(true);
    try {
      const dados = await contatosApi.fetchPessoaByDocumento(formData.tipoPessoa, cleanDocumento);
      if (!dados) {
        toast({
          title: 'Nenhum dado encontrado',
          description: 'Não foi possível localizar dados para este documento.',
          variant: 'destructive',
        });
        return;
      }

      setFormData(prev => ({
        ...prev,
        documento: formatDocumento(cleanDocumento, prev.tipoPessoa),
        razaoSocial: dados.razaoSocial || prev.razaoSocial,
        nomeFantasia: dados.nomeFantasia || prev.nomeFantasia,
        email: dados.email || prev.email,
        telefone1: dados.telefone1 || prev.telefone1,
        cep: dados.cep || prev.cep,
        logradouro: dados.logradouro || prev.logradouro,
        numero: dados.numero || prev.numero,
        complemento: dados.complemento || prev.complemento,
        bairro: dados.bairro || prev.bairro,
        cidade: dados.cidade || prev.cidade,
        uf: dados.uf || prev.uf,
        dataFundacao: dados.dataFundacao || prev.dataFundacao,
      }));

      toast({
        title: 'Dados carregados',
        description: 'Os campos disponíveis foram preenchidos automaticamente.',
      });
    } catch (err) {
      toast({
        title: 'Falha na consulta',
        description: err instanceof Error ? err.message : 'Não foi possível buscar os dados do documento.',
        variant: 'destructive',
      });
    } finally {
      setLoadingDocumento(false);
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
                onValueChange={(v) => {
                  const nextTipoPessoa = v as 'PF' | 'PJ';
                  setFormData(prev => ({
                    ...prev,
                    tipoPessoa: nextTipoPessoa,
                    documento: formatDocumento(prev.documento || '', nextTipoPessoa),
                  }));
                }}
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
                value={formData.categoriaContatoId || NO_CATEGORY_VALUE}
                onValueChange={(v) => updateField('categoriaContatoId', v === NO_CATEGORY_VALUE ? undefined : v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_CATEGORY_VALUE}>Nenhuma</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Identificação */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{formData.tipoPessoa === 'PF' ? 'CPF' : 'CNPJ'}</Label>
              <div className="flex gap-2">
                <Input
                  value={formData.documento || ''}
                  onChange={(e) => {
                    updateField('documento', formatDocumento(e.target.value, formData.tipoPessoa));
                    setErrors(prev => ({ ...prev, documento: undefined }));
                  }}
                  onBlur={handleDocumentoBlur}
                  placeholder={formData.tipoPessoa === 'PF' ? '000.000.000-00' : '00.000.000/0000-00'}
                  maxLength={formData.tipoPessoa === 'PF' ? 14 : 18}
                  className={errors.documento ? 'border-destructive focus-visible:ring-destructive' : ''}
                />
                {!contato && (
                  <Button
                    type="button"
                    variant="outline"
                    className="gap-2"
                    onClick={handleDocumentoLookup}
                    disabled={loadingDocumento}
                  >
                    {loadingDocumento ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                    Buscar
                  </Button>
                )}
              </div>
              {errors.documento && (
                <p className="text-xs text-destructive">{errors.documento}</p>
              )}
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
                onChange={(e) => {
                  updateField('email', e.target.value);
                  setErrors(prev => ({ ...prev, email: undefined }));
                }}
                onBlur={handleEmailBlur}
                className={errors.email ? 'border-destructive focus-visible:ring-destructive' : ''}
              />
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Telefone</Label>
              <Input
                value={formData.telefone1 || ''}
                onChange={(e) => updateField('telefone1', formatPhone(e.target.value))}
                placeholder="(00) 0000-0000"
                maxLength={15}
              />
            </div>
            <div className="space-y-2">
              <Label>Celular</Label>
              <Input
                value={formData.telefone2 || ''}
                onChange={(e) => updateField('telefone2', formatPhone(e.target.value))}
                placeholder="(00) 00000-0000"
                maxLength={15}
              />
            </div>
            <div className="space-y-2">
              <Label>Telefone 3</Label>
              <Input
                value={formData.telefone3 || ''}
                onChange={(e) => updateField('telefone3', formatPhone(e.target.value))}
                placeholder="(00) 0000-0000"
                maxLength={15}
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
                  onChange={(e) => updateField('cep', formatCep(e.target.value))}
                  onBlur={handleCepBlur}
                  placeholder="00000-000"
                  maxLength={9}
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
