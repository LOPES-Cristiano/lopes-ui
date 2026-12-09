"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import Alert from "@/components/Alert";
import Confirm from "@/components/Confirm";
import Drawer from "@/components/Drawer";
import Modal from "@/components/Modal";
import FormModal, { FormSectionHeader } from "@/components/FormModal";
import UnsavedChangesDialog from "@/components/UnsavedChangesDialog";
import { CameraCaptureModal } from "@/components/CameraCaptureModal";
import PullToRefresh from "@/components/PullToRefresh";
import ButtonGroup from "@/components/ButtonGroup";
import ToggleGroup, { Toggle } from "@/components/ToggleGroup";
import SpeedDial from "@/components/SpeedDial";
import Swap from "@/components/Swap";
import Loading, { Spin } from "@/components/Loading";
import SortableList from "@/components/SortableList";
import State from "@/components/State";
import { type ResultStatus } from "@/components/state/Result";
import FloatButton, { FloatButtonGroup, BackTop } from "@/components/FloatButton";
import TextField from "@/components/form/TextField";
import SelectField from "@/components/form/SelectField";
import NumberField from "@/components/form/NumberField";
import Badge from "@/components/Badge";
import CodeBlock from "@/components/CodeBlock";
import toast, { ToastPreview } from "@/components/Toast";
import { useAsyncButton } from "@/hooks/useAsyncButton";
import {
  FileSearch,
  Lock,
  Unlock,
  AlertTriangle,
  Download,
  ArrowRight,
  ArrowUp,
  MousePointer2,
  Plus,
  Check,
  RefreshCw,
  Save,
  Pencil,
  Trash2,
  ExternalLink,
  Bell,
  Settings,
  Search,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  LayoutGrid,
  List,
  Table2,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  FilePlus,
  Printer,
  Share2,
  Send,
  Copy,
  ChevronDown,
} from "lucide-react";
import { SectionHeader, DemoCard, PropsTable } from "@/app/showcase/_shared";

function ModalAndFormModalDemo() {
  const [modalOpen, setModalOpen] = React.useState(false);
  const [modalSize, setModalSize] = React.useState<
    "compact" | "sm" | "md" | "lg"
  >("compact");
  const [formModalOpen, setFormModalOpen] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState("geral");
  const initialProductDesc = "Licença Enterprise Multi-Workspace";
  const [productDesc, setProductDesc] = React.useState(initialProductDesc);

  const tabs = [
    {
      id: "geral",
      label: "Dados Gerais",
      description: "Identificação e categoria",
    },
    {
      id: "estoque",
      label: "Planos & Limites",
      description: "Cotas e regiões",
      badge: 2,
    },
  ];

  return (
    <div className="flex flex-wrap gap-3">
      {(["compact", "sm", "md", "lg"] as const).map((sz) => (
        <Button
          key={sz}
          variant="outline"
          size="sm"
          onClick={() => {
            setModalSize(sz);
            setModalOpen(true);
          }}
        >
          Modal · {sz}
        </Button>
      ))}
      <Button
        variant="primary"
        size="sm"
        onClick={() => setFormModalOpen(true)}
      >
        FormModal (CRUD em Abas)
      </Button>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        size={modalSize}
        title="Detalhes da Implantação"
        description={`Visualizando em tamanho "${modalSize}" com pilha global de ESC`}
        footer={
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setModalOpen(false)}
            >
              Fechar
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setModalOpen(false);
                toast.success("Implantação confirmada!");
              }}
            >
              Confirmar Implantação
            </Button>
          </div>
        }
      >
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>
            Ambiente:{" "}
            <strong className="text-foreground">Lopes Cloud — Cluster us-east-1 (Produção)</strong>
          </p>
          <p>
            Serviços incluídos: API Gateway, Worker de Filas e Painel de
            Telemetria.
          </p>
        </div>
      </Modal>

      <FormModal
        open={formModalOpen}
        isDirty={productDesc !== initialProductDesc}
        onClose={() => {
          setFormModalOpen(false);
          setProductDesc(initialProductDesc);
        }}
        title="Cadastro de Produto"
        subtitle="Configuração padronizada do catálogo de serviços"
        code="PROD-8042"
        badge={<Badge dot tone="success" label="Ativo" />}
        avatar={{ initials: "LP" }}
        isEditing
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onBack={() => setActiveTab("geral")}
        onNext={() => setActiveTab("estoque")}
        onSave={() => {
          setFormModalOpen(false);
          setProductDesc(initialProductDesc);
          toast.success("Produto salvo com sucesso!");
        }}
      >
        {activeTab === "geral" ? (
          <div className="space-y-4">
            <FormSectionHeader
              title="Identificação do Serviço / Recurso"
              description="Preencha os dados principais para exibição no catálogo da plataforma."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextField
                label="Descrição Comercial"
                value={productDesc}
                onChange={(e) => setProductDesc(e.target.value)}
                required
              />
              <SelectField
                label="Setor"
                defaultValue="saas"
                options={[
                  { value: "cloud", label: "Infraestrutura & Cloud" },
                  { value: "saas", label: "Plataforma & SaaS" },
                  { value: "sec", label: "Segurança & Auditoria" },
                  { value: "data", label: "Dados & Analytics" },
                ]}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <FormSectionHeader
              title="Precificação por Plano"
              description="Valores mensais e anuais praticados nos planos comerciais."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <NumberField label="Plano Mensal" prefix="R$" value={2890} />
              <NumberField label="Plano Anual" prefix="R$" value={2950} />
            </div>
          </div>
        )}
      </FormModal>
    </div>
  );
}

function DrawerFormAndCameraDemo() {
  const [drawerFormOpen, setDrawerFormOpen] = React.useState(false);
  const [cameraOpen, setCameraOpen] = React.useState(false);
  const initialEngineer = "Carlos Eduardo (SRE)";
  const [engineer, setEngineer] = React.useState(initialEngineer);
  const [obs, setObs] = React.useState("");
  const drawerDirty = engineer !== initialEngineer || obs !== "";
  const closeDrawerForm = () => {
    setDrawerFormOpen(false);
    setEngineer(initialEngineer);
    setObs("");
  };

  return (
    <div className="flex flex-wrap gap-3">
      <Button
        variant="primary"
        size="sm"
        onClick={() => setDrawerFormOpen(true)}
      >
        Abrir Drawer (form)
      </Button>
      <Button variant="outline" size="sm" onClick={() => setCameraOpen(true)}>
        Abrir CameraCaptureModal
      </Button>

      <Drawer form
        open={drawerFormOpen}
        isDirty={drawerDirty}
        onClose={closeDrawerForm}
        title="Agendar Manutenção"
        description="Ordem de Serviço #OS-6912 · Ambiente de Produção"
        summary={
          <div className="flex items-center justify-between text-xs">
            <div>
              <p className="font-bold text-foreground">
                Cliente: Marcos Oliveira
              </p>
              <p className="text-muted-foreground">
                Contato: (11) 99214-8800 · São Paulo / SP · Montagem & Entrega
              </p>
            </div>
            <Badge dot tone="info" label="Agendado" />
          </div>
        }
        footer={
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={closeDrawerForm}
            >
              Cancelar
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                closeDrawerForm();
                toast.success("Manutenção agendada!");
              }}
            >
              Salvar Agendamento
            </Button>
          </div>
        }
      >
        <TextField
          label="Engenheiro Responsável"
          value={engineer}
          onChange={(e) => setEngineer(e.target.value)}
        />
        <TextField
          label="Observações de Acesso"
          placeholder="Ponto de referência da residência..."
          value={obs}
          onChange={(e) => setObs(e.target.value)}
        />
      </Drawer>

      <CameraCaptureModal
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        title="Capturar Comprovante de Entrega"
        description="Posicione o documento ou crachá de identificação no quadro central"
        onCapture={(file) => {
          toast.success(`Foto capturada: ${file.name}`);
          setCameraOpen(false);
        }}
      />
    </div>
  );
}

function DrawerDemo() {
  const [open, setOpen] = React.useState(false);
  const [side, setSide] = React.useState<"right" | "left" | "top" | "bottom">(
    "right",
  );
  const [size, setSize] = React.useState<"sm" | "md" | "lg" | "xl">("md");
  return (
    <div className="flex flex-wrap gap-3">
      {(["right", "left", "top", "bottom"] as const).map((s) => (
        <Button
          key={s}
          variant="outline"
          size="sm"
          onClick={() => {
            setSide(s);
            setSize("md");
            setOpen(true);
          }}
        >
          {s}
        </Button>
      ))}
      {(["sm", "md", "lg", "xl"] as const).map((sz) => (
        <Button
          key={sz}
          variant="secondary"
          size="sm"
          onClick={() => {
            setSide("right");
            setSize(sz);
            setOpen(true);
          }}
        >
          right · {sz}
        </Button>
      ))}
      <Button
        variant="primary"
        size="sm"
        onClick={() => {
          setSide("right");
          setSize("md");
          setOpen(true);
        }}
      >
        Com footer
      </Button>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        side={side}
        size={size}
        title="Drawer demo"
        description={`side="${side}" size="${size}"`}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button variant="primary" size="sm" onClick={() => setOpen(false)}>
              Confirmar
            </Button>
          </div>
        }
      >
        <p className="text-sm text-muted-foreground">
          Conteúdo do drawer. Pode conter formulários, listas, detalhes ou
          qualquer elemento React.
        </p>
      </Drawer>
    </div>
  );
}

function ConfirmDialogDemo({
  variant,
  triggerLabel,
  title,
  description,
  confirmLabel,
  loading,
  children,
}: {
  variant: "danger" | "warning" | "info";
  triggerLabel: string;
  title: string;
  description: string;
  confirmLabel?: string;
  loading?: boolean;
  children?: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const handleConfirm = () => {
    if (loading) {
      return new Promise<void>((resolve) =>
        setTimeout(() => {
          setOpen(false);
          toast("Ação confirmada!");
          resolve();
        }, 1800),
      );
    }
    setOpen(false);
    toast("Ação confirmada!");
  };
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        {triggerLabel}
      </Button>
      <Confirm
        open={open}
        tone={variant}
        title={title}
        description={description}
        confirmLabel={confirmLabel}
        onConfirm={handleConfirm}
        onCancel={() => setOpen(false)}
      >
        {children}
      </Confirm>
    </>
  );
}

