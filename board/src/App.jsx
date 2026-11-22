import { useEffect } from "react";
import { useShallow } from "zustand/react/shallow";
import { useAppStore } from "./store/board-store.js";
import TaskForm from "./components/TaskForm.jsx";
import TaskItem from "./components/TaskItem.jsx";

const filters = [
  ["all", "Все"],
  ["active", "Активные"],
  ["done", "Выполненные"],
];

export default function App() {
  const tasks = useAppStore(useShallow((state) => state.visibleTasks()));
  const filter = useAppStore((state) => state.filter);
  const sortBy = useAppStore((state) => state.sortBy);
  const status = useAppStore((state) => state.status);
  const error = useAppStore((state) => state.error);
  const setFilter = useAppStore((state) => state.setFilter);
  const setSortBy = useAppStore((state) => state.setSortBy);
  const loadTasks = useAppStore((state) => state.loadTasks);
  const clearDone = useAppStore((state) => state.clearDone);
  const reset = useAppStore((state) => state.reset);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  return (
    <main>
      <h1>Доска задач</h1>
      <p>Загрузите задачи с сервера или добавьте свои. Браузер запоминает фильтр и сортировку.</p>
      <TaskForm />
      <div className="toolbar">
        <fieldset>
          <legend>Фильтр задач</legend>
          {filters.map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => void setFilter(value)}
            >
              {label}
            </button>
          ))}
        </fieldset>
        <label>
          Сортировка
          <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
            <option value="date">По дате добавления</option>
            <option value="title">По названию</option>
          </select>
        </label>
      </div>
      <div className="toolbar">
        <button type="button" onClick={() => void loadTasks()}>
          Загрузить с сервера
        </button>
        <button type="button" onClick={clearDone}>
          Удалить выполненные
        </button>
        <button type="button" onClick={reset}>
          Сбросить доску
        </button>
      </div>
      <p className="hint">
        Загрузка заменяет список. Изменения задач остаются в памяти до перезагрузки страницы.
      </p>
      {status === "loading" && <output>Загружаем задачи…</output>}
      {status === "error" && (
        <div role="alert">
          <p>Не удалось загрузить задачи. {error}</p>
          <button type="button" onClick={() => void loadTasks()}>
            Повторить
          </button>
        </div>
      )}
      {status !== "loading" && tasks.length === 0 && <p>Задач пока нет.</p>}
      <ul className="task-list" aria-label="Задачи" aria-busy={status === "loading"}>
        {tasks.map((task) => (
          <TaskItem key={task.id} task={task} />
        ))}
      </ul>
    </main>
  );
}
