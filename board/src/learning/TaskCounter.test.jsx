import { afterEach, beforeEach, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskCounter } from "./TaskCounter.jsx";
import { useAppStore } from "./store.js";

const initialState = useAppStore.getInitialState();

beforeEach(() => {
  useAppStore.setState(initialState, true);
});

afterEach(() => {
  cleanup();
});

test("показывает результат добавления", async () => {
  const user = userEvent.setup();

  render(<TaskCounter />);
  expect(screen.getByText("Задач 0")).toBeDefined();

  await user.click(screen.getByRole("button", { name: "Добавить" }));

  expect(screen.getByText("Задач 1")).toBeDefined();
});
