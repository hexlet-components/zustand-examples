import { create } from "zustand";
import { createJSONStorage, devtools, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import { createTasksSlice } from "./tasks-slice.js";
import { createFilterSlice } from "./filter-slice.js";
import { createBoardSlice } from "./board-slice.js";

const readPreferences = (state = {}) => ({
  filter: ["all", "active", "done"].includes(state.filter) ? state.filter : "all",
  sortBy: state.sortBy === "title" ? "title" : "date",
});

export const createAppStore = ({ storage = createJSONStorage(() => localStorage) } = {}) =>
  create(
    devtools(
      persist(
        immer((...args) => ({
          ...createTasksSlice(...args),
          ...createFilterSlice(...args),
          ...createBoardSlice(...args),
        })),
        {
          name: "board-preferences",
          storage,
          version: 1,
          partialize: ({ filter, sortBy }) => ({ filter, sortBy }),
          migrate: (saved, version) =>
            readPreferences(version === 0 ? { ...saved, sortBy: saved.sort } : saved),
          // Даже старая запись с tasks восстанавливает только настройки.
          merge: (saved, current) => ({ ...current, ...readPreferences(saved) }),
        },
      ),
      { name: "board" },
    ),
  );

export const useAppStore = createAppStore();
