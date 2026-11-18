import { loadState, saveState, makeWidget } from "./store.js";

import { Modal } from "./modal.js";
import { renderWidget } from "./widgets.js";

const state = loadState();

const dashboard = document.getElementById("dashboard");
const emptyState = document.getElementById("emptyState");
const widgetCount = document.getElementById("widgetCount");

const addWidgetButton = document.getElementById("addWidgetButton");
const emptyAddButton = document.getElementById("emptyAddButton");
const resetButton = document.getElementById("resetButton");
const themeButton = document.getElementById("themeButton");

const modal = new Modal(document.getElementById("modalRoot"));
const toastRoot = document.getElementById("toastRoot");

let draggedId = null;
let touchDragId = null;

function save() {
    const success = saveState(state);

    if (!success) {
        showToast("Не удалось сохранить данные", "error");
    }
}

function showToast(message, type = "success") {
    const toast = document.createElement("div");

    toast.className = `toast ${type}`;
    toast.textContent = message;

    toastRoot.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

function getWidget(id) {
    return state.widgets.find((widget) => widget.id === id);
}

function getWidgetElement(element) {
    return element.closest(".widget");
}

function render() {
    dashboard.innerHTML = state.widgets
        .map((widget) => renderWidget(widget))
        .join("");

    widgetCount.textContent = state.widgets.length;

    emptyState.classList.toggle("visible", state.widgets.length === 0);

    dashboard.style.display = state.widgets.length === 0 ? "none" : "grid";

    document.body.classList.toggle("dark-theme", state.theme === "dark");

    document.getElementById("themeIcon").textContent =
        state.theme === "dark" ? "☀" : "☾";

    document.getElementById("themeText").textContent =
        state.theme === "dark" ? "Светлая тема" : "Темная тема";

    drawAllCharts();
}

function drawAllCharts() {
    document
        .querySelectorAll("[data-role='chart-canvas']")
        .forEach((canvas) => {
            const element = getWidgetElement(canvas);
            const widget = getWidget(element.dataset.widgetId);

            if (widget && widget.values.length > 0) {
                drawChart(canvas, widget.values);
            }
        });
}

function drawChart(canvas, values) {
    const context = canvas.getContext("2d");

    if (!context) {
        return;
    }

    const width = canvas.clientWidth;
    const height = 190;
    const ratio = window.devicePixelRatio || 1;

    canvas.width = width * ratio;
    canvas.height = height * ratio;

    context.scale(ratio, ratio);
    context.clearRect(0, 0, width, height);

    const maxValue = Math.max(...values, 1);
    const padding = 25;
    const chartHeight = height - padding * 2;
    const chartWidth = width - padding * 2;

    const barGap = 12;
    const barWidth = Math.max(
        8,
        (chartWidth - barGap * (values.length - 1)) / values.length,
    );

    context.font = "12px Arial";
    context.textAlign = "center";

    values.forEach((value, index) => {
        const barHeight = (value / maxValue) * chartHeight;

        const x = padding + index * (barWidth + barGap);
        const y = height - padding - barHeight;

        context.fillStyle = "#6258e8";

        context.beginPath();

        context.roundRect(x, y, barWidth, barHeight, 5);

        context.fill();

        context.fillStyle = getComputedStyle(document.body)
            .getPropertyValue("--muted")
            .trim();

        context.fillText(String(value), x + barWidth / 2, Math.max(12, y - 6));

        context.fillText(String(index + 1), x + barWidth / 2, height - 5);
    });
}

function addWidget(type) {
    try {
        const widget = makeWidget(type);

        state.widgets.push(widget);

        save();
        render();

        if (type === "chart") {
            loadChart(widget.id);
        }

        showToast("Виджет добавлен");
    } catch (error) {
        console.error(error);
        showToast("Не удалось добавить виджет", "error");
    }
}

function removeWidget(id) {
    const index = state.widgets.findIndex((widget) => widget.id === id);

    if (index === -1) {
        return;
    }

    state.widgets.splice(index, 1);

    save();
    render();

    showToast("Виджет удалён");
}

function openAddModal() {
    const dialog = modal.open(`
        <h2 id="modalTitle">Добавить виджет</h2>

        <p class="modal-description">
            Выберите тип виджета для добавления на дашборд.
        </p>

        <div class="type-options">
            <button class="type-option" type="button" data-type="note">
                <span class="type-icon">✎</span>
                <span>
                    <strong>Заметка</strong>
                    <small>Текст и быстрые записи</small>
                </span>
            </button>

            <button class="type-option" type="button" data-type="counter">
                <span class="type-icon">±</span>
                <span>
                    <strong>Счётчик</strong>
                    <small>Увеличение и уменьшение числа</small>
                </span>
            </button>

            <button class="type-option" type="button" data-type="tasks">
                <span class="type-icon">☑</span>
                <span>
                    <strong>Задачи</strong>
                    <small>Список дел с отметками</small>
                </span>
            </button>

            <button class="type-option" type="button" data-type="chart">
                <span class="type-icon">▥</span>
                <span>
                    <strong>График</strong>
                    <small>Столбчатая диаграмма</small>
                </span>
            </button>
        </div>

        <div class="modal-actions">
            <button class="button button-secondary" type="button" data-modal-close>
                Отмена
            </button>
        </div>
    `);

    dialog.addEventListener("click", (event) => {
        const typeButton = event.target.closest("[data-type]");

        if (typeButton) {
            const type = typeButton.dataset.type;

            modal.close();
            addWidget(type);
            return;
        }

        if (event.target.closest("[data-modal-close]")) {
            modal.close();
        }
    });
}

function openResetModal() {
    const dialog = modal.open(`
        <h2 id="modalTitle">Сбросить дашборд?</h2>

        <p class="modal-description">
            Все виджеты и сохранённые данные будут удалены.
            Это действие нельзя отменить.
        </p>

        <div class="modal-actions">
            <button
                class="button button-secondary"
                type="button"
                data-modal-close
            >
                Отмена
            </button>

            <button
                class="button button-danger"
                type="button"
                data-reset-confirm
            >
                Сбросить
            </button>
        </div>
    `);

    dialog.addEventListener("click", (event) => {
        if (event.target.closest("[data-modal-close]")) {
            modal.close();
        }

        if (event.target.closest("[data-reset-confirm]")) {
            state.widgets = [];

            save();
            render();
            modal.close();

            showToast("Дашборд сброшен");
        }
    });
}

function loadChart(id) {
    const widget = getWidget(id);

    if (!widget) {
        return;
    }

    widget.loading = true;
    widget.loadError = false;

    save();
    render();

    const delay = 700 + Math.floor(Math.random() * 301);

    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (Math.random() < 0.2) {
                reject(new Error("Ошибка загрузки данных"));
                return;
            }

            const values = Array.from(
                { length: 6 },
                () => Math.floor(Math.random() * 90) + 10,
            );

            resolve(values);
        }, delay);
    })
        .then((values) => {
            const currentWidget = getWidget(id);

            if (!currentWidget) {
                return;
            }

            currentWidget.values = values;
            currentWidget.loading = false;
            currentWidget.loadError = false;

            save();
            render();

            showToast("Данные графика загружены");
        })
        .catch((error) => {
            console.error(error);

            const currentWidget = getWidget(id);

            if (!currentWidget) {
                return;
            }

            currentWidget.loading = false;
            currentWidget.loadError = true;

            save();
            render();

            showToast("Ошибка загрузки графика", "error");
        });
}

