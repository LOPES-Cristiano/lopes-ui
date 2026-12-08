import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Accordion, { type AccordionItem } from "../../components/Accordion";

const BASE_ITEMS: AccordionItem[] = [
  {
    id: "auth",
    title: "Authentication & SSO",
    subtitle: "SAML 2.0",
    content: <p>Configure identity providers and enforce MFA policies.</p>,
  },
  {
    id: "billing",
    title: "Billing & Invoices",
    content: <p>Manage payment methods and download monthly statements.</p>,
  },
  {
    id: "audit",
    title: "Audit Logs",
    content: <p>Stream security events to your SIEM platform.</p>,
  },
];

describe("Accordion", () => {
  it("renders all items collapsed by default and toggles expand/collapse on click", () => {
    render(<Accordion items={BASE_ITEMS} />);

    const authTrigger = screen.getByRole("button", { name: /Authentication & SSO/i });
    const billingTrigger = screen.getByRole("button", { name: /Billing & Invoices/i });

    expect(authTrigger).toHaveAttribute("aria-expanded", "false");
    expect(billingTrigger).toHaveAttribute("aria-expanded", "false");

    const authPanelId = authTrigger.getAttribute("aria-controls");
    expect(authPanelId).toBeTruthy();
    const authPanel = document.getElementById(authPanelId!);
    expect(authPanel).toHaveAttribute("aria-hidden", "true");

    fireEvent.click(authTrigger);
    expect(authTrigger).toHaveAttribute("aria-expanded", "true");
    expect(authPanel).toHaveAttribute("aria-hidden", "false");

    fireEvent.click(authTrigger);
    expect(authTrigger).toHaveAttribute("aria-expanded", "false");
    expect(authPanel).toHaveAttribute("aria-hidden", "true");
  });

  it("closes the previously opened item in single mode (default)", () => {
    render(<Accordion items={BASE_ITEMS} />);

    const authTrigger = screen.getByRole("button", { name: /Authentication & SSO/i });
    const billingTrigger = screen.getByRole("button", { name: /Billing & Invoices/i });

    fireEvent.click(authTrigger);
    expect(authTrigger).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(billingTrigger);
    expect(billingTrigger).toHaveAttribute("aria-expanded", "true");
    expect(authTrigger).toHaveAttribute("aria-expanded", "false");
  });

  it("keeps multiple panels open simultaneously when multiple is true", () => {
    render(<Accordion items={BASE_ITEMS} multiple />);

    const authTrigger = screen.getByRole("button", { name: /Authentication & SSO/i });
    const billingTrigger = screen.getByRole("button", { name: /Billing & Invoices/i });

    fireEvent.click(authTrigger);
    fireEvent.click(billingTrigger);

    expect(authTrigger).toHaveAttribute("aria-expanded", "true");
    expect(billingTrigger).toHaveAttribute("aria-expanded", "true");
  });

  it("respects defaultOpen on initial render", () => {
    const items: AccordionItem[] = [
      { ...BASE_ITEMS[0], defaultOpen: true },
      BASE_ITEMS[1],
    ];

    render(<Accordion items={items} />);

    const authTrigger = screen.getByRole("button", { name: /Authentication & SSO/i });
    const billingTrigger = screen.getByRole("button", { name: /Billing & Invoices/i });

    expect(authTrigger).toHaveAttribute("aria-expanded", "true");
    expect(billingTrigger).toHaveAttribute("aria-expanded", "false");
  });

  it("supports controlled mode via openIds and onToggle", () => {
    const onToggle = vi.fn();
    const { rerender } = render(
      <Accordion items={BASE_ITEMS} openIds={["billing"]} onToggle={onToggle} />,
    );

    const authTrigger = screen.getByRole("button", { name: /Authentication & SSO/i });
    const billingTrigger = screen.getByRole("button", { name: /Billing & Invoices/i });

    expect(authTrigger).toHaveAttribute("aria-expanded", "false");
    expect(billingTrigger).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(authTrigger);
    expect(onToggle).toHaveBeenCalledWith("auth");
    // Remains controlled until openIds prop updates
    expect(authTrigger).toHaveAttribute("aria-expanded", "false");

    rerender(
      <Accordion items={BASE_ITEMS} openIds={["auth"]} onToggle={onToggle} />,
    );
    expect(authTrigger).toHaveAttribute("aria-expanded", "true");
    expect(billingTrigger).toHaveAttribute("aria-expanded", "false");
  });

  it("prevents toggling disabled items and unmounts closed content when keepMounted is false", () => {
    const items: AccordionItem[] = [
      { id: "enabled", title: "API Webhooks", content: <p>Webhook secret rotation</p> },
      { id: "disabled", title: "Enterprise SLA", content: <p>Dedicated support</p>, disabled: true },
    ];

    render(<Accordion items={items} keepMounted={false} />);

    expect(screen.queryByText("Webhook secret rotation")).not.toBeInTheDocument();

    const enabledTrigger = screen.getByRole("button", { name: /API Webhooks/i });
    const disabledTrigger = screen.getByRole("button", { name: /Enterprise SLA/i });

    expect(disabledTrigger).toBeDisabled();
    fireEvent.click(disabledTrigger);
    expect(disabledTrigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(enabledTrigger);
    expect(screen.getByText("Webhook secret rotation")).toBeInTheDocument();
  });

  it("supports WAI-ARIA keyboard navigation across enabled triggers", () => {
    render(<Accordion items={BASE_ITEMS} />);

    const authTrigger = screen.getByRole("button", { name: /Authentication & SSO/i });
    const billingTrigger = screen.getByRole("button", { name: /Billing & Invoices/i });
    const auditTrigger = screen.getByRole("button", { name: /Audit Logs/i });

    authTrigger.focus();
    fireEvent.keyDown(authTrigger, { key: "ArrowDown" });
    expect(document.activeElement).toBe(billingTrigger);

    fireEvent.keyDown(billingTrigger, { key: "End" });
    expect(document.activeElement).toBe(auditTrigger);

    fireEvent.keyDown(auditTrigger, { key: "Home" });
    expect(document.activeElement).toBe(authTrigger);

    fireEvent.keyDown(authTrigger, { key: "ArrowUp" });
    expect(document.activeElement).toBe(auditTrigger);
  });
});
