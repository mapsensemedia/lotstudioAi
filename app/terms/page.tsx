import type { Metadata } from 'next';
import LegalPage, { type LegalSection } from '@/components/LegalPage';

export const metadata: Metadata = {
  title: 'Terms of Service — LotStudio AI',
  description: 'The terms that govern use of the LotStudio AI service.',
};

const SECTIONS: LegalSection[] = [
  {
    id: 'agreement',
    heading: 'The agreement',
    body: (
      <>
        <p>
          These terms are between MAP SENSE MEDIA CORP., a corporation incorporated in British
          Columbia, Canada, with its registered office at 32835 South Fraser Way, Abbotsford,
          British Columbia (&ldquo;LotStudio AI&rdquo;, &ldquo;we&rdquo;), and the business that
          opens an account
          (&ldquo;you&rdquo;). By using the service you accept them. If you are accepting on
          behalf of a dealership, you confirm you are authorised to bind it.
        </p>
        <p>
          Where you and we have signed a separate written agreement, that agreement takes
          precedence over these terms wherever the two conflict.
        </p>
      </>
    ),
  },
  {
    id: 'service',
    heading: 'What the service does',
    body: (
      <>
        <p>
          LotStudio AI replaces the background of vehicle photographs you upload. Depending on
          the mode you select, it either replaces the background behind and around the vehicle,
          or removes distractions from an interior or detail shot.
        </p>
        <p>
          The service does not retouch, recolour, reshape, or otherwise modify the vehicle.
          Badges, emblems, model names, wheels, ride height, paint, trim, lighting units, and
          registration plates are preserved as photographed. Each processed image is accompanied
          by audit metadata recording this.
        </p>
        <p>
          We may change, add, or withdraw background presets and processing modes. We will give
          reasonable notice before withdrawing a preset you actively use.
        </p>
      </>
    ),
  },
  {
    id: 'accounts',
    heading: 'Accounts and access',
    body: (
      <>
        <p>
          Accounts are issued to a named business. You are responsible for the security of your
          login credentials and any API keys issued to you, and for all activity that occurs
          under them. Tell us promptly if you believe a credential has been compromised.
        </p>
        <p>
          You must not share access with anyone outside your business, or use the service on
          behalf of a third party, without our written agreement.
        </p>
      </>
    ),
  },
  {
    id: 'your-content',
    heading: 'Your photographs',
    body: (
      <>
        <p>
          You keep all rights in the photographs you upload. You grant us a limited licence to
          store, transmit, and process them solely to provide the service to you — including
          transmitting them to our image-processing sub-processor as described in the{' '}
          <a href="/privacy">Privacy Policy</a>.
        </p>
        <p>By uploading, you confirm that:</p>
        <ul>
          <li>you own the photographs or have permission to use them;</li>
          <li>you have any consents needed for people or property visible in them; and</li>
          <li>using them through the service breaks no law or third-party right.</li>
        </ul>
        <p>
          We do not use your photographs to train models, and we do not share them with other
          customers.
        </p>
      </>
    ),
  },
  {
    id: 'acceptable-use',
    heading: 'Acceptable use',
    body: (
      <>
        <p>You must not use the service to:</p>
        <ul>
          <li>
            misrepresent a vehicle&rsquo;s condition, specification, or identity, or produce
            images that would mislead a buyer;
          </li>
          <li>process images you have no right to process;</li>
          <li>
            attempt to access another customer&rsquo;s data, or probe, scan, or interfere with
            the service&rsquo;s security; or
          </li>
          <li>resell or white-label the service without our written agreement.</li>
        </ul>
        <p>
          You remain responsible for meeting the advertising and disclosure rules that apply to
          your listings, including any obligation to disclose that a photograph&rsquo;s
          background has been replaced.
        </p>
      </>
    ),
  },
  {
    id: 'plans',
    heading: 'Plans, fees, and volume',
    body: (
      <>
        <p>
          Fees, included volume, and billing period are those set out in your plan or order form.
          Fees are stated exclusive of taxes, which are added where applicable.
        </p>
        <p>
          One unit of volume is one successful processed image. Results you reject do not count
          toward your allowance. If you exceed your allowance we will contact you before charging
          anything additional.
        </p>
        <p>
          Monthly plans are billed in advance and are non-refundable for the period already
          started. Invoiced accounts are payable within 30 days of the invoice date. We may
          suspend the service for accounts more than 30 days overdue after giving notice.
        </p>
      </>
    ),
  },
  {
    id: 'term',
    heading: 'Term and cancellation',
    body: (
      <>
        <p>
          Monthly plans continue until cancelled and can be cancelled at any time. Access
          continues to the end of the paid billing period. To cancel, email us from an address associated with
          your account; we will confirm in writing.
        </p>
        <p>
          We may suspend or terminate access for material breach of these terms, or for non-payment,
          after giving you notice and a reasonable chance to fix the problem — except where the
          breach threatens the security or integrity of the service, in which case we may act
          immediately.
        </p>
        <p>
          After termination you may request an export of your data for 30 days, after which it is deleted as described in the <a href="/privacy">Privacy Policy</a>.
        </p>
      </>
    ),
  },
  {
    id: 'availability',
    heading: 'Availability',
    body: (
      <>
        <p>
          We aim to keep the service available and processing promptly, but we do not commit to a
          specific uptime figure unless one is stated in a separate written agreement. Processing
          depends in part on third-party infrastructure outside our control.
        </p>
        <p>
          We may take the service down for maintenance. Where the work is planned, we will give
          reasonable notice.
        </p>
      </>
    ),
  },
  {
    id: 'warranties',
    heading: 'Warranties and disclaimers',
    body: (
      <>
        <p>
          We warrant that we will provide the service with reasonable skill and care. Beyond
          that, and to the extent the law allows, the service is provided &ldquo;as is&rdquo; and
          we disclaim implied warranties of merchantability and fitness for a particular purpose.
        </p>
        <p>
          Automated image processing is not perfect. You are responsible for reviewing results
          before you publish them — which is why every job passes through a review step before
          export.
        </p>
      </>
    ),
  },
  {
    id: 'liability',
    heading: 'Limitation of liability',
    body: (
      <>
        <p>
          Neither party excludes liability for anything that cannot lawfully be excluded,
          including fraud, or death or personal injury caused by negligence.
        </p>
        <p>
          Subject to that, neither party is liable for indirect or consequential loss, lost
          profits, or lost business, and each party&rsquo;s total liability arising out of this
          agreement is capped at the total fees you paid in the 12 months preceding the claim.
        </p>
      </>
    ),
  },
  {
    id: 'changes',
    heading: 'Changes to these terms',
    body: (
      <p>
        We may update these terms. Where a change materially affects your rights we will give at
        least 30 days notice by email or in-app. Continuing to use the
        service after a change takes effect means you accept the updated terms.
      </p>
    ),
  },
  {
    id: 'law',
    heading: 'Governing law',
    body: (
      <p>
        These terms are governed by the laws of the Province of British Columbia and the
        federal laws of Canada applicable in that province, without regard to conflict-of-laws
        rules. The courts of the Province of British Columbia have exclusive jurisdiction over
        any dispute arising from them, and both parties attorn to that jurisdiction. The United
        Nations Convention on Contracts for the International Sale of Goods does not apply.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of Service"
      summary="The terms that govern your dealership's use of LotStudio AI."
      updated="21 August 2026"
      sections={SECTIONS}
    />
  );
}
