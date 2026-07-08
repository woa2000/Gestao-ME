import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2 } from "lucide-react";
import type {
  Bloco,
  BlocoCapa,
  BlocoCronograma,
  BlocoInvestimento,
  BlocoObjetivos,
  BlocoPorQueNos,
  BlocoProximosPassos,
  BlocoRodape,
  BlocoSolucao,
  BlocoSumarioExecutivo,
  BlocoTermos,
} from "@/lib/propostaBlocks";

/**
 * Formulário de preenchimento de um bloco (componentes controlados).
 * Usado na execução da proposta e, para os defaults, no editor de template.
 * Cada alteração propaga o bloco inteiro via onChange — o preview ao lado
 * re-renderiza em tempo real.
 */

interface BlocoFormProps {
  bloco: Bloco;
  onChange: (bloco: Bloco) => void;
}

export function BlocoForm({ bloco, onChange }: BlocoFormProps) {
  // Helper tipado por chamada — cada case abaixo conhece o tipo concreto.
  const setDados = (dados: any) => onChange({ ...bloco, dados } as Bloco);

  switch (bloco.tipo) {
    case "capa":
      return <CapaForm bloco={bloco} setDados={setDados} />;
    case "sumario_executivo":
      return <TextoForm bloco={bloco} setDados={setDados} rows={8} />;
    case "objetivos":
      return <ObjetivosForm bloco={bloco} setDados={setDados} />;
    case "solucao":
      return <SolucaoForm bloco={bloco} setDados={setDados} />;
    case "cronograma":
      return <CronogramaForm bloco={bloco} setDados={setDados} />;
    case "investimento":
      return <InvestimentoForm bloco={bloco} setDados={setDados} />;
    case "por_que_nos":
      return <PorQueNosForm bloco={bloco} setDados={setDados} />;
    case "proximos_passos":
      return <ListaSimplesForm itens={bloco.dados.itens} onChange={(itens) => setDados({ ...bloco.dados, itens })} rotulo="Passos" />;
    case "termos":
      return <TextoForm bloco={bloco} setDados={setDados} rows={8} />;
    case "rodape":
      return <RodapeForm bloco={bloco} setDados={setDados} />;
  }
}

// ===== Sub-forms =====

function Campo({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      {children}
    </div>
  );
}

function CapaForm({ bloco, setDados }: { bloco: BlocoCapa; setDados: (d: BlocoCapa["dados"]) => void }) {
  const { dados } = bloco;
  return (
    <div className="space-y-3">
      <Campo label="Subtítulo">
        <Input value={dados.subtitulo} onChange={(e) => setDados({ ...dados, subtitulo: e.target.value })} />
      </Campo>
      <Campo label="Nome do cliente">
        <Input value={dados.clienteNome} onChange={(e) => setDados({ ...dados, clienteNome: e.target.value })} />
      </Campo>
      <Campo label="URL do logo do cliente (opcional)">
        <Input
          value={dados.clienteLogoUrl ?? ""}
          placeholder="https://..."
          onChange={(e) => setDados({ ...dados, clienteLogoUrl: e.target.value || null })}
        />
      </Campo>
      <div className="grid grid-cols-2 gap-3">
        <Campo label="Data">
          <Input type="date" value={dados.data} onChange={(e) => setDados({ ...dados, data: e.target.value })} />
        </Campo>
        <Campo label="Validade (dias)">
          <Input
            type="number"
            value={dados.validadeDias ?? ""}
            onChange={(e) =>
              setDados({ ...dados, validadeDias: e.target.value ? Number(e.target.value) : null })
            }
          />
        </Campo>
      </div>
      <Campo label="Preparado por">
        <Input value={dados.preparadoPor} onChange={(e) => setDados({ ...dados, preparadoPor: e.target.value })} />
      </Campo>
    </div>
  );
}

function TextoForm({
  bloco,
  setDados,
  rows,
}: {
  bloco: BlocoSumarioExecutivo | BlocoTermos;
  setDados: (d: { texto: string }) => void;
  rows: number;
}) {
  return (
    <Campo label="Texto (separe parágrafos com uma linha em branco)">
      <Textarea rows={rows} value={bloco.dados.texto} onChange={(e) => setDados({ texto: e.target.value })} />
    </Campo>
  );
}