function updateChart(id, element) {
    const widget = getWidget(id);

    if (!widget) {
        return;
    }

    const inputs = element.querySelectorAll("[data-chart-index]");
    const values = [];

    for (const input of inputs) {
        const value = Number(input.value);

        if (
            input.value.trim() === "" ||
            !Number.isFinite(value) ||
            value < 0 ||
            value > 1000000
        ) {
            showToast("Введите числа от 0 до 1000000", "error");
            input.focus();
            return;
        }

        values.push(value);
    }

    widget.values = values;

    save();
    render();

    showToast("График обновлён");
}

function moveWidget(sourceId, targetId, after = false) {
    if (!sourceId || !targetId || sourceId === targetId) {
        return;
    }

    const sourceIndex = state.widgets.findIndex(
        (widget) => widget.id === sourceId,
    );

    const targetIndex = state.widgets.findIndex(
        (widget) => widget.id === targetId,
    );

    if (sourceIndex === -1 || targetIndex === -1) {
        return;
    }

    const [widget] = state.widgets.splice(sourceIndex, 1);

    let insertIndex = state.widgets.findIndex((item) => item.id === targetId);

    if (insertIndex === -1) {
        return;
    }

    if (after) {
        insertIndex++;
    }

    state.widgets.splice(insertIndex, 0, widget);

    save();
    render();
}

