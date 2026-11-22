import { beforeEach, expect, test } from "vitest";
import { useAppStore } from "./store.js";

const initialState = useAppStore.getInitialState();

beforeEach(() => {
  useAppStore.setState(initialState, true);
});

test("добавляет невыполненную задачу", () => {
  useAppStore.getState().addTask("Подготовить отчёт");

  const { tasks } = useAppStore.getState();

  expect(tasks).toHaveLength(1);
  expect(tasks[0]).toMatchObject({
    title: "Подготовить отчёт",
    done: false,
  });
  expect(typeof tasks[0].id).toBe("string");
});

test("переключает выполнение задачи", () => {
  useAppStore.getState().addTask("Проверить отчёт");
  const id = useAppStore.getState().tasks[0].id;

  useAppStore.getState().toggleTask(id);

  expect(useAppStore.getState().tasks[0].done).toBe(true);

  useAppStore.getState().toggleTask(id);

  expect(useAppStore.getState().tasks[0].done).toBe(false);
});