function ListaSimplesForm({
  itens,
  onChange,
  rotulo,
}: {
  itens: string[];
  onChange: (itens: string[]) => void;
  rotulo: string;
}) {
  return (
    <div className="space-y-2">
      <Label className="text-xs">{rotulo}</Label>
      {itens.map((item, i) => (
        <div key={i} className="flex gap-2">
          <Textarea
            rows={2}
            value={item}
            onChange={(e) => onChange(itens.map((it, j) => (j === i ? e.target.value : it)))}
            className="flex-1"
          />
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0 text-destructive"
            onClick={() => onChange(itens.filter((_, j) => j !== i))}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ))}
      <Button variant="outline" size="sm" className="gap-1 text-xs" onClick={() => onChange([...itens, ""])}>
        <Plus className="h-3 w-3" /> Adicionar item
      </Button>
    </div>
  );
}

function ObjetivosForm({
  bloco,
  setDados,
}: {
  bloco: BlocoObjetivos;
  setDados: (d: BlocoObjetivos["dados"]) => void;
}) {
  const { dados } = bloco;
  return (
    <div className="space-y-3">
      <Campo label="Introdução">
        <Textarea rows={3} value={dados.introducao} onChange={(e) => setDados({ ...dados, introducao: e.target.value })} />
      </Campo>
      <ListaSimplesForm itens={dados.itens} onChange={(itens) => setDados({ ...dados, itens })} rotulo="Objetivos" />
    </div>
  );
}

function PorQueNosForm({
  bloco,
  setDados,
}: {
  bloco: BlocoPorQueNos;
  setDados: (d: BlocoPorQueNos["dados"]) => void;
}) {
  const { dados } = bloco;
  return (
    <div className="space-y-3">
      <Campo label="Texto de abertura">
        <Textarea rows={3} value={dados.texto} onChange={(e) => setDados({ ...dados, texto: e.target.value })} />
      </Campo>
      <ListaSimplesForm itens={dados.itens} onChange={(itens) => setDados({ ...dados, itens })} rotulo="Diferenciais" />
    </div>
  );
}

function SolucaoForm({
  bloco,
  setDados,
}: {
  bloco: BlocoSolucao;
  setDados: (d: BlocoSolucao["dados"]) => void;
}) {
  const { dados } = bloco;
  const setComponente = (i: number, patch: Partial<BlocoSolucao["dados"]["componentes"][number]>) =>
    setDados({
      ...dados,
      componentes: dados.componentes.map((c, j) => (j === i ? { ...c, ...patch } : c)),
    });

  return (
    <div className="space-y-3">
      <Campo label="Introdução">
        <Textarea rows={3} value={dados.introducao} onChange={(e) => setDados({ ...dados, introducao: e.target.value })} />
      </Campo>
      <Label className="text-xs">Componentes</Label>
      {dados.componentes.map((c, i) => (
        <div key={i} className="border border-border rounded-lg p-3 space-y-2 relative">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 absolute top-2 right-2 text-destructive"
            onClick={() => setDados({ ...dados, componentes: dados.componentes.filter((_, j) => j !== i) })}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
          <Campo label="Nome">
            <Input value={c.nome} onChange={(e) => setComponente(i, { nome: e.target.value })} />
          </Campo>
          <Campo label="Descrição">
            <Textarea rows={2} value={c.descricao} onChange={(e) => setComponente(i, { descricao: e.target.value })} />
          </Campo>
          <Campo label="Benefício">
            <Textarea rows={2} value={c.beneficio} onChange={(e) => setComponente(i, { beneficio: e.target.value })} />
          </Campo>
        </div>
      ))}
      <Button
        variant="outline"
        size="sm"
        className="gap-1 text-xs"
        onClick={() =>
          setDados({ ...dados, componentes: [...dados.componentes, { nome: "", descricao: "", beneficio: "" }] })
        }
      >
        <Plus className="h-3 w-3" /> Adicionar componente
      </Button>
    </div>
  );
}