/** Seções de demonstração da categoria "actions". Cada chave é o id da seção (âncora usada na showcase e em /components). */
export function useActionsSections(): Record<string, React.ReactNode> {
  const router = useRouter();
  const [alertDialogOpen, setAlertDialogOpen] = React.useState(false);
  const [alertDialogOpen2, setAlertDialogOpen2] = React.useState(false);

  const { loading, handleClick } = useAsyncButton(
    async () => {
      await new Promise((resolve) => setTimeout(resolve, 5000));
    },
    {
      timeout: 3000,
      timeoutMessage: "Ação demorou demais!",
      timeoutType: "error",
      onErrorMessage: "Erro inesperado!",
      onErrorType: "error",
    },
  );

  const notifySuccess = () =>
    toast.success("Deploy #LP-8492 concluído com sucesso!", {
      description: "Nova versão publicada no cluster de produção.",
      closeButton: true,
    });
  const notifyError = () =>
    toast.error("Falha ao sincronizar repositório", {
      description:
        "Não foi possível conectar ao servidor remoto. Tente novamente.",
      closeButton: true,
    });
  const notifyBasic = () =>
    toast("Chave de API copiada!", {
      description: "Escopo: read:metrics, write:deployments",
      icon: "🔑",
    });
  const notifyWarning = () =>
    toast.warning("Cota de requisições próxima do limite", {
      description:
        "O workspace atingiu 88% do limite mensal contratado.",
      closeButton: true,
    });
  const notifyInfo = () =>
    toast.info("Nova atualização do Lopes UI disponível", {
      description: "Versão 2.1 inclui novos componentes e melhorias de performance.",
      action: {
        label: "Atualizar",
        onClick: () => toast.success("Atualização iniciada!"),
      },
    });
  const notifyAction = () =>
    toast.success("Registro movido para arquivados.", {
      description: "Projeto: Portal de Analytics v2.",
      action: {
        label: "Desfazer",
        onClick: () => toast.success("Registro restaurado com sucesso!"),
      },
    });
  const notifyLoading = () => {
    const id = toast.loading("Compilando pacotes...", {
      description: "Executando validação de tipos e bundle ESM",
    });
    setTimeout(
      () =>
        toast.success("Build finalizado com sucesso!", {
          id,
          description: "Artefatos prontos para publicação.",
          closeButton: true,
        }),
      2000,
    );
  };
  const notifyPromise = () => {
    const p = new Promise<string>((resolve, reject) => {
      setTimeout(
        () =>
          Math.random() > 0.25 ? resolve("ok") : reject(new Error("fail")),
        1500,
      );
    });
    toast.promise(
      p,
      {
        loading: "Salvando configurações...",
        success: "Configurações salvas e aplicadas!",
        error: "Erro ao salvar preferências no servidor.",
      },
      { closeButton: true },
    );
  };
  const notifyBig = () =>
    toast("Janela de manutenção programada agendada", {
      description:
        "O cluster primário passará por atualização automática de segurança no domingo às 02:00 UTC sem impacto esperado na disponibilidade dos serviços.",
      duration: 6000,
      closeButton: true,
    });
  const notifyStyled = () =>
    toast("Modo noturno ativado no painel", {
      icon: "🌙",
      duration: 4000,
      closeButton: true,
    });

    return {
    "button": (
<section id="button">
          <SectionHeader
            label="Button"
            title="Button"
            description="Botão base da biblioteca. Suporta variantes, tamanhos, ícones esquerdo/direito e estado de carregamento assíncrono."
          />

          <DemoCard
            id="button-variants"
            title="Variantes"
            code={`import Button from "@/components/Button";

<div className="flex flex-wrap items-center gap-3">
  <Button>Default</Button>
  <Button variant="primary">Primary</Button>
  <Button variant="secondary">Secondary</Button>
  <Button variant="outline">Outline</Button>
  <Button variant="ghost">Ghost</Button>
  <Button variant="destructive">Destructive</Button>
</div>`}
          >
            <div className="flex flex-wrap gap-3 items-center">
              <Button onClick={() => toast("clicou")}>Default</Button>
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Destructive</Button>
            </div>
          </DemoCard>

          <DemoCard
            id="button-sizes"
            title="Tamanhos"
            code={`import Button from "@/components/Button";

<div className="flex flex-wrap gap-3 items-end">
  <Button size="sm">Small</Button>
  <Button size="md">Medium</Button>
  <Button size="lg">Large</Button>
</div>`}
          >
            <div className="flex flex-wrap gap-3 items-end">
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
            </div>
          </DemoCard>

          <DemoCard
            id="button-icons"
            title="Com ícones e loading"
            code={`import Button from "@/components/Button";
import { Download, MousePointer2 } from "lucide-react";

<div className="flex flex-wrap gap-3 items-center">
  <Button leftIcon={<MousePointer2 size={16} />} variant="primary">Ação</Button>
  <Button rightIcon={<Download size={16} />} variant="outline">Baixar</Button>
  <Button loading={isLoading} onClick={handleSave} variant="primary">Salvar</Button>
</div>`}
          >
            <div className="flex flex-wrap gap-3 items-center">
              <Button leftIcon={<MousePointer2 size={16} />} variant="primary">
                Ação
              </Button>
              <Button rightIcon={<Download size={16} />} variant="outline">
                Baixar
              </Button>
              <Button loading={loading} onClick={handleClick} variant="primary">
                Async (3s timeout)
              </Button>
            </div>
          </DemoCard>

          <DemoCard
            id="button-semantic"
            title="Cores semânticas"
            code={`import Button from "@/components/Button";
import { Check, AlertTriangle, Trash2 } from "lucide-react";

<div className="flex flex-wrap gap-3 items-center">
  <Button variant="success" leftIcon={<Check size={15} />}>Confirmar</Button>
  <Button variant="warning" leftIcon={<AlertTriangle size={15} />}>Atenção</Button>
  <Button variant="destructive" leftIcon={<Trash2 size={15} />}>Excluir</Button>
</div>`}
          >
            <div className="flex flex-wrap gap-3 items-center">
              <Button variant="success" leftIcon={<Check size={15} />}>
                Confirmar
              </Button>
              <Button variant="success-outline" leftIcon={<Check size={15} />}>
                Confirmar
              </Button>
              <Button variant="warning" leftIcon={<AlertTriangle size={15} />}>
                Atenção
              </Button>
              <Button
                variant="warning-outline"
                leftIcon={<AlertTriangle size={15} />}
              >
                Atenção
              </Button>
              <Button variant="info" leftIcon={<Bell size={15} />}>
                Informação
              </Button>
              <Button variant="info-outline" leftIcon={<Bell size={15} />}>
                Informação
              </Button>
              <Button variant="destructive" leftIcon={<Trash2 size={15} />}>
                Excluir
              </Button>
            </div>
          </DemoCard>

          <DemoCard
            id="button-pill"
            title="Pill (arredondado)"
            code={`import Button from "@/components/Button";

<div className="flex flex-wrap gap-3 items-center">
  <Button pill variant="primary">Primary</Button>
  <Button pill variant="success">Sucesso</Button>
  <Button pill variant="warning">Aviso</Button>
  <Button pill variant="outline">Outline</Button>
</div>`}
          >
            <div className="flex flex-wrap gap-3 items-center">
              <Button pill variant="primary">
                Primary
              </Button>
              <Button pill variant="success">
                Sucesso
              </Button>
              <Button pill variant="warning">
                Aviso
              </Button>
              <Button pill variant="outline">
                Outline
              </Button>
              <Button pill variant="ghost">
                Ghost
              </Button>
              <Button pill variant="destructive">
                Excluir
              </Button>
              <Button pill variant="primary" leftIcon={<Plus size={15} />}>
                Novo item
              </Button>
              <Button
                pill
                variant="success-outline"
                leftIcon={<Check size={15} />}
                size="sm"
              >
                Aprovado
              </Button>
            </div>
          </DemoCard>

          <DemoCard
            id="button-square"
            title=" Formatos (square, circle, wide) & Loading Text"
            code={`import Button from "@/components/Button";
import { Plus, Search } from "lucide-react";

<div className="flex flex-wrap gap-3 items-center">
  <Button shape="square" variant="primary" aria-label="Adicionar"><Plus size={16} /></Button>
  <Button shape="circle" variant="outline" aria-label="Buscar"><Search size={16} /></Button>
  <Button shape="wide" variant="primary">Continuar</Button>
  <Button loading loadingText="Salvando..." variant="primary">Salvar</Button>
</div>`}
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3 items-center">
                <Button shape="square" variant="primary" aria-label="Adicionar">
                  <Plus size={16} />
                </Button>
                <Button
                  shape="square"
                  variant="default"
                  aria-label="Configurações"
                >
                  <Settings size={16} />
                </Button>
                <Button shape="square" variant="outline" aria-label="Buscar">
                  <Search size={16} />
                </Button>
                <Button shape="circle" variant="primary" aria-label="Adicionar">
                  <Plus size={16} />
                </Button>
                <Button shape="circle" variant="secondary" aria-label="Salvar">
                  <Save size={16} />
                </Button>
                <Button shape="circle" variant="outline" aria-label="Atualizar">
                  <RefreshCw size={16} />
                </Button>
                <Button shape="circle" variant="success" aria-label="Confirmar">
                  <Check size={16} />
                </Button>
                <Button shape="circle" variant="warning" aria-label="Atenção">
                  <AlertTriangle size={16} />
                </Button>
                <Button
                  shape="circle"
                  variant="destructive"
                  aria-label="Excluir"
                >
                  <Trash2 size={16} />
                </Button>
              </div>
              <div className="flex flex-wrap gap-3 items-center pt-2 border-t border-border">
                <Button wide variant="primary" leftIcon={<Save size={16} />}>
                  Salvar Pedido (Wide)
                </Button>
                <Button
                  loading
                  loadingText="Emitindo NF-e..."
                  variant="outline"
                >
                  Emitir Nota
                </Button>
              </div>
            </div>
          </DemoCard>

          <DemoCard
            id="button-link"
            title="Link"
            code={`import Button from "@/components/Button";
import { ArrowRight, ExternalLink } from "lucide-react";

<div className="flex flex-wrap gap-4 items-center">
  <Button variant="link">Ver mais</Button>
  <Button variant="link" rightIcon={<ArrowRight size={14} />}>Saiba mais</Button>
  <Button variant="link" rightIcon={<ExternalLink size={14} />}>Abrir em nova aba</Button>
</div>`}
          >
            <div className="flex flex-wrap gap-4 items-center">
              <Button variant="link">Ver mais</Button>
              <Button variant="link" rightIcon={<ArrowRight size={14} />}>
                Saiba mais
              </Button>
              <Button variant="link" rightIcon={<ExternalLink size={14} />}>
                Abrir em nova aba
              </Button>
              <Button variant="link" onClick={() => toast("Cancelado")}>
                Cancelar
              </Button>
            </div>
          </DemoCard>

          <DemoCard
            id="button-disabled"
            title="Estado desabilitado"
            code={`import Button from "@/components/Button";

<div className="flex flex-wrap gap-3 items-center">
  <Button disabled>Default</Button>
  <Button disabled variant="primary">Primary</Button>
  <Button disabled variant="success">Sucesso</Button>
  <Button disabled variant="warning">Aviso</Button>
</div>`}
          >
            <div className="flex flex-wrap gap-3 items-center">
              <Button disabled>Default</Button>
              <Button disabled variant="primary">
                Primary
              </Button>
              <Button disabled variant="success">
                Sucesso
              </Button>
              <Button disabled variant="warning">
                Aviso
              </Button>
              <Button disabled variant="outline">
                Outline
              </Button>
              <Button disabled variant="ghost">
                Ghost
              </Button>
              <Button disabled variant="destructive">
                Excluir
              </Button>
              <Button disabled variant="link">
                Link
              </Button>
            </div>
          </DemoCard>

          <DemoCard
            id="button-fullwidth"
            title="Largura total"
            code={`import Button from "@/components/Button";
import { Save } from "lucide-react";

<div className="space-y-2 max-w-sm">
  <Button variant="primary" className="w-full" leftIcon={<Save size={15} />}>Salvar alterações</Button>
  <Button variant="outline" className="w-full">Cancelar</Button>
</div>`}
          >
            <div className="space-y-2 max-w-sm">
              <Button
                variant="primary"
                className="w-full"
                leftIcon={<Save size={15} />}
              >
                Salvar alterações
              </Button>
              <Button variant="outline" className="w-full">
                Cancelar
              </Button>
              <Button
                variant="success"
                className="w-full"
                leftIcon={<Check size={15} />}
              >
                Confirmar pedido
              </Button>
            </div>
          </DemoCard>

          <DemoCard
            id="button-dashed-tonal"
            title="Variantes Dashed, Tonal (Filled), Shape Round & Danger Outline/Ghost"
            code={`import Button from "@/components/Button";
import { Plus, Trash2 } from "lucide-react";

<div className="flex flex-wrap items-center gap-3">
  <Button variant="dashed" leftIcon={<Plus size={15} />}>Adicionar Item</Button>
  <Button variant="tonal">Filtro aplicado</Button>
  <Button variant="destructive-outline" leftIcon={<Trash2 size={15} />}>Revogar</Button>
</div>`}
          >
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="dashed" leftIcon={<Plus size={15} />} onClick={() => toast("Novo ambiente adicionado")}>
                Adicionar Ambiente (Dashed)
              </Button>
              <Button variant="tonal" onClick={() => toast("Filtro aplicado")}>
                Tonal / Filled
              </Button>
              <Button variant="primary" shape="round" leftIcon={<Check size={15} />}>
                Shape Round
              </Button>
              <Button variant="danger-outline" leftIcon={<Trash2 size={15} />}>
                Danger Outline
              </Button>
              <Button variant="danger-dashed">
                Danger Dashed
              </Button>
              <Button variant="danger-ghost">
                Danger Ghost
              </Button>
            </div>
          </DemoCard>

          <div id="button-props" className="mt-6">
            <PropsTable
              rows={[
                [
                  "variant",
                  "string",
                  "default",
                  "solid | outline | ghost | dashed | tonal | filled | primary | secondary | destructive | danger-outline | danger-dashed | danger-ghost | success | success-outline | warning | warning-outline | info | info-outline | link",
                ],
                ["size", "string", "md", "sm | md | lg"],
                ["shape", "string", "default", "default | round | circle | square"],
                ["pill", "boolean", "false", "Forma pill — rounded-full (atalho para shape='round')"],
                [
                  "square",
                  "boolean",
                  "false",
                  "Modo só-ícone — padding igual, sem min-w",
                ],
                ["leftIcon", "ReactNode", "—", "Ícone à esquerda do label"],
                ["rightIcon", "ReactNode", "—", "Ícone à direita do label"],
                [
                  "loading",
                  "boolean",
                  "false",
                  "Exibe spinner e desabilita o botão",
                ],
                ["disabled", "boolean", "false", "Desabilita o botão"],
                [
                  "componentId",
                  "string",
                  "—",
                  "ID para inventário de componentes",
                ],
              ]}
            />
          </div>

          <div className="mt-6">
            <CodeBlock
              filename="Button.tsx"
              language="tsx"
              code={`<Button\n  variant="primary"\n  size="lg"\n  leftIcon={<Download size={16} />}\n  loading={isSaving}\n  onClick={handleSave}\n>\n  Salvar alterações\n</Button>`}
            />
          </div>
        </section>
    ),
    "action-button": (
<section id="action-button">
          <SectionHeader
            label="Button"
            title="Tooltip & Confirmação"
            description="Button suporta tooltip de hover e diálogo de confirmação nativamente via props tooltip e confirm. Combine com square para ícones compactos."
          />

          <DemoCard
            id="action-examples"
            title="Exemplos"
            code={`import Button from "@/components/Button";
import { Download } from "lucide-react";

<Button
  square
  leftIcon={<Download />}
  tooltip="Download"
  aria-label="Baixar relatório"
  confirm={{
    title: "Iniciar download?",
    description: "O arquivo CSV será gerado e baixado.",
    onConfirm: () => downloadReport(),
  }}
/>`}
          >
            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex flex-col items-center gap-1">
                <Button
                  square
                  leftIcon={<Download />}
                  tooltip="Download"
                  aria-label="Download file"
                  confirm={{
                    title: "Iniciar download?",
                    description: "Deseja iniciar o download do arquivo?",
                  }}
                  onClick={() => toast.success("Download iniciado")}
                  componentId="demo.action.download"
                />
                <span className="text-xs text-muted-foreground">Com confirm</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Button
                  square
                  leftIcon={<ArrowUp />}
                  tooltip="Topo"
                  aria-label="Back to top"
                  onClick={() =>
                    window.scrollTo({ top: 0, behavior: "smooth" })
                  }
                  variant="ghost"
                />
                <span className="text-xs text-muted-foreground">Ghost</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Button
                  square
                  leftIcon={<AlertTriangle />}
                  tooltip="Atenção"
                  aria-label="Warning"
                  onClick={() => toast.error("Ação perigosa!")}
                  variant="destructive"
                />
                <span className="text-xs text-muted-foreground">Destructive</span>
              </div>
            </div>
          </DemoCard>

          <div id="action-props" className="mt-6">
            <PropsTable
              rows={[
                ["tooltip", "string", "—", "Texto do tooltip ao hover"],
                [
                  "confirm",
                  "boolean | object",
                  "—",
                  "Exibe diálogo de confirmação antes do onClick",
                ],
                [
                  "square",
                  "boolean",
                  "false",
                  "Padding igual em todos os lados (ideal para ícones)",
                ],
                [
                  "aria-label",
                  "string",
                  "—",
                  "Label acessível para screen readers",
                ],
                [
                  "componentId",
                  "string",
                  "—",
                  "ID para inventário de componentes",
                ],
              ]}
            />
          </div>

          <div className="mt-6">
            <CodeBlock
              filename="Button.tsx"
              language="tsx"
              code={`<Button\n  square\n  leftIcon={<Trash2 />}\n  tooltip="Excluir registro"\n  aria-label="Excluir"\n  variant="destructive"\n  confirm={{\n    title: "Excluir registro?",\n    description: "Esta ação não pode ser desfeita.",\n    confirmLabel: "Excluir",\n  }}\n  onClick={handleDelete}\n/>`}
            />
          </div>
        </section>
    ),
    "button-group": (
<section id="button-group" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
          <SectionHeader
            label="ButtonGroup"
            title="ButtonGroup"
            description="Agrupamento coeso de botões com fusão automática de bordas (attached) ou espaçamento uniforme, ideal para barras de ações, paginação compacta e split-buttons."
          />

          <DemoCard
            id="button-group-demo"
            title="Horizontal (Attached), Split Button e Vertical"
            code={`import ButtonGroup from "@/components/ButtonGroup";
import Button from "@/components/Button";

<ButtonGroup>
  <Button variant="outline" size="sm">Visualizar</Button>
  <Button variant="outline" size="sm">Editar</Button>
  <Button variant="outline" size="sm">Exportar</Button>
</ButtonGroup>`}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-start">
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-muted-foreground">
                  Ações de Documento (Attached)
                </p>
                <ButtonGroup>
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<FilePlus size={14} />}
                    onClick={() => toast("Novo documento")}
                  >
                    Novo
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Printer size={14} />}
                    onClick={() => toast("Imprimindo...")}
                  >
                    Imprimir
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Share2 size={14} />}
                    onClick={() => toast("Link copiado")}
                  >
                    Compartilhar
                  </Button>
                </ButtonGroup>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-medium text-muted-foreground">
                  Split Button (Ação Principal + Menu)
                </p>
                <ButtonGroup>
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<Send size={14} />}
                    onClick={() =>
                      toast.success("Deploy iniciado com sucesso!")
                    }
                  >
                    Publicar Release
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    shape="square"
                    aria-label="Mais opções"
                    className="border-l border-primary-foreground/20"
                    onClick={() => toast("Opções de publicação")}
                  >
                    <ChevronDown size={14} />
                  </Button>
                </ButtonGroup>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-medium text-muted-foreground">
                  Orientação Vertical
                </p>
                <ButtonGroup orientation="vertical">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Copy size={14} />}
                  >
                    Duplicar Registro
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Download size={14} />}
                  >
                    Exportar JSON
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    leftIcon={<Trash2 size={14} />}
                  >
                    Arquivar Projeto
                  </Button>
                </ButtonGroup>
              </div>
            </div>
          </DemoCard>

          <CodeBlock
            filename="ButtonGroup.tsx"
            language="tsx"
            code={`<ButtonGroup>
  <Button variant="outline" size="sm">Novo</Button>
  <Button variant="outline" size="sm">Imprimir</Button>
  <Button variant="outline" size="sm">Compartilhar</Button>
</ButtonGroup>`}
          />
        </section>
    ),
    "toggle-group": (
<section id="toggle-group" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
          <SectionHeader
            label="ToggleGroup"
            title="Toggle & ToggleGroup"
            description="Botões de alternância de estado (pressionado/não pressionado) individuais ou em grupo com seleção única (single) ou múltipla (multiple)."
          />

          <DemoCard
            id="toggle-group-demo"
            title="Seleção Única (Visualização) e Múltipla (Formatação)"
            code={`import { useState } from "react";
import ToggleGroup from "@/components/ToggleGroup";
import { LayoutGrid, List } from "lucide-react";

const [view, setView] = useState("grid");

<ToggleGroup
  type="single"
  value={view}
  onValueChange={setView}
  items={[
    { value: "grid", label: "Grade", icon: <LayoutGrid size={15} /> },
    { value: "list", label: "Lista", icon: <List size={15} /> },
  ]}
/>`}
          >
            <ToggleGroupShowcaseDemo />
          </DemoCard>

          <CodeBlock
            filename="ToggleGroup.tsx"
            language="tsx"
            code={`<ToggleGroup
  type="single"
  value={view}
  onValueChange={(val) => val && setView(val)}
  options={[
    { value: "grid", label: "Grade", icon: <LayoutGrid size={14} /> },
    { value: "list", label: "Lista", icon: <List size={14} /> },
    { value: "table", label: "Tabela", icon: <Table2 size={14} /> },
  ]}
/>`}
          />
        </section>
    ),
    "alerts": (
<section id="alerts" className="space-y-10 pb-10 sm:pb-14">
          <div>
            <h2 className="text-2xl font-bold text-foreground">
              Alert
            </h2>
            <p className="mt-1 text-muted-foreground">
              Notificações inline ou modais com variantes semânticas, ações e
              dismiss.
            </p>
          </div>

          {/* Variants */}
          <DemoCard
            id="alert-variants"
            title="Variantes inline"
            code={`import Alert from "@/components/Alert";

<div className="space-y-3">
  <Alert
    variant="info"
    title="Atualização disponível"
    description="A versão 2.4 da plataforma já está pronta para implantação."
    dismissible
  />
  <Alert
    variant="success"
    title="Deploy concluído"
    description="Todos os serviços do cluster responderam aos health checks."
    dismissible
  />
  <Alert
    variant="warning"
    title="Limite próximo"
    description="O workspace atingiu 85% da cota mensal de requisições."
    dismissible
  />
  <Alert
    variant="danger"
    title="Falha na sincronização"
    description="Não foi possível autenticar com o provedor externo."
    dismissible
  />
</div>`}
          >
            <div className="space-y-3">
              <Alert
                variant="info"
                title="Informação"
                description="Esta é uma mensagem informativa para o usuário."
                dismissible
              />
              <Alert
                variant="success"
                title="Sucesso!"
                description="Operação concluída com êxito."
                dismissible
              />
              <Alert
                variant="warning"
                title="Atenção"
                description="Verifique os dados antes de continuar."
                dismissible
              />
              <Alert
                variant="danger"
                title="Erro"
                description="Não foi possível processar a solicitação."
                dismissible
              />
              <Alert
                variant="neutral"
                title="Nota"
                description="Nenhuma ação é necessária no momento."
                dismissible
              />
            </div>
          </DemoCard>

          {/* With actions */}
          <div id="alert-actions" className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">
              Com ações
            </h3>
            <div className="space-y-3">
              <Alert
                variant="warning"
                title="Sessão expirando"
                description="Você será desconectado em 5 minutos por inatividade."
                actions={[
                  {
                    label: "Renovar sessão",
                    onClick: () => toast.success("Sessão renovada!"),
                  },
                  {
                    label: "Sair agora",
                    onClick: () => toast("Saindo…"),
                    variant: "ghost",
                  },
                ]}
              />
              <Alert
                variant="danger"
                title="Ação irreversível"
                description="Esta operação não pode ser desfeita após confirmação."
                actions={[
                  {
                    label: "Confirmar",
                    onClick: () => toast.error("Excluído!"),
                  },
                  { label: "Cancelar", onClick: () => {}, variant: "ghost" },
                ]}
              />
            </div>
          </div>

          {/* Dialog mode */}
          <div id="alert-dialog" className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">
              Modo Dialog
            </h3>
            <div className="flex flex-wrap gap-3 p-6 bg-surface rounded-[var(--radius-card)] border border-border">
              <button
                type="button"
                onClick={() => setAlertDialogOpen(true)}
                className="px-4 py-2 rounded-[var(--radius-control)] bg-warning text-warning-foreground text-sm font-medium hover:bg-warning-hover transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                Abrir alerta de aviso
              </button>
              <button
                type="button"
                onClick={() => setAlertDialogOpen2(true)}
                className="px-4 py-2 rounded-[var(--radius-control)] bg-danger text-danger-foreground text-sm font-medium hover:bg-danger-hover transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              >
                Abrir alerta de perigo
              </button>
            </div>

            <Alert
              dialog
              open={alertDialogOpen}
              onClose={() => setAlertDialogOpen(false)}
              variant="warning"
              title="Confirmar alterações?"
              description="As alterações feitas serão salvas permanentemente. Esta ação não pode ser desfeita facilmente."
              actions={[
                {
                  label: "Salvar mesmo assim",
                  onClick: () => {
                    toast.success("Salvo!");
                    setAlertDialogOpen(false);
                  },
                },
                {
                  label: "Cancelar",
                  onClick: () => setAlertDialogOpen(false),
                  variant: "ghost",
                },
              ]}
            />
            <Alert
              dialog
              open={alertDialogOpen2}
              onClose={() => setAlertDialogOpen2(false)}
              variant="danger"
              title="Excluir conta?"
              description="Todos os seus dados serão permanentemente apagados. Esta ação não pode ser desfeita."
              actions={[
                {
                  label: "Sim, excluir",
                  onClick: () => {
                    toast.error("Conta excluída!");
                    setAlertDialogOpen2(false);
                  },
                },
                {
                  label: "Não, manter",
                  onClick: () => setAlertDialogOpen2(false),
                  variant: "ghost",
                },
              ]}
            />
          </div>

          {/* Banner mode + closeText */}
          <div id="alert-banner" className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">
              Modo Banner Edge-to-Edge &amp; <code className="text-sm font-mono">closeText</code>
            </h3>
            <AlertBannerShowcaseDemo />
          </div>

          <div id="alert-props" className="space-y-4">
            <PropsTable
              rows={[
                ["title", "string", "—", "Título do alerta"],
                ["description", "string | ReactNode", "—", "Texto descritivo"],
                [
                  "variant",
                  "'info'|'tip'|'success'|'warning'|'danger'|'neutral'",
                  "'info'",
                  "Estilo semântico",
                ],
                [
                  "banner",
                  "boolean",
                  "false",
                  "Modo faixa de aviso edge-to-edge (sem arredondamento lateral)",
                ],
                [
                  "closeText",
                  "ReactNode",
                  "—",
                  "Substitui o ícone × por botão textual de fechamento (ex.: 'Entendi')",
                ],
                [
                  "icon",
                  "LucideIcon | ReactNode | null | false",
                  "—",
                  "Override do ícone padrão (null ou false remove o ícone)",
                ],
                [
                  "dismissible",
                  "boolean",
                  "false",
                  "Exibe botão × para fechar",
                ],
                ["onDismiss", "() => void", "—", "Callback ao fechar"],
                ["actions", "AlertAction[] | ReactNode", "—", "Botões de ação inline ou qualquer nó customizado"],
                ["collapsible", "boolean", "false", "Permite recolher/expandir o corpo (descrição, children e ações)"],
                ["defaultOpen", "boolean", "true", "Estado inicial quando collapsible"],
                ["accent", "'none'|'left'|'top'", "'none'", "Borda de destaque colorida (substitui o antigo accentBorder do Callout)"],
                [
                  "dialog",
                  "boolean",
                  "false",
                  "Renderiza como modal em vez de banner",
                ],
                [
                  "open",
                  "boolean",
                  "—",
                  "Controla visibilidade (necessário com dialog)",
                ],
                ["onClose", "() => void", "—", "Callback para fechar o dialog"],
                ["className", "string", "—", "Classes adicionais"],
                [
                  "componentId",
                  "string",
                  "—",
                  "Identificador de controle de acesso",
                ],
              ]}
            />
            <CodeBlock
              code={`import Alert from "@/components/Alert";

// Inline
<Alert variant="success" title="Tudo certo!" description="Operação concluída." dismissible />

// Com ações
<Alert
  variant="warning"
  title="Sessão expirando"
  description="Você será desconectado em breve."
  actions={[
    { label: "Renovar", onClick: handleRenew },
    { label: "Sair", onClick: handleLogout, variant: "ghost" },
  ]}
/>

// Dialog (modal)
const [open, setOpen] = useState(false);
<Alert
  dialog
  open={open}
  onClose={() => setOpen(false)}
  variant="danger"
  title="Excluir?"
  description="Esta ação não pode ser desfeita."
  actions={[
    { label: "Confirmar", onClick: handleConfirm },
    { label: "Cancelar", onClick: () => setOpen(false), variant: "ghost" },
  ]}
/>`}
            />
          </div>
        </section>
    ),
    "confirm-dialog": (
<section id="confirm-dialog" className="space-y-10 pb-10 sm:pb-14">
          <SectionHeader
            label="Utilitários"
            title="Confirm · mode=dialog"
            description="Dialog de confirmação focado em ações destrutivas. Suporta variantes danger, warning e info, estado de loading, conteúdo extra e foco automático no botão Cancelar."
          />

          <DemoCard
            id="confirm-dialog-danger"
            title="Variantes (Danger, Warning, Info) & Loading Simulado"
            code={`import { useState } from "react";
import Button from "@/components/Button";
import Confirm from "@/components/Confirm";

const [open, setOpen] = useState(false);

<Button variant="destructive" onClick={() => setOpen(true)}>
  Excluir projeto
</Button>

<Confirm
  open={open}
  tone="danger"
  title="Excluir projeto?"
  description="Esta ação não pode ser desfeita. Todos os registros vinculados serão removidos."
  confirmLabel="Excluir"
  onConfirm={async () => {
    await deleteProject();
    setOpen(false);
  }}
  onCancel={() => setOpen(false)}
/>`}
          >
            <div className="p-6 flex flex-wrap items-center gap-3">
              <ConfirmDialogDemo
                variant="danger"
                triggerLabel="Excluir registro (Danger)"
                title="Excluir registro?"
                description="Esta ação não pode ser desfeita. O registro será removido permanentemente."
                confirmLabel="Excluir"
              />
              <ConfirmDialogDemo
                variant="warning"
                triggerLabel="Arquivar projeto (Warning)"
                title="Arquivar projeto?"
                description="O projeto será movido para a área de arquivados e ficará inacessível para a equipe."
                confirmLabel="Arquivar"
              />
              <ConfirmDialogDemo
                variant="info"
                triggerLabel="Reatribuir responsável (Info)"
                title="Reatribuir responsável?"
                description="O responsável atual será notificado e perderá o acesso de edição ao item."
                confirmLabel="Reatribuir"
              />
              <ConfirmDialogDemo
                variant="info"
                triggerLabel="Enviar para revisão (Info)"
                title="Enviar para revisão?"
                description="O documento seguirá para a fila de aprovação e não poderá ser editado durante o processo."
                confirmLabel="Enviar"
              />
              <ConfirmDialogDemo
                variant="danger"
                loading
                triggerLabel="Cancelar contrato (Loading + Extra)"
                title="Cancelar contrato #CT-0042?"
                description="Ao confirmar, as seguintes consequências serão aplicadas:"
                confirmLabel="Confirmar cancelamento"
              >
                <ul className="mt-2 space-y-1 list-disc pl-4 text-sm text-muted-foreground">
                  <li>Todos os serviços associados serão suspensos</li>
                  <li>O cliente receberá um e-mail de notificação</li>
                  <li>O faturamento será encerrado no ciclo atual</li>
                </ul>
              </ConfirmDialogDemo>
            </div>
          </DemoCard>

          <div id="confirm-dialog-props" className="space-y-4">
            <h3 className="text-base font-semibold text-foreground">
              Props
            </h3>
            <PropsTable
              rows={[
                ["open", "boolean", "—", "Controla visibilidade"],
                ["title", "string", "—", "Título do dialog"],
                ["description", "string", "—", "Texto descritivo"],
                [
                  "children",
                  "ReactNode",
                  "—",
                  "Conteúdo extra abaixo da descrição",
                ],
                [
                  "variant",
                  "'danger'|'warning'|'info'",
                  "'danger'",
                  "Tom visual e cor do botão confirmar",
                ],
                [
                  "icon",
                  "LucideIcon",
                  "—",
                  "Ícone custom (sobrescreve preset)",
                ],
                [
                  "confirmLabel",
                  "string",
                  "'Confirmar'",
                  "Label do botão confirmar",
                ],
                [
                  "cancelLabel",
                  "string",
                  "'Cancelar'",
                  "Label do botão cancelar",
                ],
                [
                  "loading",
                  "boolean",
                  "false",
                  "Estado de loading externo no confirmar",
                ],
                [
                  "onConfirm",
                  "() => void | Promise<void>",
                  "—",
                  "Callback de confirmação (suporta async)",
                ],
                ["onCancel", "() => void", "—", "Callback de cancelamento"],
              ]}
            />
          </div>
        </section>
    ),
    "drawer": (
<section id="drawer" className="scroll-mt-20">
          <SectionHeader
            label="Componente"
            title="Drawer"
            description="Painel lateral deslizante com backdrop, Escape, slot de footer e 4 lados (right, left, top, bottom)."
          />

          <DemoCard
            id="drawer-demo"
            title="Demo interativo"
            code={`import { useState } from "react";
import Button from "@/components/Button";
import Drawer from "@/components/Drawer";

const [open, setOpen] = useState(false);

<Button variant="primary" onClick={() => setOpen(true)}>
  Abrir detalhes
</Button>

<Drawer
  open={open}
  onClose={() => setOpen(false)}
  side="right"
  size="md"
  title="Configurações do Workspace"
  description="Gerencie limites, chaves de API e webhooks."
  footer={
    <div className="flex justify-end gap-2">
      <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
        Cancelar
      </Button>
      <Button variant="primary" size="sm" onClick={() => setOpen(false)}>
        Salvar
      </Button>
    </div>
  }
>
  <p className="text-sm text-muted-foreground">
    Conteúdo do painel lateral.
  </p>
</Drawer>`}
          >
            <DrawerDemo />
          </DemoCard>

          <div id="drawer-props" className="space-y-4">
            <h3 className="text-base font-semibold text-foreground">
              Props
            </h3>
            <PropsTable
              rows={[
                ["open", "boolean", "—", "Controla visibilidade"],
                [
                  "onClose",
                  "() => void",
                  "—",
                  "Chamado ao fechar (Escape ou backdrop)",
                ],
                [
                  "side",
                  '"right"|"left"|"top"|"bottom"',
                  '"right"',
                  "Borda de onde o drawer desliza",
                ],
                [
                  "size",
                  '"sm"|"md"|"lg"|"xl"|"full"',
                  '"md"',
                  "Largura (left/right) ou altura (top/bottom)",
                ],
                ["title", "ReactNode", "—", "Título no cabeçalho"],
                ["description", "ReactNode", "—", "Subtexto no cabeçalho"],
                ["footer", "ReactNode", "—", "Slot sticky no rodapé"],
                [
                  "closeOnBackdrop",
                  "boolean",
                  "true",
                  "Fecha ao clicar no backdrop",
                ],
                 ["form", "boolean", "false", "Layout de formulário (corpo espaçado com padding padrão); substitui o antigo FormDrawer"],
                 ["summary", "ReactNode", "—", "Bloco de resumo acima do corpo (usar com form)"],
                 ["summaryClassName / bodyClassName", "string", "—", "Classes extras do resumo e do corpo (usar com form)"],
              ]}
            />
          </div>
        </section>
    ),
    "modals": (
<section id="modals" className="space-y-8 scroll-mt-20">
          <SectionHeader
            label="Modais & Painéis"
            title="Modal, FormModal, Drawer (form) & CameraCaptureModal"
            description="Modais empilháveis com controle global de ESC, formulários CRUD em abas, gavetas laterais de agendamento e captura de câmera integrada."
          />

          <DemoCard
            id="modal-formmodal-demo"
            title="Modal & FormModal em Abas"
            code={`import { useState } from "react";
import Button from "@/components/Button";
import Modal from "@/components/Modal";

const [open, setOpen] = useState(false);

<Button variant="primary" onClick={() => setOpen(true)}>
  Abrir modal
</Button>

<Modal
  open={open}
  onClose={() => setOpen(false)}
  size="md"
  title="Confirmar Implantação"
  description="Publicar release v2.4 no cluster us-east-1."
  footer={
    <div className="flex justify-end gap-2">
      <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
        Fechar
      </Button>
      <Button variant="primary" size="sm" onClick={() => setOpen(false)}>
        Confirmar
      </Button>
    </div>
  }
>
  <p className="text-sm text-muted-foreground">
    Serviços incluídos: API Gateway, Worker de Filas e Telemetria.
  </p>
</Modal>`}
          >
            <ModalAndFormModalDemo />
          </DemoCard>

          <DemoCard
            id="formdrawer-camera-demo"
            title="Drawer form & CameraCaptureModal"
            code={`import { useState } from "react";
import Drawer from "@/components/Drawer";
import Button from "@/components/Button";

const [open, setOpen] = useState(false);

<>
  <Button variant="primary" onClick={() => setOpen(true)}>Novo Registro</Button>
  <Drawer open={open} onClose={() => setOpen(false)} title="Cadastrar Registro">
    {/* Campos do formulário */}
  </Drawer>
</>`}
          >
            <DrawerFormAndCameraDemo />
          </DemoCard>
        </section>
    ),
    "empty-state": (
<section id="empty-state" className="space-y-10 pb-10 sm:pb-14">
          <SectionHeader
            label="Utilitários"
            title="State · kind=empty"
            description="Tela de estado vazio com preset, ícone, título, descrição e ações. Cobre: lista vazia, sem resulados de busca, erro, sem permissão, offline e 404 inline."
          />

          <DemoCard
            id="empty-state-presets"
            title="Presets"
            code={`import State from "@/components/State";

<div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
  <State kind="empty" preset="empty" />
  <State kind="empty" preset="search" />
  <State kind="empty" preset="error" />
</div>`}
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-px bg-border border border-border rounded-[var(--radius-card)] overflow-hidden">
              {(
                [
                  "empty",
                  "search",
                  "error",
                  "no-access",
                  "offline",
                  "not-found",
                ] as const
              ).map((p) => (
                <div
                  key={p}
                  className="bg-surface flex items-center justify-center"
                >
                  <State kind="empty" preset={p} size="sm" />
                </div>
              ))}
            </div>
          </DemoCard>

          <DemoCard
            id="empty-state-actions"
            title="Com ações"
            code={`import State from "@/components/State";

<State
  kind="empty"
  preset="empty"
  title="Nenhum registro ainda"
  description="Crie seu primeiro registro para começar."
  actions={[{ label: "Criar registro", variant: "primary", onClick: () => {} }]}
/>`}
          >
            <div className="p-6">
              <State kind="empty"
                preset="empty"
                title="Nenhum pedido ainda"
                description="Crie seu primeiro pedido para começar a usar o sistema."
                actions={[
                  {
                    label: "Criar pedido",
                    variant: "primary",
                    onClick: () => toast("Criar pedido"),
                  },
                  {
                    label: "Importar CSV",
                    variant: "secondary",
                    onClick: () => toast("Importar"),
                  },
                ]}
              />
            </div>
          </DemoCard>

          <DemoCard
            id="empty-state-sizes"
            title="Tamanhos"
            code={`import State from "@/components/State";

<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
  {(["sm", "md", "lg"] as const).map((size) => (
    <State kind="empty" key={size} preset="search" size={size} />
  ))}
</div>`}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border">
              {(["sm", "md", "lg"] as const).map((s) => (
                <State kind="empty" key={s} preset="search" size={s} />
              ))}
            </div>
          </DemoCard>

          <DemoCard
            id="empty-state-fill"
            title="fill — ocupa 100% da altura"
            code={`import State from "@/components/State";

<div className="h-72 rounded-lg border border-dashed border-border">
  <State
    kind="empty"
    preset="empty"
    title="Nenhum resultado"
    description="Tente ajustar os filtros para encontrar o que procura."
    size="sm"
    fill
  />
</div>`}
          >
            <div className="h-72 border border-dashed border-border-strong rounded-[var(--radius-card)] overflow-hidden">
              <State kind="empty"
                preset="empty"
                title="Nenhum resultado"
                description="Tente ajustar os filtros para encontrar o que procura."
                size="sm"
                fill
                actions={[
                  {
                    label: "Limpar filtros",
                    variant: "primary",
                    onClick: () => toast("Filtros limpos"),
                  },
                ]}
              />
            </div>
          </DemoCard>

          <div id="empty-state-props" className="space-y-4">
            <h3 className="text-base font-semibold text-foreground">
              Props
            </h3>
            <PropsTable
              rows={[
                [
                  "preset",
                  "EmptyStatePreset",
                  "'empty'",
                  "Preset com ícone e copy padrão",
                ],
                ["title", "string", "—", "Substitui o título do preset"],
                [
                  "description",
                  "string",
                  "—",
                  "Substitui a descrição do preset",
                ],
                [
                  "icon",
                  "LucideIcon",
                  "—",
                  "Ícone customizado (sobrescreve preset)",
                ],
                [
                  "illustration",
                  "ReactNode",
                  "—",
                  "Nó custom (SVG, imagem) no lugar do ícone",
                ],
                [
                  "actions",
                  "EmptyStateAction[]",
                  "—",
                  "Botões de ação abaixo do texto",
                ],
                [
                  "size",
                  "'sm'|'md'|'lg'",
                  "'md'",
                  "Tamanho geral do componente",
                ],
                [
                  "fill",
                  "boolean",
                  "false",
                  "Ocupa 100% da altura e centraliza",
                ],
              ]}
            />
            <p className="text-xs text-muted-foreground">
              <strong>EmptyStatePreset:</strong>{" "}
              <code className="text-xs bg-muted text-foreground px-1 py-0.5 rounded">
                {
                  "'empty' | 'search' | 'error' | 'no-access' | 'offline' | 'not-found' | 'custom'"
                }
              </code>
            </p>
          </div>
        </section>
    ),
    "status-pages": (
<section id="status-pages">
          <SectionHeader
            label="State · page"
            title="State · kind=page"
            description="Páginas de erro prontas para 404, 403 e 500. Podem ser usadas em tela cheia ou embutidas (inline) em qualquer container."
          />

          <DemoCard
            id="status-inline"
            title="Previews inline"
            code={`import State from "@/components/State";

<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
  <State kind="page" inline variant="404" />
  <State kind="page" inline variant="403" />
  <State kind="page" inline variant="500" />
</div>`}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(["404", "403", "500"] as const).map((v) => (
                <div
                  key={v}
                  className="overflow-hidden rounded-[var(--radius-card)] border border-border"
                >
                  <State kind="page"
                    inline
                    variant={v}
                    code={Number(v)}
                    title={
                      v === "404"
                        ? "Não encontrado"
                        : v === "403"
                          ? "Sem acesso"
                          : "Erro interno"
                    }
                    description={
                      v === "404"
                        ? "Página não encontrada."
                        : v === "403"
                          ? "Você não tem permissão."
                          : "Algo deu errado."
                    }
                  />
                </div>
              ))}
            </div>
          </DemoCard>

          <DemoCard
            id="status-fullscreen"
            title="Páginas full-screen"
            code={`import State from "@/components/State";

export default function NotFoundPage() {
  return (
    <State
      kind="page"
      variant="404"
      actions={[{ label: "Voltar ao início", variant: "primary", href: "/" }]}
    />
  );
}`}
          >
            <div className="flex flex-wrap gap-3">
              <Button
                square
                leftIcon={<FileSearch />}
                tooltip="404"
                aria-label="Go to 404"
                onClick={() => router.push("/not-found")}
                variant="outline"
              />
              <Button
                square
                leftIcon={<Lock />}
                tooltip="403"
                aria-label="Go to 403"
                onClick={() => router.push("/access-denied")}
                variant="ghost"
              />
              <Button
                square
                leftIcon={<AlertTriangle />}
                tooltip="500"
                aria-label="Cause 500"
                onClick={() => router.push("/cause-error")}
                variant="destructive"
              />
            </div>
          </DemoCard>

          <div id="status-props" className="mt-6">
            <PropsTable
              rows={[
                ["variant", "string", "—", "404 | 403 | 500"],
                [
                  "code",
                  "number",
                  "—",
                  "Código exibido como decoração de fundo",
                ],
                ["title", "string", "—", "Título da mensagem"],
                ["description", "string", "—", "Descrição da mensagem"],
                [
                  "inline",
                  "boolean",
                  "false",
                  "Remove min-h-screen para uso embutido",
                ],
                [
                  "primaryAction",
                  "object",
                  "—",
                  "Botão CTA principal { label, onClick }",
                ],
              ]}
            />
          </div>

          <div className="mt-6">
            <CodeBlock
              filename="not-found.tsx"
              language="tsx"
              code={`<State\n  kind="page"\n  variant="404"\n  code={404}\n  title="Página não encontrada"\n  description="O endereço que você acessou não existe."\n  primaryAction={{ label: "Voltar ao início", onClick: () => router.push("/") }}\n/>`}
            />
          </div>
        </section>
    ),
    "toasts": (
<section id="toasts">
          <SectionHeader
            label="Toasts"
            title="Toast Notifications"
            description="Sistema de notificações corporativas com suporte a título + subtítulo (description), botão de fechar (closeButton), ações inline, promise auto-transition e animações com spring physics."
          />

          <DemoCard
            id="toasts-preview"
            title="Todos os tipos (ToastPreview com título, descrição, ação e fechar)"
            code={`import toast from "@/components/Toast";

toast.success("Deploy concluído com sucesso", {
  description: "Nova versão publicada no cluster de produção.",
  closeButton: true,
});

toast.warning("Cota de armazenamento em 88%", {
  description: "Considere arquivar snapshots antigos.",
  action: {
    label: "Gerenciar",
    onClick: () => console.log("Abrir painel"),
  },
});

toast.promise(saveSettings(), {
  loading: "Salvando configurações...",
  success: "Configurações aplicadas!",
  error: "Erro ao salvar preferências.",
});`}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ToastPreview
                type="success"
                message="Deploy #LP-8492 concluído com sucesso"
                description="Nova versão publicada no cluster de produção sem erros."
                closeButton
              />
              <ToastPreview
                type="error"
                message="Falha na conexão com o banco de dados"
                description="Tempo limite excedido ao consultar réplica de leitura."
                closeButton
              />
              <ToastPreview
                type="warning"
                message="Cota de armazenamento em 88%"
                description="Considere expandir o volume ou arquivar snapshots antigos."
                action={{
                  label: "Gerenciar",
                  onClick: () => toast.info("Painel de armazenamento aberto!"),
                }}
              />
              <ToastPreview
                type="info"
                message="Nova versão v2.1 disponível"
                description="Inclui novos componentes de formulário e melhorias de acessibilidade."
                action={{
                  label: "Ver notas",
                  onClick: () => toast("Abrindo changelog..."),
                }}
              />
              <ToastPreview
                type="loading"
                message="Sincronizando índices de busca..."
                description="Processando lotes em segundo plano."
                showBar={false}
              />
              <ToastPreview
                type="default"
                message="Token de acesso copiado"
                description="Escopo: read:metrics · Expira em 24 horas"
                icon="🔑"
                closeButton
              />
            </div>
          </DemoCard>

          <DemoCard
            id="toasts-examples"
            title="Exemplos interativos — clique para disparar no topo/rodapé"
            code={`import { toast } from "sonner";
import Button from "@/components/Button";

<div className="flex flex-wrap gap-3">
  <Button variant="success" size="sm" onClick={() => toast.success("Salvo com sucesso!", { description: "Alterações aplicadas." })}>
    Sucesso
  </Button>
  <Button variant="destructive" size="sm" onClick={() => toast.error("Falha ao processar requisição.")}>
    Erro
  </Button>
</div>`}
          >
            <div className="flex flex-wrap gap-3">
              <Button onClick={notifySuccess} variant="success" size="sm">
                Sucesso + Descrição
              </Button>
              <Button onClick={notifyError} variant="destructive" size="sm">
                Erro + Close
              </Button>
              <Button onClick={notifyWarning} variant="warning" size="sm">
                Aviso de Cota
              </Button>
              <Button onClick={notifyInfo} variant="info" size="sm">
                Info + Ação
              </Button>
              <Button onClick={notifyAction} variant="secondary" size="sm">
                Desfazer Ação
              </Button>
              <Button onClick={notifyLoading} variant="outline" size="sm">
                Loading → Sucesso
              </Button>
              <Button onClick={notifyPromise} variant="primary" size="sm">
                Promise (Auto)
              </Button>
              <Button onClick={notifyBasic} variant="ghost" size="sm">
                Básico + Ícone
              </Button>
              <Button onClick={notifyBig} variant="outline" size="sm">
                Texto Longo (Multilinha)
              </Button>
              <Button onClick={notifyStyled} variant="ghost" size="sm">
                Modo Noturno
              </Button>
            </div>
          </DemoCard>

          <div className="mt-6 space-y-4">
            <CodeBlock
              filename="toasts.tsx"
              language="tsx"
              code={`import toast, { Toaster } from "@/components/Toast";

// No layout raiz (uma vez):
<Toaster position="top-right" />

// Com título, descrição e botão fechar (Padrão Sonner / Lopes UI)
toast.success("Deploy concluído!", {
  description: "Nova versão publicada no ambiente de produção.",
  closeButton: true,
});

// Com botão de ação inline
toast.info("Nova versão disponível", {
  description: "Lopes UI v2.1 pronta para instalação.",
  action: { label: "Atualizar", onClick: () => iniciarUpdate() },
});

// Promise auto-transition
toast.promise(salvarConfiguracoes(), {
  loading: "Salvando configurações...",
  success: "Configurações salvas!",
  error: "Erro ao salvar preferências.",
});`}
            />
          </div>
        </section>
    ),
    "popconfirm": (
<section id="popconfirm" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
          <SectionHeader
            label="Confirmação Contextual"
            title="Confirm · mode=popover (Confirmação Leve Ancorada)"
            description="Popover ancorado ao botão acionador para confirmações rápidas sem bloquear toda a tela com um modal, suportando promessas assíncronas com spinner automático e 4 variantes semânticas."
          />

          <DemoCard
            id="popconfirm-demo"
            title="Confirmações Rápidas Assíncronas & Variantes Semânticas"
            code={`import Popconfirm from "@/components/Popconfirm";
import Button from "@/components/Button";

<Popconfirm
  title="Excluir registro?"
  description="Esta ação não pode ser desfeita."
  tone="danger"
  onConfirm={async () => await deleteRecord()}
>
  <Button variant="destructive" size="sm">Excluir</Button>
</Popconfirm>`}
          >
            <PopconfirmShowcaseDemo />
          </DemoCard>
        </section>
    ),
    "password-confirm": (
<section id="password-confirm" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
          <SectionHeader
            label="Autorização & Auditoria"
            title="Confirm · mode=password"
            description="Modal reutilizável de autenticação de senha do operador ou liberação gerencial por supervisor, com detecção de Caps Lock, justificativa obrigatória para trilha de auditoria e tratamento de erro inline."
          />

          <DemoCard
            id="password-confirm-demo"
            title="Confirmação do Operador & Liberação de Supervisor (Dica: senha '123456')"
            code={`import { useState } from "react";
import PasswordConfirmModal from "@/components/PasswordConfirmModal";
import Button from "@/components/Button";

const [open, setOpen] = useState(false);

<>
  <Button variant="destructive" onClick={() => setOpen(true)}>Aprovar Operação Crítica</Button>
  <PasswordConfirmModal
    open={open}
    onClose={() => setOpen(false)}
    title="Confirme sua senha"
    onConfirm={async (password) => await verifyPassword(password)}
  />
</>`}
          >
            <PasswordConfirmShowcaseDemo />
          </DemoCard>
        </section>
    ),
    "result": (
<section id="result" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
          <SectionHeader
            label="Desfecho de Fluxos"
            title="State · kind=result (Sucesso, Aviso, Erro & HTTP 403/404/500)"
            description="Painel estruturado para conclusão de pedidos, confirmações de pagamento, alertas fiscais e estados HTTP (success, info, warning, error, 403, 404, 500) com halo ilustrado, ações e bloco de recibo."
          />

          <DemoCard
            id="result-demo"
            title="Alterne o Status ao Vivo — Pedido Produtos & Serviços"
            code={`import Result from "@/components/Result";
import Button from "@/components/Button";

<Result
  status="success"
  title="Provisionamento Concluído"
  subTitle="Protocolo #REQ-2026-4810 criado e ativo na região sa-east-1."
  extra={[
    <Button key="view" variant="primary" size="sm">Ver detalhes</Button>,
    <Button key="back" variant="outline" size="sm">Voltar</Button>,
  ]}
/>`}
          >
            <ResultShowcaseDemo />
          </DemoCard>
        </section>
    ),
    "speed-dial": (
<section id="speed-dial" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
          <SectionHeader
            label="Ações Flutuantes"
            title="SpeedDial (Floating Action Menu)"
            description="Botão de ação flutuante expansível com animações suaves, suporte a direções (up, down, left, right), tooltips e atalhos rápidos de operação."
          />

          <DemoCard
            id="speed-dial-demo"
            title="Direções e Ações Rápidas (Clique no primeiro ou passe o mouse no segundo)"
            code={`import SpeedDial from "@/components/SpeedDial";
import { Plus, FileText, Share2 } from "lucide-react";

<SpeedDial
  direction="up"
  actions={[
    { id: "new", label: "Novo documento", icon: <FileText size={16} />, onClick: () => {} },
    { id: "share", label: "Compartilhar", icon: <Share2 size={16} />, onClick: () => {} },
  ]}
/>`}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col items-center justify-end min-h-[240px] rounded-[var(--radius-card)] border border-dashed border-border-strong bg-surface-muted/40 p-6 gap-3">
                <SpeedDial
                  position="inline"
                  direction="up"
                  variant="primary"
                  actions={[
                    {
                      id: "documento",
                      label: "Novo Documento",
                      icon: <FilePlus size={16} />,
                      onClick: () =>
                        toast.success("Abrindo novo documento..."),
                    },
                    {
                      id: "imprimir",
                      label: "Imprimir Relatório",
                      icon: <Printer size={16} />,
                      onClick: () => toast("Enviando relatório para impressão..."),
                    },
                    {
                      id: "compartilhar",
                      label: "Compartilhar Link",
                      icon: <Share2 size={16} />,
                      onClick: () => toast.info("Link copiado para a área de transferência!"),
                    },
                  ]}
                />
                <span className="text-xs font-medium text-muted-foreground">
                  Expansão Vertical (Up · Clique no botão +)
                </span>
              </div>

              <div className="flex flex-col items-start justify-end min-h-[240px] rounded-[var(--radius-card)] border border-dashed border-border-strong bg-surface-muted/40 p-6 gap-3">
                <div className="my-auto pl-4">
                  <SpeedDial
                    position="inline"
                    direction="right"
                    variant="dark"
                    trigger="hover"
                    showLabels={false}
                    actions={[
                      {
                        id: "add",
                        label: "Novo Registro",
                        icon: <Plus size={16} />,
                        onClick: () => toast("Novo registro"),
                      },
                      {
                        id: "edit",
                        label: "Editar Parâmetros",
                        icon: <Pencil size={16} />,
                        onClick: () => toast("Editar parâmetros"),
                      },
                      {
                        id: "save",
                        label: "Salvar Alterações",
                        icon: <Save size={16} />,
                        onClick: () => toast.success("Salvo!"),
                      },
                    ]}
                  />
                </div>
                <span className="text-xs font-medium text-muted-foreground self-center">
                  Expansão Horizontal (Right · Passe o mouse)
                </span>
              </div>
            </div>
          </DemoCard>
        </section>
    ),
    "float-button": (
<section id="float-button" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
          <SectionHeader
            label="Ações Flutuantes"
            title="FloatButton, FloatButtonGroup & BackTop"
            description="Botões de ação flutuantes individuais ou agrupados (expansão up/down/left/right por clique ou hover, modo inline, formas circle/square e contadores badge) acompanhados do botão BackTop com anel radial SVG de progresso de rolagem."
          />

          <DemoCard
            id="float-button-demo"
            title="Grupos Flutuantes (Click / Hover / Square) & BackTop Radial"
            code={`import FloatButton from "@/components/FloatButton";
import { HelpCircle, MessageSquare } from "lucide-react";

<FloatButton.Group trigger="click" shape="circle">
  <FloatButton icon={<HelpCircle size={16} />} tooltip="Central de Ajuda" />
  <FloatButton icon={<MessageSquare size={16} />} tooltip="Suporte" />
</FloatButton.Group>`}
          >
            <FloatButtonShowcaseDemo />
          </DemoCard>
        </section>
    ),
    "loading": (
<section id="loading" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
          <SectionHeader
            label="Carregamento"
            title="Loading & Spin Overlay"
            description="6 variantes de indicadores de carregamento (spinner, dots, ring, ball, bars, infinity) em 5 tamanhos, cores semânticas e wrapper Spin para bloquear containers durante chamadas assíncronas."
          />

          <DemoCard
            id="loading-variants"
            title="Variantes e Cores Semânticas"
            code={`import Loading from "@/components/Loading";

<div className="flex flex-wrap items-center gap-6">
  <Loading variant="spinner" size="lg" tone="primary" />
  <Loading variant="dots" size="lg" tone="success" />
  <Loading variant="ring" size="lg" tone="warning" />
  <Loading variant="bars" size="lg" tone="info" />
</div>`}
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
              <div className="flex flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border border-border bg-surface-muted/40 p-5">
                <Loading variant="spinner" size="lg" tone="primary" />
                <span className="text-xs font-mono text-muted-foreground">spinner</span>
              </div>
              <div className="flex flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border border-border bg-surface-muted/40 p-5">
                <Loading variant="dots" size="lg" tone="info" />
                <span className="text-xs font-mono text-muted-foreground">dots</span>
              </div>
              <div className="flex flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border border-border bg-surface-muted/40 p-5">
                <Loading variant="ring" size="lg" tone="success" />
                <span className="text-xs font-mono text-muted-foreground">ring</span>
              </div>
              <div className="flex flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border border-border bg-surface-muted/40 p-5">
                <Loading variant="ball" size="lg" tone="warning" />
                <span className="text-xs font-mono text-muted-foreground">ball</span>
              </div>
              <div className="flex flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border border-border bg-surface-muted/40 p-5">
                <Loading variant="bars" size="lg" tone="info" />
                <span className="text-xs font-mono text-muted-foreground">bars</span>
              </div>
              <div className="flex flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border border-border bg-surface-muted/40 p-5">
                <Loading variant="infinity" size="lg" tone="danger" />
                <span className="text-xs font-mono text-muted-foreground">
                  infinity
                </span>
              </div>
            </div>
          </DemoCard>

          <DemoCard
            id="spin-overlay"
            title="Spin — Container Overlay (<Spin spinning tip>)"
            code={`import Spin from "@/components/Spin";

<Spin spinning={isLoading} tip="Carregando métricas...">
  <div className="rounded-lg border border-border p-6">
    Conteúdo protegido durante o carregamento.
  </div>
</Spin>`}
          >
            <SpinContainerShowcaseDemo />
          </DemoCard>
        </section>
    ),
    "sortable-list": (
<section id="sortable-list" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
          <SectionHeader
            label="Drag & Drop"
            title="SortableList"
            description="Lista reordenável com alça de arraste (grip handle), indicador visual de posição, botões opcionais de subida/descida e suporte acessível via teclado (Alt + Setas)."
          />

          <DemoCard
            id="sortable-list-demo"
            title="Roteirização de Entregas & Montagens — Arraste para reordenar paradas"
            code={`import { useState } from "react";
import SortableList from "@/components/SortableList";

const [items, setItems] = useState([
  { id: "1", title: "1. Validação de schema" },
  { id: "2", title: "2. Build e testes unitários" },
  { id: "3", title: "3. Deploy em produção" },
]);

<SortableList
  items={items}
  onReorder={setItems}
  renderItem={(item) => <span className="text-sm font-medium">{item.title}</span>}
/>`}
          >
            <SortableListShowcaseDemo />
          </DemoCard>
        </section>
    ),
    "pull-to-refresh": (
<section id="pull-to-refresh" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
          <SectionHeader
            label="PullToRefresh"
            title="PullToRefresh"
            description="Componente de gesto touch de puxar para atualizar (pull-to-refresh) para listagens de eventos, deploys e sincronização em tempo real."
          />

          <DemoCard
            id="pull-to-refresh-demo"
            title="Arraste para baixo em dispositivos touch (ou clique em Atualizar) para recarregar"
            code={`import PullToRefresh from "@/components/PullToRefresh";

<PullToRefresh onRefresh={async () => await reloadFeed()}>
  <div className="space-y-2 p-4">
    {items.map((item) => <div key={item.id}>{item.title}</div>)}
  </div>
</PullToRefresh>`}
          >
            <PullToRefreshShowcaseDemo />
          </DemoCard>
        </section>
    ),
    "swap": (
<section id="swap" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
          <SectionHeader
            label="Swap"
            title="Swap (Transição de Estado)"
            description="Alternador visual de dois estados (on/off) com transições fluídas de rotação (rotate), giro 3D (flip) ou opacidade (fade)."
          />

          <DemoCard
            id="swap-demo"
            title="Efeitos: Rotate, Flip e Fade"
            code={`import { useState } from "react";
import Swap from "@/components/Swap";
import { Sun, Moon } from "lucide-react";

const [dark, setDark] = useState(false);

<Swap
  active={dark}
  onChange={setDark}
  effect="rotate"
  on={<Moon size={20} />}
  off={<Sun size={20} />}
/>`}
          >
            <SwapShowcaseDemo />
          </DemoCard>
        </section>
    ),
    "unsaved-changes-dialog": (
      <section id="unsaved-changes-dialog" className="space-y-8 pb-10 sm:pb-14 scroll-mt-20">
        <SectionHeader
          label="Proteção de Formulário"
          title="UnsavedChangesDialog"
          description="Diálogo de proteção contra perda acidental de alterações em formulários sujos (isDirty). Oferece ações de continuar editando, descartar e opcionalmente salvar e fechar com estado de carregamento."
        />

        <DemoCard
          id="unsaved-changes-dialog-demo"
          title="Simulação de Edição Suja & Tentativa de Saída"
          code={`import UnsavedChangesDialog from "@/components/UnsavedChangesDialog";

<UnsavedChangesDialog
  open={confirmExitOpen}
  onStay={() => setConfirmExitOpen(false)}
  onDiscard={() => {
    setConfirmExitOpen(false);
    navigateBack();
  }}
  onSaveAndLeave={async () => {
    await saveDraft();
    setConfirmExitOpen(false);
  }}
/>`}
        >
          <UnsavedChangesDialogShowcaseDemo />
        </DemoCard>

        <PropsTable
          rows={[
            ["open", "boolean", "—", "Controla a exibição do diálogo"],
            ["onContinue", "() => void", "—", "Chamado quando o usuário opta por continuar editando ou pressiona ESC"],
            ["onDiscard", "() => void", "—", "Chamado quando o usuário confirma o descarte das alterações"],
            ["onSave", "() => void | Promise<void>", "—", "Quando informado, exibe o botão primário 'Salvar e fechar'"],
            ["saving", "boolean", "false", "Desabilita ações e exibe spinner no botão salvar"],
            ["title / description", "string", "padrão PT-BR", "Textos customizáveis do diálogo de alerta"],
          ]}
        />
      </section>
    ),
  };
}


