import React from "react";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import SelectField, { type SelectOption } from "../../components/form/SelectField";

beforeAll(() => {
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = vi.fn();
  }
});

const PLAN_OPTIONS: SelectOption[] = [
  { value: "starter", label: "Starter Plan", description: "Up to 5 team members" },
  { value: "growth", label: "Growth Plan", description: "Up to 25 team members" },
  { value: "enterprise", label: "Enterprise Plan", description: "Unlimited seats", disabled: true },
];

describe("SelectField", () => {
  it("renders label, placeholder, and opens listbox with all options", () => {
    render(
      <SelectField
        id="subscription-plan"
        label="Subscription Plan"
        placeholder="Choose a plan..."
        options={PLAN_OPTIONS}
      />,
    );

    expect(screen.getByText("Subscription Plan")).toBeInTheDocument();

    const trigger = screen.getByRole("button", { name: "Subscription Plan" });
    expect(trigger).toHaveTextContent("Choose a plan...");
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);

    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const listbox = screen.getByRole("listbox", { name: "Subscription Plan" });
    expect(within(listbox).getByText("Starter Plan")).toBeInTheDocument();
    expect(within(listbox).getByText("Growth Plan")).toBeInTheDocument();
    expect(within(listbox).getByText("Enterprise Plan")).toBeInTheDocument();
  });

  it("selects an enabled option via onChange, ignores disabled options, and supports clearing", () => {
    const onChange = vi.fn();

    render(
      <SelectField
        id="plan-select"
        label="Billing Tier"
        options={PLAN_OPTIONS}
        onChange={onChange}
        clearable
      />,
    );

    const trigger = screen.getByRole("button", { name: "Billing Tier" });
    fireEvent.click(trigger);

    // Disabled option should not trigger onChange
    const disabledOpt = screen.getByRole("option", { name: /enterprise plan/i });
    expect(disabledOpt).toHaveAttribute("aria-disabled", "true");
    fireEvent.mouseDown(disabledOpt);
    expect(onChange).not.toHaveBeenCalled();

    // Selecting enabled option calls onChange and closes listbox
    const growthOpt = screen.getByRole("option", { name: /growth plan/i });
    fireEvent.mouseDown(growthOpt);

    expect(onChange).toHaveBeenCalledWith("growth");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(trigger).toHaveTextContent("Growth Plan");

    // Clearable button resets value to empty string
    fireEvent.click(screen.getByRole("button", { name: "Limpar seleção" }));
    expect(onChange).toHaveBeenLastCalledWith("");
  });

  it("filters options when searchable is enabled", () => {
    render(
      <SelectField
        id="searchable-plan"
        label="Plan"
        options={PLAN_OPTIONS}
        searchable
        searchPlaceholder="Filter plans..."
        emptyMessage="No plans match your search"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Plan" }));

    const searchInput = screen.getByPlaceholderText("Filter plans...");
    fireEvent.change(searchInput, { target: { value: "starter" } });

    const listbox = screen.getByRole("listbox");
    expect(within(listbox).getByText("Starter Plan")).toBeInTheDocument();
    expect(within(listbox).queryByText("Growth Plan")).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: "unknown-tier" } });
    expect(within(listbox).getByText("No plans match your search")).toBeInTheDocument();
  });

  it("renders error state with invalid attribute and error message", () => {
    render(
      <SelectField
        id="workspace-region"
        label="Data Region"
        options={PLAN_OPTIONS}
        error="Please select a billing plan"
      />,
    );

    const trigger = screen.getByRole("button", { name: "Data Region" });
    expect(trigger).toHaveAttribute("data-invalid", "true");
    expect(trigger).toHaveAttribute("aria-describedby", "workspace-region-error");
    expect(screen.getByText("Please select a billing plan")).toBeInTheDocument();
  });

  it("prevents opening the dropdown when disabled", () => {
    render(
      <SelectField
        id="locked-plan"
        label="Locked Plan"
        options={PLAN_OPTIONS}
        defaultValue="starter"
        disabled
      />,
    );

    const trigger = screen.getByRole("button", { name: "Locked Plan" });
    expect(trigger).toHaveTextContent("Starter Plan");
    expect(trigger).toBeDisabled();

    fireEvent.click(trigger);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});
