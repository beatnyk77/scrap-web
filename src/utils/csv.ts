import Papa from 'papaparse';

/**
 * Exports data to CSV and triggers download
 */
export function exportToCSV(data: any[], filename: string = 'scraped-data.csv') {
    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');

    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

/**
 * Cleans scraped text
 */
export function cleanText(text: string): string {
    return text.trim().replace(/\s+/g, ' ');
}