function ToggleGroupShowcaseDemo() {
  const [view, setView] = React.useState("grid");
  const [formats, setFormats] = React.useState<string[]>(["bold"]);
  const [align, setAlign] = React.useState("left");
  const [pinned, setPinned] = React.useState(true);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="rounded-[var(--radius-card)] border border-border bg-surface-muted/40 p-4 space-y-2.5">
        <p className="text-xs font-semibold text-foreground">
          Visualização (Single)
        </p>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={view}
          onValueChange={(v: string) => v && setView(v)}
          options={[
            {
              value: "grid",
              label: "Grade",
              icon: <LayoutGrid size={14} />,
            },
            { value: "list", label: "Lista", icon: <List size={14} /> },
            { value: "table", label: "Tabela", icon: <Table2 size={14} /> },
          ]}
        />
      </div>

      <div className="rounded-[var(--radius-card)] border border-border bg-surface-muted/40 p-4 space-y-2.5">
        <p className="text-xs font-semibold text-foreground">
          Formatação (Multiple)
        </p>
        <ToggleGroup
          type="multiple"
          variant="outline"
          size="sm"
          value={formats}
          onValueChange={setFormats}
          options={[
            { value: "bold", label: <Bold size={14} />, ariaLabel: "Negrito" },
            {
              value: "italic",
              label: <Italic size={14} />,
              ariaLabel: "Itálico",
            },
            {
              value: "underline",
              label: <Underline size={14} />,
              ariaLabel: "Sublinhado",
            },
          ]}
        />
      </div>

      <div className="rounded-[var(--radius-card)] border border-border bg-surface-muted/40 p-4 space-y-2.5">
        <p className="text-xs font-semibold text-foreground">Alinhamento (Pills)</p>
        <ToggleGroup
          type="single"
          variant="pills"
          size="sm"
          value={align}
          onValueChange={(v: string) => v && setAlign(v)}
          options={[
            {
              value: "left",
              label: <AlignLeft size={14} />,
              ariaLabel: "Esquerda",
            },
            {
              value: "center",
              label: <AlignCenter size={14} />,
              ariaLabel: "Centro",
            },
            {
              value: "right",
              label: <AlignRight size={14} />,
              ariaLabel: "Direita",
            },
          ]}
        />
      </div>

      <div className="rounded-[var(--radius-card)] border border-border bg-surface-muted/40 p-4 space-y-2.5">
        <p className="text-xs font-semibold text-foreground">Toggle Individual</p>
        <Toggle
          variant="outline"
          size="sm"
          pressed={pinned}
          onPressedChange={setPinned}
        >
          <Bell size={14} />
          {pinned ? "Alertas Ativos" : "Alertas Silenciados"}
        </Toggle>
      </div>
    </div>
  );
}

