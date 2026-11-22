import { expect, test } from "@playwright/test";

const url = "http://127.0.0.1:5180";
const tasks = [
  { id: "1", title: "Купить хлеб", done: true },
  { id: "2", title: "Написать отчёт", done: false },
];

test("доска загружает задачи и меняет задачи и подзадачи", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/api/tasks?*", (route) => route.fulfill({ json: tasks }));
  await page.goto(url);
  await expect(page.getByRole("article")).toHaveCount(2);
  await page.getByRole("textbox", { name: "Новая задача", exact: true }).fill("Завершить курс");
  await page.getByRole("button", { name: "Добавить задачу", exact: true }).click();
  const task = page.getByRole("article", { name: "Завершить курс", exact: true });
  await task.getByRole("textbox", { name: "Новая подзадача" }).fill("Пройти тесты");
  await task.getByRole("button", { name: "Добавить подзадачу" }).click();
  await task.getByRole("checkbox", { name: "Пройти тесты" }).check();
  await expect(task.getByRole("checkbox", { name: "Пройти тесты" })).toBeChecked();
  await task.getByRole("button", { name: "Удалить подзадачу Пройти тесты" }).click();
  await expect(task.getByRole("checkbox", { name: "Пройти тесты" })).toHaveCount(0);
  await task.getByRole("checkbox", { name: "Завершить курс", exact: true }).check();
  await page.getByRole("button", { name: "Удалить выполненные" }).click();
  await expect(page.getByRole("article")).toHaveCount(1);
  await page.getByRole("button", { name: "Удалить Написать отчёт", exact: true }).click();
  await expect(page.getByRole("article")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("настройки мигрируют, сохраняются и сбрасываются", async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("board-preferences")) {
      localStorage.setItem(
        "board-preferences",
        JSON.stringify({
          version: 0,
          state: { filter: "active", sort: "title" },
        }),
      );
    }
  });
  await page.route("**/api/tasks?*", (route) => route.fulfill({ json: tasks }));
  await page.goto(url);
  await expect(page.getByRole("button", { name: "Активные", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("combobox", { name: "Сортировка" })).toHaveValue("title");
  await expect(page.getByRole("article")).toHaveCount(1);
  await page.getByRole("button", { name: "Выполненные", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Выполненные", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("board-preferences")))).toEqual({
    version: 1,
    state: { filter: "done", sortBy: "title" },
  });
  await page.getByRole("button", { name: "Сбросить доску" }).click();
  await expect(page.getByRole("article")).toHaveCount(0);
  await expect(page.getByRole("combobox", { name: "Сортировка" })).toHaveValue("date");
});

test("ошибка предлагает повторить, старый ответ не заменяет последний", async ({ page }) => {
  let failing = true;
  await page.route("**/api/tasks?*", async (route) => {
    if (failing) await route.fulfill({ status: 500, json: { error: "Internal server error" } });
    else await route.fulfill({ json: tasks });
  });
  await page.goto(url);
  await expect(page.getByRole("alert")).toContainText("HTTP 500");
  failing = false;
  await page.getByRole("button", { name: "Повторить" }).click();
  await expect(page.getByRole("article")).toHaveCount(2);
  await expect(page.getByRole("alert")).toHaveCount(0);

  let releaseOld;
  const holdOld = new Promise((resolve) => {
    releaseOld = resolve;
  });
  await page.unroute("**/api/tasks?*");
  await page.route("**/api/tasks?*", async (route) => {
    if (new URL(route.request().url()).searchParams.get("filter") === "all") {
      await holdOld;
      await route.fulfill({ json: [{ id: "old", title: "Старый ответ", done: false }] });
    } else {
      await route.fulfill({ json: [{ id: "new", title: "Новый ответ", done: false }] });
    }
  });
  await page.evaluate(async () => {
    const { useAppStore } = await import("/src/store/board-store.js");
    window.oldLoad = useAppStore.getState().setFilter("all");
  });
  await page.getByRole("button", { name: "Активные", exact: true }).click();
  await expect(page.getByRole("article", { name: "Новый ответ" })).toBeVisible();
  releaseOld();
  await page.evaluate(() => window.oldLoad);
  expect(
    await page.evaluate(async () => {
      const { useAppStore } = await import("/src/store/board-store.js");
      return useAppStore.getState().tasks.map((task) => task.id);
    }),
  ).toEqual(["new"]);
  await expect(page.getByRole("article", { name: "Старый ответ" })).toHaveCount(0);
});
