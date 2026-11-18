function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;",
        };

        return entities[character];
    });
}

export function renderWidget(widget) {
    let content = "";

    if (widget.type === "note") {
        content = `
            <div class="widget-body">
                <div
                    class="note-text"
                    data-role="note-content"
                    contenteditable="false"
                    spellcheck="true"
                    tabindex="0"
                    title="Дважды щёлкните, чтобы редактировать заметку"
                >${escapeHTML(widget.content)}</div>
                <div class="note-hint">
                    Дважды щёлкните по тексту, чтобы редактировать
                </div>
            </div>
        `;
    }

    if (widget.type === "counter") {
        content = `
            <div class="widget-body">
                <div class="counter-value">
                    ${Number(widget.value) || 0}
                </div>

                <div class="counter-controls">
                    <button
                        type="button"
                        data-action="counter-minus"
                        aria-label="Уменьшить счётчик"
                    >−</button>

                    <button
                        type="button"
                        data-action="counter-plus"
                        aria-label="Увеличить счётчик"
                    >+</button>
                </div>

                <div class="counter-step">
                    <label>
                        Шаг:
                        <input
                            type="number"
                            min="1"
                            max="1000000"
                            value="${Number(widget.step) || 1}"
                            data-action="counter-step"
                        >
                    </label>
                </div>
            </div>
        `;
    }

    if (widget.type === "tasks") {
        const tasks = Array.isArray(widget.tasks) ? widget.tasks : [];

        const taskItems = tasks
            .map(
                (task) => `
            <div class="task-item ${task.completed ? "completed" : ""}">
                <input
                    type="checkbox"
                    data-action="task-toggle"
                    data-task-id="${escapeHTML(task.id)}"
                    ${task.completed ? "checked" : ""}
                    aria-label="Отметить задачу выполненной"
                >

                <span>${escapeHTML(task.text)}</span>

                <button
                    type="button"
                    class="task-delete"
                    data-action="task-delete"
                    data-task-id="${escapeHTML(task.id)}"
                    aria-label="Удалить задачу"
                >×</button>
            </div>
        `,
            )
            .join("");

        content = `
            <div class="widget-body">
                <form class="task-form" data-role="task-form">
                    <input
                        type="text"
                        name="task"
                        maxlength="120"
                        placeholder="Новая задача..."
                        aria-label="Название задачи"
                        required
                    >

                    <button type="submit">Добавить</button>
                </form>

                <div class="task-list">
                    ${
                        taskItems ||
                        `
                        <div class="task-empty">
                            Пока нет задач
                        </div>
                    `
                    }
                </div>
            </div>
        `;
    }

    if (widget.type === "chart") {
        if (widget.loading) {
            content = `
                <div class="widget-body">
                    <div class="chart-loading">
                        <div class="spinner"></div>
                        <span>Загружаем данные графика...</span>
                    </div>
                </div>
            `;
        } else if (widget.loadError) {
            content = `
                <div class="widget-body">
                    <div class="chart-error">
                        <span>Не удалось загрузить данные</span>
                        <button
                            type="button"
                            class="chart-retry"
                            data-action="chart-retry"
                        >
                            Повторить
                        </button>
                    </div>
                </div>
            `;
        } else {
            const values = Array.isArray(widget.values) ? widget.values : [];

            content = `
                <div class="widget-body">
                    <div class="chart-container">
                        <canvas
                            data-role="chart-canvas"
                            aria-label="Столбчатый график"
                            role="img"
                        ></canvas>
                    </div>

                    <div class="chart-editor">
                        ${values
                            .map(
                                (value, index) => `
                            <label>
                                <span class="sr-only">
                                    Значение ${index + 1}
                                </span>
                                <input
                                    type="number"
                                    min="0"
                                    max="1000000"
                                    data-chart-index="${index}"
                                    value="${Number(value) || 0}"
                                    aria-label="Значение столбца ${index + 1}"
                                >
                            </label>
                        `,
                            )
                            .join("")}

                        <button
                            type="button"
                            data-action="chart-update"
                        >
                            Обновить график
                        </button>
                    </div>
                </div>
            `;
        }
    }

    return `
        <article
            class="widget"
            data-widget-id="${escapeHTML(widget.id)}"
            draggable="true"
        >
            <div class="widget-header">
                <span
                    class="widget-drag"
                    draggable="false"
                    title="Перетащить виджет"
                    aria-label="Перетащить виджет"
                >⠿</span>

                <h3
                    class="widget-title"
                    contenteditable="true"
                    spellcheck="false"
                    title="Нажмите, чтобы изменить название"
                >${escapeHTML(widget.title)}</h3>

                <button
                    type="button"
                    class="widget-action"
                    data-action="widget-collapse"
                    aria-label="Свернуть или развернуть виджет"
                    title="Свернуть или развернуть"
                >${widget.collapsed ? "+" : "−"}</button>

                <button
                    type="button"
                    class="widget-action delete"
                    data-action="widget-delete"
                    aria-label="Удалить виджет"
                    title="Удалить виджет"
                >×</button>
            </div>

            <div class="widget-content ${widget.collapsed ? "collapsed" : ""}">
                ${content}
            </div>
        </article>
    `;
}
