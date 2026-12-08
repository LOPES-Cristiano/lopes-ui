import React, { createRef } from "react";
import { render, screen, act, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { useReducedMotionMock } = vi.hoisted(() => ({
  useReducedMotionMock: vi.fn(() => false),
}));

vi.mock("motion/react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("motion/react")>();
  return {
    ...actual,
    useReducedMotion: useReducedMotionMock,
  };
});

import TextRotate, { type TextRotateHandle } from "../../components/TextRotate";

const ROTATING_ITEMS = ["Analytics", "Automation", "Observability"];

describe("TextRotate", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useReducedMotionMock.mockReturnValue(false);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the initial text item immediately", () => {
    const { container } = render(
      <TextRotate items={ROTATING_ITEMS} duration={2000} />,
    );

    const srText = container.querySelector(".sr-only");
    expect(srText).toHaveTextContent("Analytics");
  });

  it("rotates through items on the configured interval and notifies onNext", () => {
    const onNext = vi.fn();
    const { container } = render(
      <TextRotate items={ROTATING_ITEMS} duration={1500} onNext={onNext} />,
    );

    const srText = container.querySelector(".sr-only");
    expect(srText).toHaveTextContent("Analytics");

    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(onNext).toHaveBeenLastCalledWith(1);
    expect(srText).toHaveTextContent("Automation");

    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(onNext).toHaveBeenLastCalledWith(2);
    expect(srText).toHaveTextContent("Observability");

    // Wraps around when loop is true (default)
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(onNext).toHaveBeenLastCalledWith(0);
    expect(srText).toHaveTextContent("Analytics");
  });

  it("pauses rotation on hover and resumes on mouse leave", () => {
    const onNext = vi.fn();
    const { container } = render(
      <TextRotate
        items={ROTATING_ITEMS}
        duration={1000}
        pauseOnHover
        onNext={onNext}
      />,
    );

    const wrapper = container.firstElementChild as HTMLElement;
    fireEvent.mouseEnter(wrapper);

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(onNext).not.toHaveBeenCalled();

    fireEvent.mouseLeave(wrapper);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onNext).toHaveBeenCalledWith(1);
  });

  it("exposes imperative navigation methods via ref", () => {
    const onNext = vi.fn();
    const ref = createRef<TextRotateHandle>();
    const { container } = render(
      <TextRotate
        ref={ref}
        items={ROTATING_ITEMS}
        auto={false}
        onNext={onNext}
      />,
    );

    const srText = container.querySelector(".sr-only");
    expect(srText).toHaveTextContent("Analytics");

    act(() => {
      ref.current?.next();
    });
    expect(srText).toHaveTextContent("Automation");

    act(() => {
      ref.current?.jumpTo(2);
    });
    expect(srText).toHaveTextContent("Observability");

    act(() => {
      ref.current?.previous();
    });
    expect(srText).toHaveTextContent("Automation");

    act(() => {
      ref.current?.reset();
    });
    expect(srText).toHaveTextContent("Analytics");
    expect(onNext).toHaveBeenLastCalledWith(0);
  });

  it("renders and rotates gracefully when useReducedMotion is true", () => {
    useReducedMotionMock.mockReturnValue(true);
    const onNext = vi.fn();

    const { container } = render(
      <TextRotate
        items={ROTATING_ITEMS}
        duration={1000}
        splitBy="words"
        onNext={onNext}
      />,
    );

    expect(screen.getAllByText("Analytics").length).toBeGreaterThan(0);

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(onNext).toHaveBeenCalledWith(1);
    const srText = container.querySelector(".sr-only");
    expect(srText).toHaveTextContent("Automation");
  });
});