function SwapShowcaseDemo() {
  const [themeOn, setThemeOn] = React.useState(false);
  const [lockOn, setLockOn] = React.useState(true);
  const [soundOn, setSoundOn] = React.useState(true);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="flex items-center gap-3.5 rounded-[var(--radius-card)] border border-border bg-surface-muted/40 p-4">
        <Swap
          active={themeOn}
          onChange={setThemeOn}
          effect="rotate"
          className="h-11 w-11 rounded-full border border-border bg-surface shadow-2xs"
          onElement={<Sun size={20} className="text-warning" />}
          offElement={<Moon size={20} className="text-brand" />}
        />
        <div>
          <p className="text-sm font-semibold text-foreground">
            Rotate
          </p>
          <p className="text-xs text-muted-foreground">
            {themeOn ? "Modo Claro" : "Modo Escuro"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3.5 rounded-[var(--radius-card)] border border-border bg-surface-muted/40 p-4">
        <Swap
          active={lockOn}
          onChange={setLockOn}
          effect="flip"
          className="h-11 w-11 rounded-[var(--radius-control)] border border-border bg-surface shadow-2xs"
          onElement={
            <Lock
              size={20}
              className="text-success"
            />
          }
          offElement={
            <Unlock size={20} className="text-warning" />
          }
        />
        <div>
          <p className="text-sm font-semibold text-foreground">
            Flip 3D
          </p>
          <p className="text-xs text-muted-foreground">
            {lockOn ? "Acesso Protegido" : "Acesso Desbloqueado"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3.5 rounded-[var(--radius-card)] border border-border bg-surface-muted/40 p-4">
        <Swap
          active={soundOn}
          onChange={setSoundOn}
          effect="fade"
          className="h-11 w-11 rounded-full border border-border bg-surface shadow-2xs"
          onElement={<Volume2 size={20} className="text-info" />}
          offElement={<VolumeX size={20} className="text-muted-foreground" />}
        />
        <div>
          <p className="text-sm font-semibold text-foreground">
            Fade
          </p>
          <p className="text-xs text-muted-foreground">
            {soundOn ? "Notificações Sonoras" : "Silenciado"}
          </p>
        </div>
      </div>
    </div>
  );
}

function PullToRefreshShowcaseDemo() {
  const [orders, setOrders] = React.useState([
    {
      id: "DEP-9041",
      item: "Release v2.1.0 — Core & Primitives",
      filial: "sa-east-1",
      status: "Publicado",
    },
    {
      id: "DEP-9040",
      item: "Worker de Sincronização de Eventos",
      filial: "us-east-1",
      status: "Em Execução",
    },
    {
      id: "DEP-9039",
      item: "Gateway de Autenticação OAuth",
      filial: "eu-west-1",
      status: "Estável",
    },
  ]);

  const handleRefresh = async () => {
    await new Promise((r) => setTimeout(r, 900));
    const randomId = `DEP-${Math.floor(9042 + Math.random() * 50)}`;
    setOrders((prev) => [
      {
        id: randomId,
        item: "Atualização de Segurança TLS 1.3",
        filial: "sa-east-1",
        status: "Novo Deploy",
      },
      ...prev.slice(0, 3),
    ]);
    toast.success(`Lista atualizada! Evento #${randomId} recebido.`);
  };

  return (
    <div className="rounded-[var(--radius-card)] border border-border bg-surface-muted/40 p-4">
      <PullToRefresh onRefresh={handleRefresh} />
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-muted-foreground">
          Últimos pedidos sincronizados
        </span>
        <Button
          size="sm"
          variant="ghost"
          leftIcon={<RefreshCw size={13} />}
          onClick={handleRefresh}
        >
          Atualizar agora
        </Button>
      </div>
      <div className="space-y-2">
        {orders.map((o) => (
          <div
            key={o.id}
            className="flex items-center justify-between rounded-[var(--radius-control)] border border-border bg-surface px-3.5 py-2.5 text-sm"
          >
            <div>
              <span className="font-mono text-xs font-semibold text-brand mr-2">
                #{o.id}
              </span>
              <span className="font-medium text-foreground">
                {o.item}
              </span>
              <span className="ml-2 text-xs text-muted-foreground">· {o.filial}</span>
            </div>
            <Badge dot label={o.status} tone="success" />
          </div>
        ))}
      </div>
    </div>
  );
}


function PasswordConfirmShowcaseDemo() {
  const [mode, setMode] = React.useState<"operator" | "supervisor" | null>(null);

  return (
    <div className="flex flex-wrap gap-3">
      <Button
        variant="primary"
        leftIcon={<Lock size={15} />}
        onClick={() => setMode("operator")}
      >
        Confirmar Identidade do Operador
      </Button>

      <Button
        variant="outline"
        leftIcon={<AlertTriangle size={15} />}
        onClick={() => setMode("supervisor")}
      >
        Liberação de Desconto por Supervisor
      </Button>

      <Confirm mode="password"
        open={mode === "operator"}
        onClose={() => setMode(null)}
        title="Confirmar emissão de nota"
        description="Digite sua senha operacional para assinar e transmitir o lote de entregas."
        userBadge="Carlos Mendes · Gerente Filial São Paulo (SP)"
        onConfirm={async ({ password }) => {
          await new Promise((r) => setTimeout(r, 450));
          if (password !== "123456") {
            throw new Error("Senha incorreta. Para testar o demo, digite 123456.");
          }
          setMode(null);
          toast.success("Operação autenticada com sucesso!");
        }}
      />

      <Confirm mode="password"
        open={mode === "supervisor"}
        onClose={() => setMode(null)}
        tone="warning"
        title="Autorização Gerencial de Desconto"
        description="Descontos acima da alçada comercial em Produtos & Serviços exigem matrícula do supervisor e justificativa."
        requireUsername
        defaultUsername="sup.curitiba"
        requireReason
        confirmLabel="Autorizar Desconto"
        onConfirm={async ({ password, username }) => {
          await new Promise((r) => setTimeout(r, 500));
          if (password !== "123456") {
            throw new Error("Credencial inválida. Digite a senha de demonstração 123456.");
          }
          setMode(null);
          toast.success(`Desconto autorizado por ${username}!`);
        }}
      />
    </div>
  );
}

function SortableListShowcaseDemo() {
  const [paradas, setParadas] = React.useState([
    {
      id: "rt-1",
      pedido: "CHG-69042",
      produto: "API Gateway Edge Node + Load Balancer L7",
      destino: "Região sa-east-1 · São Paulo (SP)",
      tipo: "Deploy + Migração",
    },
    {
      id: "rt-2",
      pedido: "CHG-69048",
      produto: "Cluster PostgreSQL HA NVMe 2TB",
      destino: "Região sa-east-1 · São Paulo (SP)",
      tipo: "Provisionamento Expresso",
    },
    {
      id: "rt-3",
      pedido: "CHG-92115",
      produto: "Stack Observability APM & Tracing",
      destino: "Região br-south-1 · Curitiba (PR)",
      tipo: "Janela Agendada",
    },
    {
      id: "rt-4",
      pedido: "CHG-69055",
      produto: "Object Storage Replicado 20TB",
      destino: "Região sa-east-2 · Campinas (SP)",
      tipo: "Deploy + Replicação",
    },
  ]);

  return (
    <SortableList
      items={paradas}
      onChange={setParadas}
      keyExtractor={(item) => item.id}
      showIndex
      showMoveButtons
      renderItem={(item) => (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-foreground">
              <span className="font-mono text-xs text-brand mr-2">
                #{item.pedido}
              </span>
              {item.produto}
            </p>
            <p className="text-xs text-muted-foreground">{item.destino}</p>
          </div>
          <Badge dot label={item.tipo} tone="info" />
        </div>
      )}
    />
  );
}

function SpinContainerShowcaseDemo() {
  const [spinning, setSpinning] = React.useState(true);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-muted-foreground">
          Envolve qualquer card, tabela ou formulário com véu translúcido + indicador centralizado:
        </span>
        <Button
          size="sm"
          variant={spinning ? "outline" : "primary"}
          onClick={() => setSpinning((s) => !s)}
        >
          {spinning ? "Concluir Carregamento" : "Simular <Spin spinning />"}
        </Button>
      </div>

      <Spin
        spinning={spinning}
        tip="Consultando saldo no CD São Paulo (SP) e Curitiba (PR)..."
        variant="ring"
      >
        <div className="rounded-[var(--radius-card)] border border-border bg-surface p-5 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-foreground">
              Disponibilidade Imediata — Cluster PostgreSQL HA 16 vCPU
            </p>
            <Badge dot label="Em Estoque" tone="success" />
          </div>
          <p className="text-xs text-muted-foreground">
            14 nós disponíveis em São Paulo (SP) · 19 nós em Curitiba (PR) · Provisionamento automatizado incluso.
          </p>
        </div>
      </Spin>
    </div>
  );
}

