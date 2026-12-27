import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import AboutPage from '@/app/about/page';
import { ABOUT_STATEMENT, AUTHOR_NAME } from '@/lib/identity';

describe('About page', () => {
  it('opens on what Robot Wiki is and who writes it, as its structured data does', () => {
    render(<AboutPage />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/^About Robot Wiki$/);
    const lead = document.querySelector('[data-about-scope]') as HTMLElement;
    expect(lead.textContent?.startsWith(`${ABOUT_STATEMENT} `)).toBe(true);
    expect(within(lead).getByRole('link', { name: AUTHOR_NAME })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/credits\/?#about-heading$/),
    );
    const about = [...document.querySelectorAll('script[type="application/ld+json"]')]
      .map((script) => JSON.parse(script.textContent ?? '{}'))
      .find((node) => node['@type'] === 'AboutPage');
    expect(about).toMatchObject({ name: 'About Robot Wiki', description: ABOUT_STATEMENT });
  });
});
