const STORAGE_KEY = "dashboard-builder-state";
const CURRENT_VERSION = 1;

export function makeWidget(type) {
    const id = crypto.randomUUID();

    const base = {
        id,
        type,
        collapsed: false,
    };

    switch (type) {
        case "note":
            return {
                ...base,
                title: "Заметка",
                content: "",
            };

        case "counter":
            return {
                ...base,
                title: "Счётчик",
                value: 0,
                step: 1,
            };

        case "tasks":
            return {
                ...base,
                title: "Список задач",
                tasks: [],
            };

        case "chart":
            return {
                ...base,
                title: "График",
                values: [],
                loadError: false,
                loading: true,
            };

        default:
            throw new Error("Неизвестный тип виджета");
    }
}

function createDefaultState() {
    return {
        version: CURRENT_VERSION,
        theme: "light",
        widgets: [],
    };
}

function isValidWidget(widget) {
    if (!widget || typeof widget !== "object") {
        return false;
    }

    if (
        typeof widget.id !== "string" ||
        typeof widget.title !== "string" ||
        typeof widget.type !== "string"
    ) {
        return false;
    }

    if (!["note", "counter", "tasks", "chart"].includes(widget.type)) {
        return false;
    }

    return true;
}

export function loadState() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) {
            return createDefaultState();
        }

        const parsed = JSON.parse(saved);

        if (
            !parsed ||
            typeof parsed !== "object" ||
            parsed.version !== CURRENT_VERSION ||
            !Array.isArray(parsed.widgets)
        ) {
            return createDefaultState();
        }

        const widgets = parsed.widgets.filter(isValidWidget).map((widget) => ({
            ...widget,
            collapsed: Boolean(widget.collapsed),
        }));

        return {
            version: CURRENT_VERSION,
            theme: parsed.theme === "dark" ? "dark" : "light",
            widgets,
        };
    } catch (error) {
        console.error("Не удалось загрузить сохранённый дашборд:", error);
        return createDefaultState();
    }
}

export function saveState(state) {
    try {
        const data = {
            version: CURRENT_VERSION,
            theme: state.theme === "dark" ? "dark" : "light",
            widgets: state.widgets,
        };

        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error("Не удалось сохранить дашборд:", error);
        return false;
    }
}
