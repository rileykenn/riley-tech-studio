import type { Metadata } from 'next';
import { RMark } from '../_lp/bits';
import { ABN, EMAIL, PHONE_DISPLAY, PHONE_TEL } from '../_lp/data';
import { Footer } from '../_lp/Sections';

// The privacy page for the whole site: the main site's contact form and the
// Google Ads landing page (/web-design). Google's rules for enhanced
// conversions need a page like this, linked from the page with the form.
// Keep it true: if the forms, the tracking or the services below change,
// change this page and the date at the top.

const UPDATED = '7 December 2026';

export const metadata: Metadata = {
  title: 'Privacy | Riley Tech Studio',
  description:
    'How Riley Tech Studio collects, uses and looks after the details you send through rileytechstudio.com.au, including the free demo form.',
  alternates: { canonical: '/privacy' },
  // Unlike the landing pages, this one can be found in search.
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  openGraph: {
    title: 'Privacy | Riley Tech Studio',
    description: 'How Riley Tech Studio handles the details you send through this website.',
    type: 'website',
    url: '/privacy',
    siteName: 'Riley Tech Studio',
    locale: 'en_AU',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Riley Tech Studio' }],
  },
};

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="privacy-section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <>
      <header className="lp-header">
        <div className="wrap flex h-[var(--header-h)] items-center justify-between gap-4">
          <a href="/" className="flex min-h-11 items-center gap-2.5" aria-label="Riley Tech Studio home">
            <RMark className="h-7 w-7 flex-none" />
            <span className="whitespace-nowrap text-[1.08rem] font-extrabold tracking-[-0.01em]">Riley Tech Studio</span>
          </a>
          <a href="/web-design" className="text-[0.98rem] font-[650] underline underline-offset-4">
            Get a free demo
          </a>
        </div>
      </header>

      <main id="main" className="privacy">
        <div className="wrap">
          <h1>Privacy</h1>
          <p className="privacy-updated">Last updated {UPDATED}</p>

          <p className="privacy-lede">
            Riley Tech Studio is me, Riley Kennedy, a one-person web design and software studio in Cudmirrah NSW (ABN{' '}
            {ABN}). This page explains what I collect through this website, why, who else sees it, and how to get it
            changed or deleted. The short version: I use your details to reply to you and to do the work you asked
            for. I never sell them and I don’t run a mailing list.
          </p>

          <Section title="What I collect">
            <p>When you fill in the free demo form, the contact form, or get in touch another way, I collect what you give me:</p>
            <ul>
              <li>your name, email address and phone number</li>
              <li>your business name, the kind of business it is and the town you’re in</li>
              <li>what you need and anything you write in the message box</li>
            </ul>
            <p>Along with a form, I also record:</p>
            <ul>
              <li>the page you sent it from</li>
              <li>
                if you came from an ad, which ad, search term and campaign it was (the click details Google adds to the
                link). This is kept in your browser for up to 90 days so a form you send later is still matched to that
                click.
              </li>
            </ul>
            <p>
              If you call or text me, I get your phone number and whatever you tell me, the same as any phone call.
            </p>
          </Section>

          <Section title="Why I use it">
            <ul>
              <li>to reply to your enquiry and build the demo or quote you asked for</li>
              <li>to do the work if you hire me, and to keep the records a business has to keep (such as invoices)</li>
              <li>to see which ads and pages bring in enquiries, so I spend less on the ones that don’t</li>
            </ul>
            <p>I don’t use your details to send you marketing, and I don’t sell, rent or trade them to anyone.</p>
          </Section>

          <Section title="Google Ads and measuring enquiries">
            <p>
              I advertise on Google. To know whether an ad led to an enquiry, the pages use Google’s conversion tracking,
              which may set cookies in your browser. When you send the demo form, your browser also sends Google a
              scrambled (hashed) copy of your email address and phone number. Google uses that to match the enquiry to
              the ad click, then discards it; it can’t be turned back into your details, and I never send Google
              anything you wrote in the form.
            </p>
            <p>
              You can read{' '}
              <a href="https://policies.google.com/technologies/partner-sites" {...ext}>
                how Google uses information from sites that use its services
              </a>
              , and turn off personalised ads in{' '}
              <a href="https://myadcenter.google.com" {...ext}>
                My Ad Center
              </a>
              . Blocking cookies in your browser stops the tracking without stopping the page or the form from working.
            </p>
            <p>
              I also use Vercel Web Analytics to count visits and form opens. It doesn’t use cookies or identify you.
            </p>
          </Section>

          <Section title="Who else handles it">
            <p>A few services handle your details for me so the website works. They only use them to provide that service:</p>
            <ul>
              <li>
                <strong>Vercel</strong> hosts the website and runs the forms.
              </li>
              <li>
                <strong>Supabase</strong> stores the enquiries you send, in a database only I can read.
              </li>
              <li>
                <strong>Google</strong> provides ad measurement (above), and maps on some pages.
              </li>
              <li>
                A notification service may forward a new enquiry to my phone so I can reply quickly.
              </li>
            </ul>
            <p>
              Some of these services store or process information outside Australia, including in the United States.
              Beyond these, I only share your details if you ask me to, or if the law requires it.
            </p>
          </Section>

          <Section title="How long I keep it">
            <p>
              I keep an enquiry for as long as I need it to reply and follow up, and client records for as long as tax
              and business law requires. If you don’t go ahead, you can ask me to delete your enquiry at any time.
            </p>
          </Section>

          <Section title="Seeing, fixing or deleting your details">
            <p>
              Email me at <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or call{' '}
              <a href={PHONE_TEL}>{PHONE_DISPLAY}</a> to see what I hold about you, correct it, or have it deleted. I’ll
              answer within 30 days, usually much sooner.
            </p>
            <p>
              If you’re not happy with how I’ve handled a privacy question, tell me first so I can fix it. You can also
              contact the{' '}
              <a href="https://www.oaic.gov.au/privacy/privacy-complaints" {...ext}>
                Office of the Australian Information Commissioner
              </a>
              .
            </p>
          </Section>

          <Section title="Changes to this page">
            <p>
              If the way I handle your details changes, I’ll update this page and the date at the top.
            </p>
          </Section>
        </div>
      </main>
      <Footer />
    </>
  );
}
