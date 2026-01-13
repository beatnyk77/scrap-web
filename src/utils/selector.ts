/**
 * Utility to generate a robust CSS selector for an element
 */
export function getRobustSelector(element: HTMLElement): string {
    if (element.id) {
        return `#${CSS.escape(element.id)}`;
    }

    const path: string[] = [];
    let current: HTMLElement | null = element;

    while (current && current.nodeType === Node.ELEMENT_NODE) {
        let selector = current.nodeName.toLowerCase();

        if (current.className) {
            const classes = Array.from(current.classList)
                .filter(c => !c.startsWith('vdg-')) // Ignore our own classes
                .map(c => `.${CSS.escape(c)}`)
                .join('');
            selector += classes;
        }

        const parent = current.parentElement;
        if (parent) {
            const siblings = Array.from(parent.children);
            if (siblings.length > 1) {
                const index = siblings.indexOf(current) + 1;
                selector += `:nth-child(${index})`;
            }
        }

        path.unshift(selector);

        // Stop if we hit an ID or body
        if (current.id || current.nodeName === 'BODY') break;

        current = current.parentElement;
    }

    return path.join(' > ');
}

/**
 * Utility to find similar elements based on a common structure
 */
export function findSimilarElements(selector: string): HTMLElement[] {
    // This is a naive implementation, will be improved with heuristics
    return Array.from(document.querySelectorAll(selector)) as HTMLElement[];
}