function AlertBannerShowcaseDemo() {
  const [bannerVisible, setBannerVisible] = React.useState(true);

  return (
    <div className="space-y-3">
      {bannerVisible ? (
        <div className="overflow-hidden rounded-[var(--radius-card)] border border-border">
          <Alert
            banner
            variant="warning"
            title="Rota Expressa Norte: Entregas agendadas para hoje em São Paulo (11) e Curitiba (41)."
            closeText="Entendi"
            onDismiss={() => setBannerVisible(false)}
          />
        </div>
      ) : (
        <Button size="sm" variant="outline" onClick={() => setBannerVisible(true)}>
          Reexibir Alert Banner
        </Button>
      )}
    </div>
  );
}

function PopconfirmShowcaseDemo() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Confirm mode="popover"
        tone="danger"
        title="Cancelar agendamento de montagem?"
        description="A equipe técnica de São Paulo (SP) liberará este horário na rota."
        confirmLabel="Sim, cancelar"
        cancelLabel="Manter"
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 650));
          toast.success("Agendamento cancelado com sucesso!");
        }}
      >
        <Button variant="danger-outline" size="sm" leftIcon={<Trash2 size={14} />}>
          Cancelar Montagem (Async)
        </Button>
      </Confirm>

      <Confirm mode="popover"
        tone="warning"
        title="Reemitir etiqueta de volume?"
        description="Uma nova etiqueta será enviada para a impressora térmica do CD Curitiba (PR)."
        confirmLabel="Reimprimir"
        onConfirm={() => toast.info("Etiqueta enviada para impressão!")}
      >
        <Button variant="outline" size="sm" leftIcon={<Printer size={14} />}>
          Reimprimir Etiqueta
        </Button>
      </Confirm>

      <Confirm mode="popover"
        tone="primary"
        side="right"
        title="Liberar pedido para expedição?"
        description="Confirma que a voltagem 127V dos acessórios foi validada com o cliente?"
        confirmLabel="Liberar Rota"
        onConfirm={() => toast.success("Pedido #PED-69042 liberado para expedição!")}
      >
        <Button variant="tonal" size="sm" leftIcon={<Send size={14} />}>
          Liberar Expedição
        </Button>
      </Confirm>
    </div>
  );
}

