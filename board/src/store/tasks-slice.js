export const createTasksSlice = (set, get) => {
  // Счётчик живёт до уничтожения стора. Сброс доски не повторяет номера запросов.
  let nextRequestId = 0;

  return {
    tasks: [],
    status: "idle",
    error: null,
    requestId: 0,
    addTask: (title) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      set(
        (state) => {
          state.tasks.push({
            id: crypto.randomUUID(),
            title: trimmed,
            done: false,
            subtasks: [],
          });
        },
        undefined,
        "tasks/addTask",
      );
    },
    toggleTask: (id) =>
      set(
        (state) => {
          const task = state.tasks.find((task) => task.id === id);
          if (task) task.done = !task.done;
        },
        undefined,
        "tasks/toggleTask",
      ),
    removeTask: (id) =>
      set(
        (state) => {
          state.tasks = state.tasks.filter((task) => task.id !== id);
        },
        undefined,
        "tasks/removeTask",
      ),
    removeDone: () =>
      set(
        (state) => {
          state.tasks = state.tasks.filter((task) => !task.done);
        },
        undefined,
        "tasks/removeDone",
      ),
    addSubtask: (taskId, title) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      set(
        (state) => {
          const task = state.tasks.find((task) => task.id === taskId);
          task?.subtasks.push({ id: crypto.randomUUID(), title: trimmed, done: false });
        },
        undefined,
        "tasks/addSubtask",
      );
    },
    toggleSubtask: (taskId, subtaskId) =>
      set(
        (state) => {
          const task = state.tasks.find((task) => task.id === taskId);
          const subtask = task?.subtasks.find((subtask) => subtask.id === subtaskId);
          if (subtask) subtask.done = !subtask.done;
        },
        undefined,
        "tasks/toggleSubtask",
      ),
    removeSubtask: (taskId, subtaskId) =>
      set(
        (state) => {
          const task = state.tasks.find((task) => task.id === taskId);
          if (task) task.subtasks = task.subtasks.filter((subtask) => subtask.id !== subtaskId);
        },
        undefined,
        "tasks/removeSubtask",
      ),
    loadTasks: async () => {
      const requestId = ++nextRequestId;
      const filter = get().filter;
      set({ requestId, status: "loading", error: null }, undefined, "tasks/load");

      try {
        const response = await fetch(`/api/tasks?filter=${filter}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const tasks = await response.json();
        if (get().requestId !== requestId) return;
        set(
          { tasks: tasks.map((task) => ({ ...task, subtasks: [] })), status: "success" },
          undefined,
          "tasks/loaded",
        );
      } catch (error) {
        if (get().requestId !== requestId) return;
        set({ status: "error", error: error.message }, undefined, "tasks/failed");
      }
    },
  };
};