function handleDashboardClick(event) {
    const button = event.target.closest("[data-action]");

    if (!button) {
        return;
    }

    const widgetElement = getWidgetElement(button);

    if (!widgetElement) {
        return;
    }

    const id = widgetElement.dataset.widgetId;
    const widget = getWidget(id);

    if (!widget) {
        return;
    }

    const action = button.dataset.action;

    if (action === "widget-delete") {
        removeWidget(id);
        return;
    }

    if (action === "widget-collapse") {
        widget.collapsed = !widget.collapsed;

        save();
        render();
        return;
    }

    if (action === "counter-plus") {
        widget.value = Number(widget.value || 0) + Number(widget.step || 1);

        save();
        render();
        return;
    }

    if (action === "counter-minus") {
        widget.value = Number(widget.value || 0) - Number(widget.step || 1);

        save();
        render();
        return;
    }

    if (action === "chart-retry") {
        loadChart(id);
        return;
    }

    if (action === "chart-update") {
        updateChart(id, widgetElement);
    }
}

function handleDashboardInput(event) {
    const target = event.target;
    const widgetElement = getWidgetElement(target);

    if (!widgetElement) {
        return;
    }

    const widget = getWidget(widgetElement.dataset.widgetId);

    if (!widget) {
        return;
    }

    if (target.dataset.action === "counter-step") {
        const value = Number(target.value);

        if (
            target.value.trim() !== "" &&
            Number.isFinite(value) &&
            value >= 1 &&
            value <= 1000000
        ) {
            widget.step = value;
            save();
        }
    }

    if (target.dataset.action === "task-toggle") {
        const task = widget.tasks.find(
            (item) => item.id === target.dataset.taskId,
        );

        if (task) {
            task.completed = target.checked;

            save();
            render();
        }
    }
}

function handleDashboardSubmit(event) {
    const form = event.target.closest("[data-role='task-form']");

    if (!form) {
        return;
    }

    event.preventDefault();

    const widgetElement = getWidgetElement(form);
    const widget = getWidget(widgetElement.dataset.widgetId);
    const input = form.elements.task;

    const text = input.value.trim();

    if (!text) {
        showToast("Введите название задачи", "error");
        input.focus();
        return;
    }

    if (text.length > 120) {
        showToast("Слишком длинное название задачи", "error");
        return;
    }

    widget.tasks.push({
        id: crypto.randomUUID(),
        text,
        completed: false,
    });

    save();
    render();

    showToast("Задача добавлена");
}

function handleDashboardChange(event) {
    const target = event.target;

    if (target.dataset.action === "task-toggle") {
        handleDashboardInput(event);
    }
}

function handleDashboardFocusOut(event) {
    const target = event.target;
    const widgetElement = getWidgetElement(target);

    if (!widgetElement) {
        return;
    }

    const widget = getWidget(widgetElement.dataset.widgetId);

    if (!widget) {
        return;
    }

    if (target.classList.contains("widget-title")) {
        const title = target.textContent.trim();

        widget.title = title || "Без названия";

        target.textContent = widget.title;

        save();
    }

    if (target.dataset.role === "note-content") {
        widget.content = target.textContent;

        target.contentEditable = "false";

        save();
    }
}

function handleDashboardDoubleClick(event) {
    const target = event.target.closest("[data-role='note-content']");

    if (!target) {
        return;
    }

    target.contentEditable = "true";
    target.focus();

    const range = document.createRange();
    range.selectNodeContents(target);
    range.collapse(false);

    const selection = window.getSelection();

    selection.removeAllRanges();
    selection.addRange(range);
}

function handleDashboardKeyDown(event) {
    if (
        event.target.classList.contains("widget-title") &&
        event.key === "Enter"
    ) {
        event.preventDefault();
        event.target.blur();
    }

    if (
        event.target.dataset.role === "note-content" &&
        event.key === "Escape"
    ) {
        event.target.blur();
    }
}

