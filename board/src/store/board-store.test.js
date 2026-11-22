import { afterEach, describe, expect, it, vi } from "vitest";
import { createJSONStorage } from "zustand/middleware";
import { createAppStore } from "./board-store.js";

const createStorage = (initial = null) => {
  let value = initial;
  return {
    getItem: () => value,
    setItem: (_key, next) => {
      value = next;
    },
    removeItem: () => {
      value = null;
    },
  };
};
const createStore = () => createAppStore({ storage: createJSONStorage(createStorage) });
const response = (tasks) => ({ ok: true, json: async () => tasks });
const deferred = () => {
  let resolve;
  let reject;
  const promise = new Promise((onResolve, onReject) => {
    resolve = onResolve;
    reject = onReject;
  });
  return { promise, resolve, reject };
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("действия доски", () => {
  it("добавляет, переключает и удаляет задачи и подзадачи без мутации предыдущего состояния", () => {
    const store = createStore();
    const { addTask, toggleTask, removeTask, addSubtask, toggleSubtask, removeSubtask } =
      store.getState();
    addTask("  Отчёт  ");
    addTask(" ");
    const original = store.getState().tasks;
    const taskId = original[0].id;
    expect(original).toEqual([{ id: taskId, title: "Отчёт", done: false, subtasks: [] }]);
    addSubtask(taskId, "Собрать данные");
    const beforeToggle = store.getState().tasks;
    const subtaskId = beforeToggle[0].subtasks[0].id;
    toggleSubtask(taskId, subtaskId);
    toggleTask(taskId);
    expect(store.getState().tasks[0]).toMatchObject({ done: true, subtasks: [{ done: true }] });
    expect(original[0].subtasks).toEqual([]);
    expect(beforeToggle[0].subtasks[0].done).toBe(false);
    removeSubtask(taskId, subtaskId);
    expect(store.getState().tasks[0].subtasks).toEqual([]);
    removeTask(taskId);
    expect(store.getState().tasks).toEqual([]);
  });

  it("фильтрует и сортирует копию списка, clearDone обращается к двум слайсам", async () => {
    const store = createStore();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        response([
          { id: "1", title: "Яблоки", done: false },
          { id: "2", title: "Апельсины", done: true },
        ]),
      ),
    );
    await store.getState().loadTasks();
    store.getState().setSortBy("title");
    expect(
      store
        .getState()
        .visibleTasks()
        .map((task) => task.id),
    ).toEqual(["2", "1"]);
    expect(store.getState().tasks.map((task) => task.id)).toEqual(["1", "2"]);
    await store.getState().setFilter("done");
    expect(
      store
        .getState()
        .visibleTasks()
        .map((task) => task.id),
    ).toEqual(["2"]);
    expect(fetch).toHaveBeenLastCalledWith("/api/tasks?filter=done");
    store.getState().clearDone();
    expect(store.getState().filter).toBe("all");
    expect(store.getState().tasks.map((task) => task.id)).toEqual(["1"]);
  });

  it("сбрасывает все слайсы и сохраняет действия, экземпляры изолированы", () => {
    const first = createStore();
    const second = createStore();
    first.getState().addTask("Только в первом");
    first.getState().setSortBy("title");
    expect(second.getState().tasks).toEqual([]);
    expect(second.getState().sortBy).toBe("date");
    first.getState().reset();
    expect(first.getState()).toEqual(first.getInitialState());
    first.getState().addTask("После сброса");
    expect(first.getState().tasks[0].title).toBe("После сброса");
    expect(second.getState().tasks).toEqual([]);
  });
});

describe("загрузка задач", () => {
  it("показывает ошибку HTTP и успешно повторяет загрузку", async () => {
    const store = createStore();
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({ ok: false, status: 500 })
        .mockResolvedValueOnce(response([{ id: "1", title: "Задача", done: false }])),
    );
    const failed = store.getState().loadTasks();
    expect(store.getState().status).toBe("loading");
    await failed;
    expect(store.getState()).toMatchObject({ status: "error", error: "HTTP 500" });
    await store.getState().loadTasks();
    expect(store.getState()).toMatchObject({ status: "success", error: null });
    expect(store.getState().tasks[0].subtasks).toEqual([]);
  });

  it.each(["success", "error"])("игнорирует старый ответ %s после нового", async (outcome) => {
    const store = createStore();
    const old = deferred();
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockReturnValueOnce(old.promise)
        .mockResolvedValueOnce(response([{ id: "new", title: "Новая", done: false }])),
    );
    const first = store.getState().loadTasks();
    await store.getState().setFilter("active");
    if (outcome === "success") old.resolve(response([{ id: "old", title: "Старая", done: true }]));
    else old.reject(new Error("Старая ошибка"));
    await first;
    expect(store.getState()).toMatchObject({ status: "success", error: null, filter: "active" });
    expect(store.getState().tasks.map((task) => task.id)).toEqual(["new"]);
  });

  it("сброс исключает старый ответ, новый запрос получает другой номер", async () => {
    const store = createStore();
    const old = deferred();
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockReturnValueOnce(old.promise)
        .mockResolvedValueOnce(response([{ id: "new", title: "После сброса", done: false }])),
    );
    const first = store.getState().loadTasks();
    store.getState().reset();
    await store.getState().loadTasks();
    old.resolve(response([{ id: "old", title: "До сброса", done: false }]));
    await first;
    expect(store.getState().tasks.map((task) => task.id)).toEqual(["new"]);
  });
});

describe("настройки в persist", () => {
  it("мигрирует sort версии 0 и восстанавливает только настройки", () => {
    const memory = createStorage(
      JSON.stringify({
        version: 0,
        state: { filter: "done", sort: "title", tasks: [{ id: "old" }], status: "loading" },
      }),
    );
    const storage = createJSONStorage(() => memory);
    const store = createAppStore({ storage });
    expect(store.getState()).toMatchObject({
      filter: "done",
      sortBy: "title",
      tasks: [],
      status: "idle",
    });
    store.getState().addTask("Не сохраняется");
    expect(JSON.parse(memory.getItem())).toEqual({
      version: 1,
      state: { filter: "done", sortBy: "title" },
    });
    const restored = createAppStore({ storage });
    expect(restored.getState().tasks).toEqual([]);
    expect(restored.getState().sortBy).toBe("title");
  });
});
