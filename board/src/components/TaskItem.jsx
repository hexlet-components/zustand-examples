import { useState } from "react";
import { useAppStore } from "../store/board-store.js";

export default function TaskItem({ task }) {
  const [title, setTitle] = useState("");
  const toggleTask = useAppStore((state) => state.toggleTask);
  const removeTask = useAppStore((state) => state.removeTask);
  const addSubtask = useAppStore((state) => state.addSubtask);
  const toggleSubtask = useAppStore((state) => state.toggleSubtask);
  const removeSubtask = useAppStore((state) => state.removeSubtask);

  const handleSubmit = (event) => {
    event.preventDefault();
    addSubtask(task.id, title);
    setTitle("");
  };

  return (
    <li className="task-card">
      <article aria-label={task.title}>
        <div className="task-row">
          <label>
            <input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)} />
            <span className={task.done ? "done" : ""}>{task.title}</span>
          </label>
          <button
            type="button"
            onClick={() => removeTask(task.id)}
            aria-label={`Удалить ${task.title}`}
          >
            Удалить
          </button>
        </div>
        <ul aria-label={`Подзадачи ${task.title}`}>
          {task.subtasks.map((subtask) => (
            <li key={subtask.id} className="task-row">
              <label>
                <input
                  type="checkbox"
                  checked={subtask.done}
                  onChange={() => toggleSubtask(task.id, subtask.id)}
                />
                <span className={subtask.done ? "done" : ""}>{subtask.title}</span>
              </label>
              <button
                type="button"
                onClick={() => removeSubtask(task.id, subtask.id)}
                aria-label={`Удалить подзадачу ${subtask.title}`}
              >
                Удалить
              </button>
            </li>
          ))}
        </ul>
        <form onSubmit={handleSubmit} className="subtask-form">
          <label htmlFor={`subtask-${task.id}`}>Новая подзадача</label>
          <input
            id={`subtask-${task.id}`}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
          />
          <button type="submit">Добавить подзадачу</button>
        </form>
      </article>
    </li>
  );
}
