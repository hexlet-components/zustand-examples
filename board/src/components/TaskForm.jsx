import { useState } from "react";
import { useAppStore } from "../store/board-store.js";

export default function TaskForm() {
  const [title, setTitle] = useState("");
  const addTask = useAppStore((state) => state.addTask);

  const handleSubmit = (event) => {
    event.preventDefault();
    addTask(title);
    setTitle("");
  };

  return (
    <form onSubmit={handleSubmit} className="task-form">
      <label htmlFor="task-title">Новая задача</label>
      <input
        id="task-title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        required
      />
      <button type="submit">Добавить задачу</button>
    </form>
  );
}
