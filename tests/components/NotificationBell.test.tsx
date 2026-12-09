import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import NotificationBell, {
  type NotificationItem,
} from "../../components/NotificationBell";

const sampleNotifications: NotificationItem[] = [
  {
    id: "notif-1",
    title: "Entrega agendada em Porto Velho",
    description: "Pedido #4821 de Sofá Retrátil 3 Lugares saiu para entrega.",
    timestamp: new Date().toISOString(),
    read: false,
    type: "info",
  },
  {
    id: "notif-2",
    title: "Estoque baixo em Manaus",
    description: "Colchão Queen Molas Ensacadas com apenas 2 unidades.",
    timestamp: new Date().toISOString(),
    read: false,
    type: "warning",
  },
  {
    id: "notif-3",
    title: "Nota fiscal autorizada",
    description: "NF-e 004129 emitida com sucesso.",
    timestamp: new Date().toISOString(),
    read: true,
    type: "success",
  },
];

describe("NotificationBell", () => {
  it("renders trigger button with accessible label and unread badge count", () => {
    render(<NotificationBell notifications={sampleNotifications} />);

    const trigger = screen.getByRole("button", {
      name: "Notificações (2 não lidas)",
    });
    expect(trigger).toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveTextContent("2");
  });

  it("opens notification dialog on click, marks notification as read via callback, and closes on Escape", () => {
    const onMarkRead = vi.fn();
    const onMarkAllRead = vi.fn();
    render(
      <NotificationBell
        notifications={sampleNotifications}
        onMarkRead={onMarkRead}
        onMarkAllRead={onMarkAllRead}
      />,
    );

    const trigger = screen.getByRole("button", {
      name: "Notificações (2 não lidas)",
    });
    fireEvent.click(trigger);

    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const dialog = screen.getByRole("dialog", { name: "Notificações" });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText("Entrega agendada em Porto Velho")).toBeInTheDocument();
    expect(screen.getByText("Estoque baixo em Manaus")).toBeInTheDocument();

    const markReadButtons = screen.getAllByRole("button", {
      name: "Marcar como lida",
    });
    fireEvent.click(markReadButtons[0]);
    expect(onMarkRead).toHaveBeenCalledWith("notif-1");

    fireEvent.click(screen.getByRole("button", { name: "Marcar todas" }));
    expect(onMarkAllRead).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Notificações" })).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("renders empty state when notification list is empty", () => {
    render(<NotificationBell notifications={[]} />);

    const trigger = screen.getByRole("button", { name: "Notificações" });
    expect(trigger).toBeInTheDocument();
    expect(trigger.textContent?.trim()).toBe("");

    fireEvent.click(trigger);
    expect(screen.getByRole("dialog", { name: "Notificações" })).toBeInTheDocument();
    expect(screen.getByText("Tudo em dia")).toBeInTheDocument();
    expect(screen.getByText("Nenhuma notificação por enquanto.")).toBeInTheDocument();
  });
});
