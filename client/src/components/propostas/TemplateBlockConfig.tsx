import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles } from "lucide-react";
import { BLOCO_TIPOS, type Bloco } from "@/lib/propostaBlocks";
import { BlocoForm } from "./BlocoForm";

/**
 * Configuração de um bloco dentro do editor de template: título, visibilidade,
 * config específica do tipo, instruções de IA (fase 2) e defaults de dados.
 */

interface TemplateBlockConfigProps {
  bloco: Bloco;
  onChange: (bloco: Bloco) => void;
}

export function TemplateBlockConfig({ bloco, onChange }: TemplateBlockConfigProps) {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs text-muted-foreground">{BLOCO_TIPOS[bloco.tipo].descricao}</p>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Título da seção</Label>
        <Input value={bloco.titulo} onChange={(e) => onChange({ ...bloco, titulo: e.target.value })} />
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-xs">Visível na proposta</Label>
        <Switch
          checked={bloco.visivel}
          onCheckedChange={(visivel) => onChange({ ...bloco, visivel })}
        />
      </div>

      <ConfigPorTipo bloco={bloco} onChange={onChange} />

      <div className="space-y-1.5">
        <Label className="text-xs flex items-center gap-1.5">
          <Sparkles className="h-3 w-3 text-primary" /> Instruções para IA
        </Label>
        <Textarea
          rows={3}
          placeholder="Como o agente de IA deve preencher este bloco (usado na geração assistida — fase 2)..."
          value={bloco.instrucoesIA ?? ""}
          onChange={(e) => onChange({ ...bloco, instrucoesIA: e.target.value || null })}
        />
      </div>

      <Separator />

      <div className="space-y-2">
        <Label className="text-xs font-semibold">Conteúdo padrão (pré-preenchido nas propostas)</Label>
        <BlocoForm bloco={bloco} onChange={onChange} />
      </div>
    </div>
  );
}

function ConfigPorTipo({ bloco, onChange }: TemplateBlockConfigProps) {
  switch (bloco.tipo) {
    case "capa":
      return (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Checkbox
              id="logo-empresa"
              checked={bloco.config.mostrarLogoEmpresa}
              onCheckedChange={(v) =>
                onChange({ ...bloco, config: { ...bloco.config, mostrarLogoEmpresa: v === true } })
              }
            />
            <Label htmlFor="logo-empresa" className="text-xs font-normal">
              Mostrar logo da minha empresa
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="logo-cliente"
              checked={bloco.config.mostrarLogoCliente}
              onCheckedChange={(v) =>
                onChange({ ...bloco, config: { ...bloco.config, mostrarLogoCliente: v === true } })
              }
            />
            <Label htmlFor="logo-cliente" className="text-xs font-normal">
              Mostrar logo do cliente
            </Label>
          </div>
        </div>
      );
    case "proximos_passos":
      return (
        <div className="space-y-1.5">
          <Label className="text-xs">Texto do botão de ação (CTA)</Label>
          <Input
            value={bloco.config.ctaTexto}
            onChange={(e) => onChange({ ...bloco, config: { ctaTexto: e.target.value } })}
          />
        </div>
      );
    case "rodape":
      return (
        <div className="flex items-center gap-2">
          <Checkbox
            id="usar-dados-empresa"
            checked={bloco.config.usarDadosEmpresa}
            onCheckedChange={(v) => onChange({ ...bloco, config: { usarDadosEmpresa: v === true } })}
          />
          <Label htmlFor="usar-dados-empresa" className="text-xs font-normal">
            Preencher automaticamente com os dados de "Minha Empresa"
          </Label>
        </div>
      );
    default:
      return null;
  }
}