function CronogramaForm({
  bloco,
  setDados,
}: {
  bloco: BlocoCronograma;
  setDados: (d: BlocoCronograma["dados"]) => void;
}) {
  const { dados } = bloco;
  const setFase = (i: number, patch: Partial<BlocoCronograma["dados"]["fases"][number]>) =>
    setDados({ fases: dados.fases.map((f, j) => (j === i ? { ...f, ...patch } : f)) });

  return (
    <div className="space-y-3">
      <Label className="text-xs">Fases</Label>
      {dados.fases.map((fase, i) => (
        <div key={i} className="border border-border rounded-lg p-3 space-y-2 relative">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 absolute top-2 right-2 text-destructive"
            onClick={() => setDados({ fases: dados.fases.filter((_, j) => j !== i) })}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
          <div className="grid grid-cols-2 gap-2 pr-8">
            <Campo label="Nome da fase">
              <Input value={fase.nome} onChange={(e) => setFase(i, { nome: e.target.value })} />
            </Campo>
            <Campo label="Duração (ex.: Semanas 1-2)">
              <Input value={fase.duracao} onChange={(e) => setFase(i, { duracao: e.target.value })} />
            </Campo>
          </div>
          <Campo label="Descrição">
            <Textarea rows={2} value={fase.descricao} onChange={(e) => setFase(i, { descricao: e.target.value })} />
          </Campo>
          <ListaSimplesForm
            itens={fase.entregas}
            onChange={(entregas) => setFase(i, { entregas })}
            rotulo="Entregas"
          />
        </div>
      ))}
      <Button
        variant="outline"
        size="sm"
        className="gap-1 text-xs"
        onClick={() =>
          setDados({ fases: [...dados.fases, { nome: "", duracao: "", descricao: "", entregas: [] }] })
        }
      >
        <Plus className="h-3 w-3" /> Adicionar fase
      </Button>
    </div>
  );
}

function ItensValorForm({
  rotulo,
  itens,
  onChange,
}: {
  rotulo: string;
  itens: { descricao: string; valor: number }[];
  onChange: (itens: { descricao: string; valor: number }[]) => void;
}) {
  return (
    <div className="space-y-2">
      <Label className="text-xs">{rotulo}</Label>
      {itens.map((item, i) => (
        <div key={i} className="flex gap-2 items-start">
          <Input
            className="flex-1"
            placeholder="Descrição"
            value={item.descricao}
            onChange={(e) => onChange(itens.map((it, j) => (j === i ? { ...it, descricao: e.target.value } : it)))}
          />
          <Input
            className="w-32"
            type="number"
            min={0}
            step="0.01"
            placeholder="Valor"
            value={item.valor || ""}
            onChange={(e) =>
              onChange(itens.map((it, j) => (j === i ? { ...it, valor: Number(e.target.value) || 0 } : it)))
            }
          />
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0 text-destructive"
            onClick={() => onChange(itens.filter((_, j) => j !== i))}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ))}
      <Button
        variant="outline"
        size="sm"
        className="gap-1 text-xs"
        onClick={() => onChange([...itens, { descricao: "", valor: 0 }])}
      >
        <Plus className="h-3 w-3" /> Adicionar item
      </Button>
    </div>
  );
}

