/** Sources registered while aligning pages that gave different figures for the same fact. */
import type { Citation } from '../schemas/citation.ts';

export const ADDITIONS: Citation[] = [
  {
    // Product catalogue read 27 December 2026: "R1 EDU (White)", available, price 10500.00;
    // R1 variants at 5900.00. "Unitree H2": 29900.00, "available": false.
    id: 'unitree-shop-catalogue-2026',
    title: 'Unitree online shop, product catalogue',
    authors: ['Unitree Robotics'],
    year: 'n.d.',
    venue: 'Unitree online shop, US dollar storefront',
    url: 'https://shop.unitree.com/products.json?limit=250',
    type: 'docs',
    accessedOn: '2026-12-27',
  },
];
