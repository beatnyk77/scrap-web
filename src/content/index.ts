/// <reference types="chrome" />
import { getRobustSelector } from '../utils/selector';
import { suggestColumnName, detectRepeatingPattern } from '../utils/heuristics';

console.log('Visual Data Grabber: Content script loaded');

let isSelectionActive = false;
let hoveredElement: HTMLElement | null = null;
let tooltip: HTMLDivElement | null = null;
let selectedElements: HTMLElement[] = [];
let detectedContainer: HTMLElement | null = null;
let itemSelector: string | null = null;

function initTooltip() {
    if (tooltip) return;
    tooltip = document.createElement('div');
    tooltip.id = 'vdg-selector-tooltip';
    document.body.appendChild(tooltip);
}

function updateTooltip(e: MouseEvent, element: HTMLElement) {
    if (!tooltip) return;

    const tag = element.tagName.toLowerCase();
    const classes = Array.from(element.classList).join('.');
    tooltip.textContent = `${tag}${classes ? '.' + classes : ''}`;
    tooltip.style.display = 'block';
    tooltip.style.left = `${e.clientX + 10}px`;
    tooltip.style.top = `${e.clientY + 10}px`;
}

function handleMouseMove(e: MouseEvent) {
    if (!isSelectionActive) return;

    const target = e.target as HTMLElement;
    if (target === hoveredElement || target.id === 'vdg-selector-tooltip') return;

    if (hoveredElement) {
        hoveredElement.classList.remove('vdg-hover-highlight');
    }

    hoveredElement = target;
    if (hoveredElement) {
        hoveredElement.classList.add('vdg-hover-highlight');
        updateTooltip(e, hoveredElement);
    }
}

function handleClick(e: MouseEvent) {
    if (!isSelectionActive) return;

    e.preventDefault();
    e.stopPropagation();

    const target = e.target as HTMLElement;

    if (selectedElements.includes(target)) {
        selectedElements = selectedElements.filter(el => el !== target);
        target.classList.remove('vdg-selected');
        return;
    }

    selectedElements.push(target);
    target.classList.add('vdg-selected');

    const selector = getRobustSelector(target);
    const suggestedName = suggestColumnName(target.innerText, target.tagName);

    // If this is the second element, try to detect a repeating pattern
    if (selectedElements.length >= 1 && !detectedContainer) {
        const pattern = detectRepeatingPattern(target);
        if (pattern) {
            detectedContainer = pattern.container;
            itemSelector = pattern.itemSelector;
            console.log('Detected repeating pattern:', itemSelector, 'in container', detectedContainer);

            // Highlight all items in the pattern
            const items = detectedContainer.querySelectorAll(itemSelector);
            items.forEach(item => (item as HTMLElement).classList.add('vdg-pattern-item'));
        }
    }

    chrome.runtime.sendMessage({
        type: 'ELEMENT_SELECTED',
        payload: {
            selector,
            suggestedName,
            text: target.innerText.substring(0, 100),
            tagName: target.tagName,
            itemSelector
        }
    });
}

function extractData(columns: { name: string, selector: string }[]) {
    if (!detectedContainer || !itemSelector) {
        // If no pattern detected, just extract the selected elements as a single row
        const row: any = {};
        columns.forEach(col => {
            const el = document.querySelector(col.selector) as HTMLElement;
            row[col.name] = el ? el.innerText.trim() : '';
        });
        return [row];
    }

    const items = detectedContainer.querySelectorAll(itemSelector);
    const data = Array.from(items).map(item => {
        const row: any = {};
        columns.forEach(col => {
            // Find element relative to the item
            const el = (item as HTMLElement).querySelector(col.selector) as HTMLElement;
            // If not found relative, try absolute as fallback (might be a bad selector)
            const finalEl = el || (document.querySelector(col.selector) as HTMLElement);

            if (finalEl) {
                if (finalEl.tagName === 'IMG') {
                    row[col.name] = (finalEl as HTMLImageElement).src;
                } else if (finalEl.tagName === 'A') {
                    row[col.name] = (finalEl as HTMLAnchorElement).href;
                } else {
                    row[col.name] = finalEl.innerText.trim();
                }
            } else {
                row[col.name] = '';
            }
        });
        return row;
    });

    return data;
}

function startSelection() {
    isSelectionActive = true;
    initTooltip();
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('click', handleClick, true);
}

function stopSelection() {
    isSelectionActive = false;
    if (hoveredElement) hoveredElement.classList.remove('vdg-hover-highlight');
    if (tooltip) tooltip.style.display = 'none';
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('click', handleClick, true);
}

chrome.runtime.onMessage.addListener((message: any, _sender: chrome.runtime.MessageSender, sendResponse: (response?: any) => void) => {
    if (message.type === 'START_SELECTION') {
        startSelection();
        sendResponse({ status: 'started' });
    } else if (message.type === 'STOP_SELECTION') {
        stopSelection();
        sendResponse({ status: 'stopped' });
    } else if (message.type === 'EXTRACT_DATA') {
        const data = extractData(message.payload.columns);
        sendResponse({ data });
    }
    return true;
});

const style = document.createElement('style');
style.textContent = `
  .vdg-hover-highlight { outline: 2px solid #22c55e !important; outline-offset: -2px !important; cursor: crosshair !important; }
  #vdg-selector-tooltip { position: fixed; z-index: 2147483647; background: #1f2937; color: white; padding: 4px 8px; border-radius: 4px; font-size: 12px; display: none; pointer-events: none; }
  .vdg-selected { outline: 3px solid #3b82f6 !important; outline-offset: -3px !important; background-color: rgba(59, 130, 246, 0.1) !important; }
  .vdg-pattern-item { outline: 1px dashed #3b82f6 !important; outline-offset: -1px !important; }
`;
document.head.appendChild(style);
