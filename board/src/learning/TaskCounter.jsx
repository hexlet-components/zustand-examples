import { useAppStore } from "./store.js";

export const TaskCounter = () => {
  const count = useAppStore((state) => state.tasks.length);
  const addTask = useAppStore((state) => state.addTask);

  return (
    <section>
      <p>Задач {count}</p>
      <button onClick={() => addTask("Новая задача")}>Добавить</button>
    </section>
  );
};
