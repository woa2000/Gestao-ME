import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Palette, RotateCcw } from "lucide-react";
import {
  ESTILO_PADRAO,
  FONTES_TITULO,
  type FonteTitulo,
  type PropostaEstilo,
} from "@/lib/propostaBlocks";

/**
 * Identidade visual da proposta (cores e fonte dos títulos).
 * Usado no editor de template (padrão das novas propostas) e no editor da
 * proposta (ajuste pontual — o link público e o PDF herdam na hora).
 */

interface IdentidadeVisualFormProps {
  estilo: PropostaEstilo;
  onChange: (estilo: PropostaEstilo) => void;
}

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

export function IdentidadeVisualForm({ estilo, onChange }: IdentidadeVisualFormProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-xs flex items-center gap-1.5">
          <Palette className="h-3 w-3 text-primary" /> Identidade visual
        </Label>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 gap-1 text-[11px] text-muted-foreground"
          onClick={() => onChange(ESTILO_PADRAO)}
        >
          <RotateCcw className="h-3 w-3" /> Padrão
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <CampoCor
          label="Cor primária"
          valor={estilo.corPrimaria}
          onChange={(corPrimaria) => onChange({ ...estilo, corPrimaria })}
        />
        <CampoCor
          label="Cor de destaque"
          valor={estilo.corDestaque}
          onChange={(corDestaque) => onChange({ ...estilo, corDestaque })}
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs">Fonte dos títulos</Label>
        <Select
          value={estilo.fonteTitulos}
          onValueChange={(v) => onChange({ ...estilo, fonteTitulos: v as FonteTitulo })}
        >
          <SelectTrigger className="h-9">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(FONTES_TITULO) as FonteTitulo[]).map((chave) => (
              <SelectItem key={chave} value={chave}>
                <span style={{ fontFamily: FONTES_TITULO[chave].css }}>
                  {FONTES_TITULO[chave].label}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

function CampoCor({
  label,
  valor,
  onChange,
}: {
  label: string;
  valor: string;
  onChange: (cor: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      <div className="flex gap-1.5 items-center">
        <input
          type="color"
          value={HEX_RE.test(valor) ? valor : "#000000"}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-10 rounded-md border border-input cursor-pointer bg-transparent p-0.5"
          aria-label={label}
        />
        <Input
          value={valor}
          maxLength={7}
          className="font-mono text-xs"
          onChange={(e) => {
            const v = e.target.value.startsWith("#") ? e.target.value : `#${e.target.value}`;
            onChange(v);
          }}
        />
      </div>
    </div>
  );
}
