import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Confirm from "../../components/Confirm";
import State from "../../components/State";

describe("Confirm", () => {
  it("renders dialog mode when open and triggers onConfirm and onCancel", () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    const { rerender } = render(
      <Confirm
        mode="dialog"
        open={false}
        title="Delete Workspace"
        description="This action permanently removes all workspace projects."
        confirmLabel="Delete"
        cancelLabel="Keep"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();

    rerender(
      <Confirm
        mode="dialog"
        open={true}
        tone="danger"
        title="Delete Workspace"
        description="This action permanently removes all workspace projects."
        confirmLabel="Delete"
        cancelLabel="Keep"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );

    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(screen.getByText("Delete Workspace")).toBeInTheDocument();
    expect(
      screen.getByText("This action permanently removes all workspace projects."),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Keep" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("renders popover mode anchored to trigger and invokes onConfirm and onCancel", async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    render(
      <Confirm
        mode="popover"
        tone="warning"
        title="Revoke API key?"
        description="Integrations using this token will immediately lose access."
        confirmLabel="Revoke"
        cancelLabel="Cancel"
        onConfirm={onConfirm}
        onCancel={onCancel}
      >
        <button type="button">Revoke Key</button>
      </Confirm>,
    );

    const trigger = screen.getByRole("button", { name: "Revoke Key" });
    expect(screen.queryByText("Revoke API key?")).not.toBeInTheDocument();

    // Open popover and cancel
    fireEvent.click(trigger);
    expect(screen.getByText("Revoke API key?")).toBeInTheDocument();
    expect(
      screen.getByText("Integrations using this token will immediately lose access."),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByText("Revoke API key?")).not.toBeInTheDocument();
    });

    // Reopen popover and confirm
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "Revoke" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByText("Revoke API key?")).not.toBeInTheDocument();
    });
  });

  it("does not open popover mode when disabled", () => {
    render(
      <Confirm mode="popover" disabled title="Archive Team">
        <button type="button">Archive</button>
      </Confirm>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Archive" }));
    expect(screen.queryByText("Archive Team")).not.toBeInTheDocument();
  });
});

describe("State", () => {
  it("renders empty mode with preset defaults, custom overrides, and interactive actions", () => {
    const onCreate = vi.fn();
    const { rerender } = render(<State kind="empty" preset="search" />);

    expect(screen.getByText("Nenhum resultado")).toBeInTheDocument();

    rerender(
      <State
        kind="empty"
        title="No active webhooks"
        description="Configure an endpoint to receive real-time event notifications."
        layout="horizontal"
        actions={[
          { label: "Add Webhook", onClick: onCreate },
          { label: "Read Docs", href: "/docs/webhooks", variant: "secondary" },
        ]}
      />,
    );

    expect(screen.getByText("No active webhooks")).toBeInTheDocument();
    expect(
      screen.getByText("Configure an endpoint to receive real-time event notifications."),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Add Webhook" }));
    expect(onCreate).toHaveBeenCalledTimes(1);

    const docsLink = screen.getByRole("link", { name: "Read Docs" });
    expect(docsLink).toHaveAttribute("href", "/docs/webhooks");
  });

  it("renders result mode with status badge, title, subtitle, extra actions, and detail body", () => {
    const onRetry = vi.fn();
    render(
      <State
        kind="result"
        status="404"
        title="Report Not Found"
        subTitle="The requested analytics report has been moved or deleted."
        extra={
          <button type="button" onClick={onRetry}>
            Back to Reports
          </button>
        }
      >
        <p>Reference ID: rpt_98231</p>
      </State>,
    );

    expect(screen.getByText("404")).toBeInTheDocument();
    expect(screen.getByText("Report Not Found")).toBeInTheDocument();
    expect(
      screen.getByText("The requested analytics report has been moved or deleted."),
    ).toBeInTheDocument();
    expect(screen.getByText("Reference ID: rpt_98231")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Back to Reports" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("renders page mode with status code, pill, description, and default home link", () => {
    const { rerender } = render(
      <State
        kind="page"
        variant="403"
        pill="Restricted Workspace"
        title="Access Denied"
        description="Contact your workspace administrator to request permissions."
        homeHref="/dashboard"
      />,
    );

    expect(screen.getByText("403")).toBeInTheDocument();
    expect(screen.getByText("Restricted Workspace")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Access Denied" })).toBeInTheDocument();
    expect(
      screen.getByText("Contact your workspace administrator to request permissions."),
    ).toBeInTheDocument();

    const homeLink = screen.getByRole("link", { name: /voltar para início/i });
    expect(homeLink).toHaveAttribute("href", "/dashboard");

    // Custom actions override default home link
    rerender(
      <State
        kind="page"
        variant="500"
        title="Service Unavailable"
        actions={<button type="button">Reload Dashboard</button>}
      />,
    );

    expect(screen.getByText("500")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reload Dashboard" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /voltar para início/i })).not.toBeInTheDocument();
  });
});