function ResultShowcaseDemo() {
  const [status, setStatus] = React.useState<ResultStatus>("success");

  const metaByStatus: Record<ResultStatus, { title: string; sub: string }> = {
    success: {
      title: "Pedido #PED-69042 Aprovado e Agendado!",
      sub: "Pagamento confirmado. Nossa equipe realizará a entrega e montagem dos produtos em São Paulo (SP).",
    },
    info: {
      title: "Separação Iniciada no Centro de Distribuição",
      sub: "Seus Produtos e Serviços estão sendo conferidos na expedição Curitiba (PR).",
    },
    warning: {
      title: "Confirmação de Janela de Manutenção Pendente",
      sub: "Confirme a janela de corte do DNS antes de iniciar a migração do cluster.",
    },
    error: {
      title: "Falha na Autorização da Transação",
      sub: "Verifique o limite disponível no cartão ou gere um código PIX Copia-e-Cola.",
    },
    "403": {
      title: "Alçada Gerencial Necessária (403)",
      sub: "Seu perfil não possui permissão para aprovar descontos acima da tabela regional.",
    },
    "404": {
      title: "Romaneio Não Localizado (404)",
      sub: "Verifique o número do pedido ou consulte a filial de origem em São Paulo ou Paraná.",
    },
    "500": {
      title: "Serviço SEFAZ Temporariamente Indisponível (500)",
      sub: "A emissão da NF-e entrou em fila automática de contingência.",
    },
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {(["success", "info", "warning", "error", "403", "404", "500"] as const).map((st) => (
          <Button
            key={st}
            size="sm"
            variant={status === st ? "primary" : "outline"}
            onClick={() => setStatus(st)}
          >
            {st}
          </Button>
        ))}
      </div>

      <State kind="result"
        bordered
        size="sm"
        status={status}
        title={metaByStatus[status].title}
        subTitle={metaByStatus[status].sub}
        extra={
          <>
            <Button variant="primary" size="sm" onClick={() => toast.success("Acompanhando entrega")}>
              Acompanhar Rota
            </Button>
            <Button variant="outline" size="sm" onClick={() => toast("Imprimindo comprovante")}>
              Imprimir Comprovante
            </Button>
          </>
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span>
            <strong>Unidade:</strong> Lopes Sistemas — São Paulo (SP · DDD 11)
          </span>
          <span>
            <strong>Itens:</strong> API Gateway Edge Node + PostgreSQL HA 2TB
          </span>
        </div>
      </State>
    </div>
  );
}

function FloatButtonShowcaseDemo() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="flex flex-col items-center justify-end min-h-[220px] rounded-[var(--radius-card)] border border-dashed border-border-strong bg-surface-muted/40 p-6 gap-3">
        <FloatButtonGroup
          inline
          direction="up"
          trigger="click"
          type="primary"
          tooltip="Atendimento Rápido"
        >
          <FloatButton
            floating={false}
            icon={Printer}
            tooltip="Imprimir Orçamento"
            onClick={() => toast("Imprimindo orçamento...")}
          />
          <FloatButton
            floating={false}
            icon={Bell}
            badge={{ count: 3, color: "danger" }}
            tooltip="3 entregas em rota"
            onClick={() => toast("3 entregas ativas em SP/PR")}
          />
        </FloatButtonGroup>
        <span className="text-xs font-medium text-muted-foreground">
          FloatButton.Group (trigger=&quot;click&quot;)
        </span>
      </div>

      <div className="flex flex-col items-center justify-end min-h-[220px] rounded-[var(--radius-card)] border border-dashed border-border-strong bg-surface-muted/40 p-6 gap-3">
        <FloatButtonGroup floating={false} shape="square">
          <FloatButton
            floating={false}
            shape="square"
            icon={FilePlus}
            description="Cotar"
            tooltip="Nova cotação de produtos"
            onClick={() => toast("Nova cotação iniciada")}
          />
          <FloatButton
            floating={false}
            shape="square"
            type="primary"
            icon={Share2}
            description="Enviar"
            tooltip="Enviar pelo WhatsApp"
            onClick={() => toast.success("Enviado ao cliente!")}
          />
        </FloatButtonGroup>
        <span className="text-xs font-medium text-muted-foreground">
          Pilha Square c/ Descrição
        </span>
      </div>

      <div className="flex flex-col items-center justify-end min-h-[220px] rounded-[var(--radius-card)] border border-dashed border-border-strong bg-surface-muted/40 p-6 gap-3">
        <BackTop
          floating={false}
          visibilityHeight={0}
          showProgress
          tooltip="Voltar ao topo da página"
        />
        <span className="text-xs font-medium text-muted-foreground text-center">
          BackTop c/ Anel Radial de Rolagem (role a página e clique)
        </span>
      </div>
    </div>
  );
}

