export const createFilterSlice = (set, get) => ({
  filter: "all",
  sortBy: "date",
  setFilter: (filter) => {
    set({ filter }, undefined, "preferences/filter");
    return get().loadTasks();
  },
  setSortBy: (sortBy) => set({ sortBy }, undefined, "preferences/sort"),
  visibleTasks: () => {
    const { tasks, filter, sortBy } = get();
    const visible = tasks.filter((task) => {
      if (filter === "all") return true;
      return filter === "done" ? task.done : !task.done;
    });
    // date сохраняет порядок получения или добавления, который хранится в tasks.
    return sortBy === "title"
      ? visible.sort((left, right) => left.title.localeCompare(right.title, "ru"))
      : visible;
  },
});
