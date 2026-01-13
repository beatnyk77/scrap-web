/**
 * Heuristics for web scraping
 */

/**
 * Suggests a column name based on the text content
 */
export function suggestColumnName(text: string, tagName: string): string {
    const cleanText = text.trim().toLowerCase();

    // Currency/Price
    if (/^[$€£¥₹]|\d+\.\d{2}$/.test(cleanText) || cleanText.includes('price')) {
        return 'Price';
    }

    // Rating
    if (cleanText.includes('star') || cleanText.includes('rating') || /^\d(\.\d)?\s*out of 5$/.test(cleanText)) {
        return 'Rating';
    }

    // Email
    if (/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/.test(cleanText)) {
        return 'Email';
    }

    // URL
    if (/^https?:\/\//.test(cleanText)) {
        return 'Link';
    }

    // Date
    if (/\d{1,2}[-/]\d{1,2}[-/]\d{2,4}/.test(cleanText) || cleanText.includes('date')) {
        return 'Date';
    }

    // Phone
    if (/\+?\d{1,4}[-.\s]?\(?\d{1,3}?\)?[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9}/.test(cleanText)) {
        return 'Phone';
    }

    // Default by tag
    if (tagName === 'IMG') return 'Image Source';
    if (tagName === 'A') return 'Link Text';

    return 'Data';
}

/**
 * Detects if an element is part of a repeating structure like a list or table
 */
export function detectRepeatingPattern(element: HTMLElement): { container: HTMLElement; itemSelector: string } | null {
    let current: HTMLElement | null = element;

    while (current && current.parentElement) {
        const parent = current.parentElement;
        const siblings = Array.from(parent.children) as HTMLElement[];

        // Look for siblings with the same tag and similar classes
        const similarSiblings = siblings.filter(s =>
            s !== current &&
            s.tagName === current!.tagName &&
            getMatchingClassesCount(s as HTMLElement, current as HTMLElement) > 0
        );

        if (similarSiblings.length > 2) {
            // Found a likely list container
            const commonClasses = getCommonClasses(current as HTMLElement, similarSiblings[0] as HTMLElement);
            const selector = current!.tagName.toLowerCase() + commonClasses.map(c => `.${c}`).join('');
            return { container: parent as HTMLElement, itemSelector: selector };
        }

        current = parent as HTMLElement;
        if (current.tagName === 'BODY') break;
    }

    return null;
}

function getMatchingClassesCount(el1: HTMLElement, el2: HTMLElement): number {
    const classes1 = new Set(el1.classList);
    const classes2 = Array.from(el2.classList);
    return classes2.filter(c => classes1.has(c)).length;
}

function getCommonClasses(el1: HTMLElement, el2: HTMLElement): string[] {
    const classes1 = new Set(el1.classList);
    const classes2 = Array.from(el2.classList);
    return classes2.filter(c => classes1.has(c));
}