function InvestimentoForm({
  bloco,
  setDados,
}: {
  bloco: BlocoInvestimento;
  setDados: (d: BlocoInvestimento["dados"]) => void;
}) {
  const { dados } = bloco;
  const setOpcional = (i: number, patch: Partial<BlocoInvestimento["dados"]["opcionais"][number]>) =>
    setDados({ ...dados, opcionais: dados.opcionais.map((o, j) => (j === i ? { ...o, ...patch } : o)) });

  return (
    <div className="space-y-4">
      <ItensValorForm
        rotulo="Setup (pagamento único)"
        itens={dados.setup.itens}
        onChange={(itens) => setDados({ ...dados, setup: { itens } })}
      />
      <ItensValorForm
        rotulo="Mensal recorrente"
        itens={dados.mensal.itens}
        onChange={(itens) => setDados({ ...dados, mensal: { itens } })}
      />

      <div className="space-y-2">
        <Label className="text-xs">Módulos opcionais (o cliente marca/desmarca no link público)</Label>
        {dados.opcionais.map((opcional, i) => (
          <div key={opcional.id} className="border border-border rounded-lg p-3 space-y-2 relative">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 absolute top-2 right-2 text-destructive"
              onClick={() => setDados({ ...dados, opcionais: dados.opcionais.filter((_, j) => j !== i) })}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
            <Campo label="Nome">
              <Input value={opcional.nome} onChange={(e) => setOpcional(i, { nome: e.target.value })} />
            </Campo>
            <Campo label="Descrição">
              <Textarea rows={2} value={opcional.descricao} onChange={(e) => setOpcional(i, { descricao: e.target.value })} />
            </Campo>
            <div className="grid grid-cols-2 gap-2">
              <Campo label="Cobrança">
                <Select
                  value={opcional.tipoCobranca}
                  onValueChange={(v) => setOpcional(i, { tipoCobranca: v as "mensal" | "unico" })}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unico">Única (setup)</SelectItem>
                    <SelectItem value="mensal">Mensal</SelectItem>
                  </SelectContent>
                </Select>
              </Campo>
              <Campo label="Valor">
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  value={opcional.valor || ""}
                  onChange={(e) => setOpcional(i, { valor: Number(e.target.value) || 0 })}
                />
              </Campo>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <Checkbox
                id={`sel-${opcional.id}`}
                checked={opcional.selecionadoPorPadrao}
                onCheckedChange={(v) => setOpcional(i, { selecionadoPorPadrao: v === true })}
              />
              <Label htmlFor={`sel-${opcional.id}`} className="text-xs font-normal">
                Selecionado por padrão
              </Label>
            </div>
          </div>
        ))}
        <Button
          variant="outline"
          size="sm"
          className="gap-1 text-xs"
          onClick={() =>
            setDados({
              ...dados,
              opcionais: [
                ...dados.opcionais,
                {
                  id: crypto.randomUUID(),
                  nome: "",
                  descricao: "",
                  tipoCobranca: "unico",
                  valor: 0,
                  selecionadoPorPadrao: false,
                },
              ],
            })
          }
        >
          <Plus className="h-3 w-3" /> Adicionar opcional
        </Button>
      </div>

      <Campo label="Observações (ex.: custos de APIs faturados à parte)">
        <Textarea rows={2} value={dados.observacoes} onChange={(e) => setDados({ ...dados, observacoes: e.target.value })} />
      </Campo>
    </div>
  );
}

function RodapeForm({
  bloco,
  setDados,
}: {
  bloco: BlocoRodape;
  setDados: (d: BlocoRodape["dados"]) => void;
}) {
  const { dados } = bloco;
  const usarEmpresa = bloco.config.usarDadosEmpresa;
  return (
    <div className="space-y-3">
      {usarEmpresa && (
        <p className="text-xs text-muted-foreground">
          Este bloco usa os dados de "Minha Empresa" automaticamente. Preencha abaixo apenas para
          sobrescrever.
        </p>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Campo label="Nome da empresa">
          <Input value={dados.nomeEmpresa} onChange={(e) => setDados({ ...dados, nomeEmpresa: e.target.value })} />
        </Campo>
        <Campo label="CNPJ">
          <Input value={dados.cnpj} onChange={(e) => setDados({ ...dados, cnpj: e.target.value })} />
        </Campo>
      </div>
      <Campo label="Endereço">
        <Input value={dados.endereco} onChange={(e) => setDados({ ...dados, endereco: e.target.value })} />
      </Campo>
      <div className="grid grid-cols-2 gap-2">
        <Campo label="E-mail">
          <Input value={dados.email} onChange={(e) => setDados({ ...dados, email: e.target.value })} />
        </Campo>
        <Campo label="Telefone">
          <Input value={dados.telefone} onChange={(e) => setDados({ ...dados, telefone: e.target.value })} />
        </Campo>
      </div>
      <Campo label="Site">
        <Input value={dados.site} onChange={(e) => setDados({ ...dados, site: e.target.value })} />
      </Campo>
    </div>
  );
}
