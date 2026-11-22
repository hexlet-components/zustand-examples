export const createBoardSlice = (set, get, store) => ({
  clearDone: () => {
    get().removeDone();
    set({ filter: "all" }, undefined, "board/clearDone");
  },
  reset: () => set(store.getInitialState(), true, "board/reset"),
});