function UnsavedChangesDialogShowcaseDemo() {
  const initialTitle = "Cluster PostgreSQL HA — 16 vCPU";
  const initialBranch = "São Paulo (SP) — (11) 3214-8800";

  const [savedTitle, setSavedTitle] = React.useState(initialTitle);
  const [savedBranch, setSavedBranch] = React.useState(initialBranch);
  const [title, setTitle] = React.useState(initialTitle);
  const [branch, setBranch] = React.useState(initialBranch);
  const [withSaveOption, setWithSaveOption] = React.useState(true);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const isDirty = title !== savedTitle || branch !== savedBranch;

  const handleAttemptLeave = () => {
    if (isDirty) {
      setDialogOpen(true);
    } else {
      toast("Nenhuma alteração pendente — saída liberada imediatamente.");
    }
  };

  const handleDiscard = () => {
    setTitle(savedTitle);
    setBranch(savedBranch);
    setDialogOpen(false);
    toast.warning("Alterações descartadas.");
  };

  const handleSaveAndClose = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 700));
    setSavedTitle(title);
    setSavedBranch(branch);
    setSaving(false);
    setDialogOpen(false);
    toast.success("Alterações salvas com sucesso!");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge
            dot
            tone={isDirty ? "warning" : "success"}
            label={isDirty ? "Alterações não salvas (isDirty)" : "Formulário salvo"}
          />
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setWithSaveOption((v) => !v)}
        >
          Modo: {withSaveOption ? "Com 'Salvar e fechar'" : "Apenas Descartar / Continuar"}
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField
          label="Descrição do Produto"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <TextField
          label="Filial de Origem"
          value={branch}
          onChange={(e) => setBranch(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setTitle("Cluster PostgreSQL HA — 32 vCPU Multi-AZ");
            setBranch("Curitiba (PR) — (41) 3642-7100");
          }}
        >
          Simular edição
        </Button>
        <Button
          size="sm"
          variant="primary"
          onClick={handleAttemptLeave}
        >
          Tentar sair do formulário
        </Button>
      </div>

      <UnsavedChangesDialog
        open={dialogOpen}
        saving={saving}
        onContinue={() => setDialogOpen(false)}
        onDiscard={handleDiscard}
        onSave={withSaveOption ? handleSaveAndClose : undefined}
      />
    </div>
  );
}
