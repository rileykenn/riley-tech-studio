'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';

type FooterLink = { label: string; href: string; external?: boolean };

const footerLinks: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Company',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Work', href: '/work' },
      { label: 'Blog', href: '/blog' },
      { label: 'Process', href: '/about#how-it-works' },
      { label: 'Contact', href: '/#contact' },
    ],
  },
  {
    title: 'Contact',
    links: [
      { label: '0499 545 069', href: 'tel:+61499545069' },
      { label: 'contactrileykennedy@gmail.com', href: 'mailto:contactrileykennedy@gmail.com' },
      {
        label: '22 Swan Avenue, Cudmirrah NSW 2540, Australia',
        href: 'https://www.google.com/maps/search/?api=1&query=22+Swan+Avenue+Cudmirrah+NSW+2540',
        external: true,
      },
      {
        label: 'Facebook',
        href: 'https://www.facebook.com/people/Riley-Tech-Studio/61587605182661/',
        external: true,
      },
    ],
  },
];

export default function Footer() {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--color-border)',
        paddingTop: '4rem',
        paddingBottom: '2rem',
        background: 'var(--color-surface)',
      }}
    >
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="footer-grid"
        >
          {/* Brand */}
          <div style={{ maxWidth: '280px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1rem' }}>
              <Image
                src="/rts-logo-black.webp"
                alt="Riley Tech Studio"
                width={28}
                height={28}
                style={{ borderRadius: '6px' }}
              />
              <span
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontWeight: 700,
                  fontSize: '0.9375rem',
                  color: 'var(--color-foreground)',
                  letterSpacing: '-0.02em',
                }}
              >
                Riley Tech Studio
              </span>
            </div>
            <p
              style={{
                fontSize: '0.875rem',
                lineHeight: 1.6,
                color: 'var(--color-foreground-subtle)',
              }}
            >
              Custom software and websites for businesses across the
              Shoalhaven &amp; Illawarra, NSW.
            </p>
            <p
              style={{
                marginTop: '0.875rem',
                fontSize: '0.8125rem',
                lineHeight: 1.6,
                color: 'var(--color-foreground-subtle)',
              }}
            >
              Serving Wollongong, Kiama, Berry, Nowra, Huskisson, Sussex Inlet
              and Jervis Bay.
            </p>
          </div>

          {/* Link columns */}
          {footerLinks.map((group) => (
            <div key={group.title}>
              <div
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: 'var(--color-foreground)',
                  marginBottom: '1rem',
                  fontFamily: 'var(--font-heading)',
                }}
              >
                {group.title}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                {group.links.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    style={{
                      fontSize: '0.875rem',
                      color: 'var(--color-foreground-subtle)',
                      textDecoration: 'none',
                      transition: 'color 200ms',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = 'var(--color-primary)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = 'var(--color-foreground-subtle)';
                    }}
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </motion.div>

        {/* Divider */}
        <div
          style={{
            marginTop: '3rem',
            paddingTop: '1.5rem',
            borderTop: '1px solid var(--color-border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <span
            style={{
              fontSize: '0.8125rem',
              color: 'var(--color-foreground-subtle)',
            }}
          >
            &copy; {new Date().getFullYear()} Riley Tech Studio. All rights reserved. ABN 82 944 887 387 ·{' '}
            <a href="/privacy" style={{ textDecoration: 'underline', color: 'inherit' }}>Privacy</a>
          </span>

          <span
            style={{
              fontSize: '0.8125rem',
              color: 'var(--color-foreground-subtle)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.375rem',
            }}
          >
            Built by <a href="https://www.rileytechstudio.com.au" style={{ textDecoration: 'underline', color: 'inherit' }}>Riley Tech Studio</a> on the South Coast
          </span>
        </div>
      </div>

      <style jsx global>{`
        .footer-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2.5rem;
        }
        @media (min-width: 640px) {
          .footer-grid {
            grid-template-columns: 1.5fr 1fr 1fr;
            gap: 4rem;
          }
        }
      `}</style>
    </footer>
  );
}
