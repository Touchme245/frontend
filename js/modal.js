export class Modal {
    constructor(root) {
        this.root = root;
        this.previousFocus = null;
        this.handleKeyDown = this.handleKeyDown.bind(this);
        this.handleOverlayClick = this.handleOverlayClick.bind(this);
    }

    open(content) {
        this.close();

        this.previousFocus = document.activeElement;

        const overlay = document.createElement("div");
        overlay.className = "modal-overlay";
        overlay.setAttribute("role", "presentation");

        overlay.innerHTML = `
            <section
                class="modal"
                role="dialog"
                aria-modal="true"
                tabindex="-1"
                aria-labelledby="modalTitle"
            >
                ${content}
            </section>
        `;

        this.root.appendChild(overlay);
        this.overlay = overlay;
        this.dialog = overlay.querySelector(".modal");

        document.body.classList.add("modal-open");

        overlay.addEventListener("click", this.handleOverlayClick);
        document.addEventListener("keydown", this.handleKeyDown);

        const focusable = this.getFocusableElements();

        if (focusable.length > 0) {
            focusable[0].focus();
        } else {
            this.dialog.focus();
        }

        return this.dialog;
    }

    close() {
        if (!this.overlay) {
            return;
        }

        this.overlay.removeEventListener("click", this.handleOverlayClick);

        document.removeEventListener("keydown", this.handleKeyDown);

        this.overlay.remove();
        this.overlay = null;
        this.dialog = null;

        document.body.classList.remove("modal-open");

        if (this.previousFocus && document.contains(this.previousFocus)) {
            this.previousFocus.focus();
        }
    }

    getFocusableElements() {
        if (!this.dialog) {
            return [];
        }

        return Array.from(
            this.dialog.querySelectorAll(
                "button:not([disabled]), input:not([disabled]), " +
                    "textarea:not([disabled]), select:not([disabled]), " +
                    'a[href], [tabindex]:not([tabindex="-1"])',
            ),
        );
    }

    handleOverlayClick(event) {
        if (event.target === this.overlay) {
            this.close();
        }
    }

    handleKeyDown(event) {
        if (!this.dialog) {
            return;
        }

        if (event.key === "Escape") {
            event.preventDefault();
            this.close();
            return;
        }

        if (event.key !== "Tab") {
            return;
        }

        const elements = this.getFocusableElements();

        if (elements.length === 0) {
            event.preventDefault();
            this.dialog.focus();
            return;
        }

        const first = elements[0];
        const last = elements[elements.length - 1];

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }
}
