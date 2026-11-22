import { afterEach, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TaskForm from "./TaskForm.jsx";
import { useAppStore } from "../store/board-store.js";

afterEach(() => {
  cleanup();
  useAppStore.getState().reset();
  useAppStore.persist.clearStorage();
});

it("добавляет задачу через форму и очищает поле", async () => {
  const user = userEvent.setup();
  render(<TaskForm />);
  const input = screen.getByRole("textbox", { name: "Новая задача" });
  await user.type(input, "  Проверить форму  ");
  await user.click(screen.getByRole("button", { name: "Добавить задачу" }));
  expect(useAppStore.getState().tasks).toEqual([
    { id: expect.any(String), title: "Проверить форму", done: false, subtasks: [] },
  ]);
  expect(input.value).toBe("");
});
