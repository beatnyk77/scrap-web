export interface Preset {
    id: string;
    name: string;
    urlPattern: string;
    columns: {
        name: string;
        selector: string;
        attribute?: string;
    }[];
    containerSelector: string;
}

export const PRESETS: Preset[] = [
    {
        id: 'amazon-search',
        name: 'Amazon Search Results',
        urlPattern: 'amazon.com/s',
        containerSelector: '[data-component-type="s-search-result"]',
        columns: [
            { name: 'Name', selector: 'h2 a span' },
            { name: 'Price', selector: '.a-price-whole' },
            { name: 'Rating', selector: '.a-icon-alt' },
            { name: 'Image', selector: 'img.s-image', attribute: 'src' }
        ]
    },
    {
        id: 'google-maps',
        name: 'Google Maps Places',
        urlPattern: 'google.com/maps/search',
        containerSelector: 'div[role="article"]',
        columns: [
            { name: 'Name', selector: '.fontHeadlineSmall' },
            { name: 'Rating', selector: 'span[aria-label*="stars"]' },
            { name: 'Address', selector: 'div:nth-child(4) > div > span:nth-child(2)' }
        ]
    },
    {
        id: 'linkedin-jobs',
        name: 'LinkedIn Jobs',
        urlPattern: 'linkedin.com/jobs/search',
        containerSelector: '.jobs-search-results__list-item',
        columns: [
            { name: 'Title', selector: '.job-card-list__title' },
            { name: 'Company', selector: '.job-card-container__company-name' },
            { name: 'Location', selector: '.job-card-container__metadata-item' }
        ]
    },
    {
        id: 'e-commerce-grid',
        name: 'Generic E-commerce Grid',
        urlPattern: '',
        containerSelector: '.product-item, .product-card, .grid__item',
        columns: [
            { name: 'Title', selector: '.title, .name, h3' },
            { name: 'Price', selector: '.price' }
        ]
    }
];
