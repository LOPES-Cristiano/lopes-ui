"use client";

import React from "react";
import CodeBlock from "@/components/CodeBlock";
import Alert from "@/components/Alert";
import Badge from "@/components/Badge";

const UNIFIED_PROPS = [
  {
    prop: "label",
    type: "ReactNode",
    desc: "Rótulo acessível vinculado automaticamente ao input via id / htmlFor.",
  },
  {
    prop: "error",
    type: "string | boolean",
    desc: "Aplica borda e anel de foco semânticos (--danger) e exibe mensagem de validação abaixo do campo.",
  },
  {
    prop: "helpText",
    type: "ReactNode",
    desc: "Texto auxiliar discreto exibido quando não há erro ativo.",
  },
  {
    prop: "required",
    type: "boolean",
    desc: "Adiciona indicador visual obrigatório no rótulo e atributo semântico no controle.",
  },
  {
    prop: "size",
    type: '"sm" | "md" | "lg"',
    desc: "Padroniza altura, padding e tipografia entre todos os campos da mesma linha.",
  },
  {
    prop: "disabled",
    type: "boolean",
    desc: "Desabilita interação do usuário (também acionado automaticamente pelo RBAC quando negado).",
  },
];

export default function FormsDocsPage() {
  return (
    <div className="space-y-12 pb-8">
      {/* 1. API Unificada de Campos */}
      <section id="api-unificada" className="scroll-mt-20 space-y-4">
        <div className="flex items-center gap-2">
          <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground">
            API Unificada de Campos
          </h2>
          <Badge label="FieldWrapper" variant="primary" size="xs" />
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Todos os campos de formulário da <strong className="font-semibold text-foreground">Lopes UI</strong> (
          <code className="font-mono text-xs">TextField</code>,{" "}
          <code className="font-mono text-xs">SelectField</code>,{" "}
          <code className="font-mono text-xs">CurrencyField</code>,{" "}
          <code className="font-mono text-xs">DatePickerField</code>,{" "}
          <code className="font-mono text-xs">MultiSelectField</code>,{" "}
          <code className="font-mono text-xs">TextareaField</code> e{" "}
          <code className="font-mono text-xs">NumberField</code>) compartilham o mesmo{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">FieldWrapper</code>
          . Isso garante alinhamento consistente, acessibilidade WAI-ARIA (<code className="font-mono text-xs">aria-invalid</code>,{" "}
          <code className="font-mono text-xs">aria-describedby</code>) e troca trivial entre tipos de entrada.
        </p>

        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface-muted/60 text-muted-foreground">
              <tr>
                <th className="px-3.5 py-2.5 font-semibold">Prop</th>
                <th className="px-3.5 py-2.5 font-semibold">Tipo</th>
                <th className="px-3.5 py-2.5 font-semibold">Comportamento</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {UNIFIED_PROPS.map((item) => (
                <tr key={item.prop} className="align-top">
                  <td className="px-3.5 py-2.5 font-mono font-medium text-foreground whitespace-nowrap">
                    {item.prop}
                  </td>
                  <td className="px-3.5 py-2.5 font-mono text-[11px] text-muted-foreground whitespace-nowrap">
                    {item.type}
                  </td>
                  <td className="px-3.5 py-2.5 text-muted-foreground">{item.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. React Hook Form + Zod */}
      <section id="react-hook-form-zod" className="scroll-mt-20 space-y-4">
        <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground">
          Validação com React Hook Form &amp; Zod
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Campos baseados em input nativo (<code className="font-mono text-xs">TextField</code>) funcionam diretamente
          com <code className="font-mono text-xs">register()</code>, enquanto campos controlados de valor rico (
          <code className="font-mono text-xs">SelectField</code>,{" "}
          <code className="font-mono text-xs">CurrencyField</code> e{" "}
          <code className="font-mono text-xs">DatePickerField</code>) integram-se perfeitamente via{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">Controller</code>.
          Combine o envio com{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            toast.promise
          </code>{" "}
          para feedback completo de carregamento, sucesso e erro.
        </p>

        <CodeBlock
          filename="components/NewSubscriptionForm.tsx"
          language="tsx"
          lineNumbers
          code={`"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Button,
  CurrencyField,
  DatePickerField,
  SelectField,
  TextField,
  toast,
} from "lopes-ui";

const subscriptionSchema = z.object({
  companyName: z.string().min(3, "Informe ao menos 3 caracteres."),
  plan: z.enum(["starter", "business", "enterprise"], {
    message: "Selecione um plano válido.",
  }),
  monthlyValue: z
    .number({ message: "Informe o valor mensal." })
    .positive("O valor deve ser maior que zero."),
  startDate: z.string().min(10, "Selecione a data de vigência."),
});

type SubscriptionFormValues = z.infer<typeof subscriptionSchema>;

export function NewSubscriptionForm() {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SubscriptionFormValues>({
    resolver: zodResolver(subscriptionSchema),
    defaultValues: {
      companyName: "",
      plan: "business",
      monthlyValue: 1490,
      startDate: "",
    },
  });

  async function onSubmit(values: SubscriptionFormValues) {
    await toast.promise(
      fetch("/api/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      }).then((res) => {
        if (!res.ok) throw new Error("Falha ao criar assinatura");
        return res.json();
      }),
      {
        loading: "Registrando assinatura...",
        success: \`Assinatura de \${values.companyName} ativada!\`,
        error: "Não foi possível salvar a assinatura.",
      },
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-lg space-y-4">
      <TextField
        label="Empresa"
        placeholder="Ex: Orbit Cloud Tecnologia Ltda."
        required
        error={errors.companyName?.message}
        helpText="Nome exibido nas faturas mensais."
        {...register("companyName")}
      />

      <Controller
        control={control}
        name="plan"
        render={({ field }) => (
          <SelectField
            label="Plano Contratado"
            required
            value={field.value}
            onChange={(val) => val != null && field.onChange(String(val))}
            error={errors.plan?.message}
            options={[
              { value: "starter", label: "Starter" },
              { value: "business", label: "Business Pro" },
              { value: "enterprise", label: "Enterprise Anual" },
            ]}
          />
        )}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Controller
          control={control}
          name="monthlyValue"
          render={({ field }) => (
            <CurrencyField
              label="Valor Mensal (MRR)"
              currency="BRL"
              required
              value={field.value}
              onChange={(val) => field.onChange(val ?? 0)}
              error={errors.monthlyValue?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="startDate"
          render={({ field }) => (
            <DatePickerField
              label="Início da Vigência"
              required
              value={field.value}
              onChange={field.onChange}
              error={errors.startDate?.message}
            />
          )}
        />
      </div>

      <div className="flex justify-end pt-2">
        <Button type="submit" variant="primary" loading={isSubmitting}>
          Ativar Assinatura
        </Button>
      </div>
    </form>
  );
}`}
        />
      </section>

      {/* 3. Padrão Drawer Form (FormDrawer) */}
      <section id="drawer-form" className="scroll-mt-20 space-y-4">
        <h2 data-toc="2" className="text-xl font-semibold tracking-tight text-foreground">
          Padrão Drawer Form (Criação &amp; Edição)
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Para fluxos rápidos de cadastro e edição sem sair da listagem, utilize{" "}
          <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            &lt;Drawer form /&gt;
          </code>{" "}
          (evolução do antigo <code className="font-mono text-xs">FormDrawer</code>). Ele aplica espaçamento vertical
          padronizado, suporte a bloco <code className="font-mono text-xs">summary</code> fixo no topo, rodapé fixo com{" "}
          <code className="font-mono text-xs">requestClose</code> e proteção automática contra perda de dados via{" "}
          <code className="font-mono text-xs">isDirty</code> +{" "}
          <code className="font-mono text-xs">confirmOnDirtyClose</code>.
        </p>

        <CodeBlock
          filename="components/EditMemberDrawer.tsx"
          language="tsx"
          lineNumbers
          code={`"use client";

import { useState } from "react";
import { Button, Drawer, SelectField, TextField, toast } from "lopes-ui";

interface EditMemberDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function EditMemberDrawer({ open, onClose }: EditMemberDrawerProps) {
  const [name, setName] = useState("Marina Costa");
  const [role, setRole] = useState<string | number>("analyst");
  const [saving, setSaving] = useState(false);

  const isDirty = name !== "Marina Costa" || role !== "analyst";

  async function handleSave() {
    setSaving(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 450));
      toast.success("Membro atualizado com sucesso.");
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      form
      size="md"
      title="Editar Membro da Equipe"
      description="Atualize o nome de exibição e o nível de acesso no workspace."
      isDirty={isDirty}
      confirmOnDirtyClose
      saving={saving}
      onSave={handleSave}
      summary={
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Workspace</span>
          <span className="font-medium text-foreground">Operações Core</span>
        </div>
      }
      footer={({ requestClose }) => (
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" onClick={requestClose}>
            Cancelar
          </Button>
          <Button variant="primary" loading={saving} onClick={handleSave}>
            Salvar Alterações
          </Button>
        </div>
      )}
    >
      <TextField
        label="Nome Completo"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <SelectField
        label="Perfil de Acesso"
        required
        value={role}
        onChange={(val) => val != null && setRole(val)}
        options={[
          { value: "viewer", label: "Visualizador" },
          { value: "analyst", label: "Analista" },
          { value: "admin", label: "Administrador" },
        ]}
      />
    </Drawer>
  );
}`}
        />

        <Alert
          variant="info"
          title="Dica: validação declarativa embutida com ZodForm"
          description="Se preferir não instalar react-hook-form em telas simples, a Lopes UI também exporta ZodForm diretamente do pacote principal para formulários leves orientados a schema."
        />
      </section>
    </div>
  );
}