function handleDragStart(event) {
    const widgetElement = getWidgetElement(event.target);

    if (!widgetElement) {
        return;
    }

    draggedId = widgetElement.dataset.widgetId;

    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", draggedId);

    widgetElement.classList.add("dragging");
}

function handleDragOver(event) {
    const target = getWidgetElement(event.target);

    if (!target || !draggedId) {
        return;
    }

    event.preventDefault();

    event.dataTransfer.dropEffect = "move";

    dashboard.querySelectorAll(".widget").forEach((widget) => {
        widget.classList.remove("drag-over");
    });

    if (target.dataset.widgetId !== draggedId) {
        target.classList.add("drag-over");
    }
}

function handleDrop(event) {
    const target = getWidgetElement(event.target);

    if (!target || !draggedId) {
        return;
    }

    event.preventDefault();

    const rect = target.getBoundingClientRect();
    const after = event.clientY > rect.top + rect.height / 2;

    moveWidget(draggedId, target.dataset.widgetId, after);

    draggedId = null;
}

function handleDragEnd() {
    draggedId = null;

    dashboard.querySelectorAll(".widget").forEach((widget) => {
        widget.classList.remove("dragging", "drag-over");
    });
}

function handleTouchStart(event) {
    const handle = event.target.closest(".widget-drag");

    if (!handle || event.pointerType !== "touch") {
        return;
    }

    const widget = getWidgetElement(handle);

    if (!widget) {
        return;
    }

    touchDragId = widget.dataset.widgetId;
    widget.classList.add("dragging");
}

function handleTouchMove(event) {
    if (!touchDragId || event.pointerType !== "touch") {
        return;
    }

    const element = document.elementFromPoint(event.clientX, event.clientY);

    const target = element ? getWidgetElement(element) : null;

    dashboard.querySelectorAll(".widget").forEach((widget) => {
        widget.classList.remove("drag-over");
    });

    if (target && target.dataset.widgetId !== touchDragId) {
        target.classList.add("drag-over");
    }
}

function handleTouchEnd(event) {
    if (!touchDragId || event.pointerType !== "touch") {
        return;
    }

    const element = document.elementFromPoint(event.clientX, event.clientY);

    const target = element ? getWidgetElement(element) : null;

    if (target && target.dataset.widgetId !== touchDragId) {
        const rect = target.getBoundingClientRect();
        const after = event.clientY > rect.top + rect.height / 2;

        moveWidget(touchDragId, target.dataset.widgetId, after);
    }

    touchDragId = null;

    dashboard.querySelectorAll(".widget").forEach((widget) => {
        widget.classList.remove("dragging", "drag-over");
    });
}

function initialize() {
    addWidgetButton.addEventListener("click", openAddModal);
    emptyAddButton.addEventListener("click", openAddModal);

    resetButton.addEventListener("click", openResetModal);

    themeButton.addEventListener("click", () => {
        state.theme = state.theme === "dark" ? "light" : "dark";

        save();
        render();
    });

    dashboard.addEventListener("click", handleDashboardClick);
    dashboard.addEventListener("input", handleDashboardInput);
    dashboard.addEventListener("change", handleDashboardChange);
    dashboard.addEventListener("submit", handleDashboardSubmit);
    dashboard.addEventListener("focusout", handleDashboardFocusOut);
    dashboard.addEventListener("dblclick", handleDashboardDoubleClick);
    dashboard.addEventListener("keydown", handleDashboardKeyDown);

    dashboard.addEventListener("dragstart", handleDragStart);
    dashboard.addEventListener("dragover", handleDragOver);
    dashboard.addEventListener("drop", handleDrop);
    dashboard.addEventListener("dragend", handleDragEnd);

    dashboard.addEventListener("pointerdown", handleTouchStart);
    document.addEventListener("pointermove", handleTouchMove);
    document.addEventListener("pointerup", handleTouchEnd);
    document.addEventListener("pointercancel", handleTouchEnd);

    window.addEventListener("resize", drawAllCharts);

    render();

    state.widgets.forEach((widget) => {
        if (
            widget.type === "chart" &&
            (!Array.isArray(widget.values) || widget.values.length === 0) &&
            !widget.loadError
        ) {
            loadChart(widget.id);
        }
    });

    save();
}

initialize();
