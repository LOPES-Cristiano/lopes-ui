import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Stepper, { type StepItem } from "../../components/Stepper";

const BASE_STEPS: StepItem[] = [
  { title: "Workspace Details", description: "Configure organization profile" },
  { title: "Team Members", description: "Invite collaborators and assign roles" },
  { title: "Billing Plan", description: "Select subscription tier" },
];

describe("Stepper", () => {
  it("renders all steps with titles, descriptions, and resolved active/completed/upcoming states", () => {
    render(<Stepper steps={BASE_STEPS} activeStep={1} />);

    const list = screen.getByRole("list", { name: "Passos" });
    expect(list).toBeInTheDocument();

    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(3);

    expect(screen.getByText("Workspace Details")).toBeInTheDocument();
    expect(screen.getByText("Configure organization profile")).toBeInTheDocument();
    expect(screen.getByText("Team Members")).toBeInTheDocument();
    expect(screen.getByText("Billing Plan")).toBeInTheDocument();

    // Step 0 is completed (renders checkmark path)
    expect(items[0]).not.toHaveAttribute("aria-current");
    expect(items[0].querySelector(".lopes-draw-stroke")).toBeInTheDocument();

    // Step 1 is current
    expect(items[1]).toHaveAttribute("aria-current", "step");

    // Step 2 is upcoming (displays step number 3)
    expect(items[2]).not.toHaveAttribute("aria-current");
    expect(items[2]).toHaveTextContent("3");
  });

  it("renders explicit error status styling on a step", () => {
    const stepsWithError: StepItem[] = [
      { title: "Workspace Details" },
      { title: "Payment Verification", description: "Card declined", status: "error" },
      { title: "Launch" },
    ];

    render(<Stepper steps={stepsWithError} activeStep={1} />);

    const errorTitle = screen.getByText("Payment Verification");
    expect(errorTitle).toHaveClass("text-danger");

    const items = screen.getAllByRole("listitem");
    expect(items[1]).not.toHaveAttribute("aria-current");
  });

  it("supports clickable step navigation via onStepClick and ignores disabled steps", () => {
    const onStepClick = vi.fn();
    const steps: StepItem[] = [
      { title: "Workspace Details" },
      { title: "Team Members" },
      { title: "SSO Integration", disabled: true },
    ];

    render(
      <Stepper
        steps={steps}
        activeStep={1}
        clickable
        onStepClick={onStepClick}
      />,
    );

    const items = screen.getAllByRole("listitem");
    fireEvent.click(items[0]);
    expect(onStepClick).toHaveBeenCalledWith(0);

    expect(items[2]).toHaveAttribute("data-disabled", "true");
    fireEvent.click(items[2]);
    expect(onStepClick).toHaveBeenCalledTimes(1);
  });

  it("supports keyboard navigation with ArrowRight, ArrowLeft, and Enter", () => {
    const onStepClick = vi.fn();
    render(
      <Stepper
        steps={BASE_STEPS}
        activeStep={1}
        clickable
        onStepClick={onStepClick}
      />,
    );

    const items = screen.getAllByRole("listitem");
    fireEvent.keyDown(items[1], { key: "ArrowRight" });
    expect(onStepClick).toHaveBeenLastCalledWith(2);

    fireEvent.keyDown(items[1], { key: "ArrowLeft" });
    expect(onStepClick).toHaveBeenLastCalledWith(0);

    fireEvent.keyDown(items[0], { key: "Enter" });
    expect(onStepClick).toHaveBeenLastCalledWith(0);
  });

  it("renders step content only for active and completed steps in vertical orientation", () => {
    const stepsWithContent: StepItem[] = [
      { title: "Account Created", content: <p>Completed summary</p> },
      { title: "Configure API Keys", content: <p>Active step form</p> },
      { title: "Deploy Webhook", content: <p>Upcoming hidden content</p> },
    ];

    render(
      <Stepper
        steps={stepsWithContent}
        activeStep={1}
        orientation="vertical"
      />,
    );

    expect(screen.getByText("Completed summary")).toBeInTheDocument();
    expect(screen.getByText("Active step form")).toBeInTheDocument();
    expect(screen.queryByText("Upcoming hidden content")).not.toBeInTheDocument();
  });

  it("renders minimal variant with progress counter and tab navigation", () => {
    const onStepClick = vi.fn();
    render(
      <Stepper
        steps={BASE_STEPS}
        activeStep={1}
        variant="minimal"
        onStepClick={onStepClick}
      />,
    );

    expect(screen.getByText("2 / 3")).toBeInTheDocument();
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(3);
    expect(tabs[1]).toHaveAttribute("aria-selected", "true");

    fireEvent.click(tabs[2]);
    expect(onStepClick).toHaveBeenCalledWith(2);
  });
});
