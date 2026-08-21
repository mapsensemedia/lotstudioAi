import type { Metadata } from 'next';
import LegalPage, { type LegalSection } from '@/components/LegalPage';

export const metadata: Metadata = {
  title: 'Data Processing Addendum — LotStudio AI',
  description: 'How LotStudio AI processes dealership data as a processor.',
};

const SECTIONS: LegalSection[] = [
  {
    id: 'roles',
    heading: 'Roles of the parties',
    body: (
      <>
        <p>
          This Addendum forms part of the <a href="/terms">Terms of Service</a> between
          [COMPANY LEGAL NAME] (&ldquo;Processor&rdquo;) and the dealership using the service
          (&ldquo;Controller&rdquo;).
        </p>
        <p>
          You are the controller of the photographs and personal information you upload. We
          process it only on your documented instructions — which, in the ordinary course, are
          the actions you take in the application and through the API.
        </p>
      </>
    ),
  },
  {
    id: 'scope',
    heading: 'Subject matter and duration',
    body: (
      <>
        <p>
          <strong>Subject matter:</strong> replacement of photographic backgrounds and removal of
          distractions from vehicle photographs, and production of the accompanying integrity
          audit.
        </p>
        <p>
          <strong>Duration:</strong> for as long as your account is active, plus the retention
          period set out in the <a href="/privacy">Privacy Policy</a>.
        </p>
        <p>
          <strong>Nature and purpose:</strong> automated image processing, storage, and delivery.
        </p>
      </>
    ),
  },
  {
    id: 'data',
    heading: 'Categories of data and data subjects',
    body: (
      <>
        <p>
          <strong>Data subjects:</strong> your staff who hold accounts; and any individuals
          incidentally identifiable in uploaded photographs.
        </p>
        <p>
          <strong>Categories of personal data:</strong> account email addresses; and personal
          information contained within photographs. The latter warrants specific attention:{' '}
          <strong>vehicle registration plates are deliberately preserved</strong> by the service
          rather than obscured, and photographs may also capture people, vehicles belonging to
          others, or documents in the background.
        </p>
        <p>
          <strong>Special category data:</strong> none is required or requested. You must not
          upload photographs containing special category data.
        </p>
      </>
    ),
  },
  {
    id: 'obligations',
    heading: 'Our obligations',
    body: (
      <ul>
        <li>Process personal data only on your documented instructions.</li>
        <li>Ensure personnel with access are bound by confidentiality.</li>
        <li>
          Apply the technical and organisational measures described in the{' '}
          <a href="/security">Security</a> document.
        </li>
        <li>Not engage a new sub-processor without notice and the chance to object.</li>
        <li>Assist you, as far as reasonably possible, with data subject requests.</li>
        <li>
          Assist you with data protection impact assessments and consultations with regulators
          where the law requires.
        </li>
        <li>Delete or return personal data at the end of the engagement, as you elect.</li>
        <li>Make available the information needed to demonstrate compliance.</li>
      </ul>
    ),
  },
  {
    id: 'your-obligations',
    heading: 'Your obligations',
    body: (
      <>
        <p>You confirm that:</p>
        <ul>
          <li>
            you have a lawful basis for the personal information contained in the photographs you
            upload, including any registration plates and any individuals visible in them;
          </li>
          <li>your instructions to us will not cause us to breach applicable data protection law; and</li>
          <li>
            you have given any notices and obtained any consents your own privacy obligations
            require.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'sub-processors',
    heading: 'Authorised sub-processors',
    body: (
      <>
        <p>You authorise the following sub-processors:</p>
        <ul>
          <li>
            <strong>OpenAI</strong> — image processing. Uploaded photographs are transmitted to
            OpenAI to generate the replacement background. Region: United States.
          </li>
          <li>
            <strong>Render</strong> — hosting and storage. Region: United States (Oregon).
          </li>
          <li>
            <strong>Supabase</strong> — authentication and account records. Region: [SUPABASE
            REGION].
          </li>
          <li>[PAYMENT PROCESSOR — add once billing is live.]</li>
        </ul>
        <p>
          We will give at least [SUB-PROCESSOR NOTICE PERIOD — commonly 30 days] notice before
          adding or replacing a sub-processor. If you reasonably object on data protection
          grounds, you may terminate the affected service without penalty.
        </p>
      </>
    ),
  },
  {
    id: 'transfers',
    heading: 'International transfers',
    body: (
      <>
        <p>
          Processing takes place in the <strong>United States</strong>. Where you are established
          in Canada, the EU, or the UK, this is a cross-border transfer.
        </p>
        <p>
          For Canadian controllers, we make this disclosure so you can meet your own transparency
          obligations under PIPEDA and, in British Columbia, PIPA — including telling your own
          customers and staff that their information may be stored and processed outside Canada
          and may be accessible to US authorities under US law.
        </p>
        <p>
          For EU and UK controllers, transfers are made under [TRANSFER MECHANISM — e.g. Standard
          Contractual Clauses, incorporated by reference], with the transfer impact assessment
          available on request.
        </p>
      </>
    ),
  },
  {
    id: 'breach',
    heading: 'Personal data breaches',
    body: (
      <p>
        We will notify you without undue delay, and in any event within [BREACH NOTIFICATION
        WINDOW — commonly 72 hours] of becoming aware of a personal data breach affecting your
        data. The notice will describe the nature of the breach, the categories and approximate
        volume of data affected, the likely consequences, and the measures taken or proposed.
      </p>
    ),
  },
  {
    id: 'audit',
    heading: 'Audit',
    body: (
      <p>
        On reasonable written notice, and no more than [AUDIT FREQUENCY — commonly once per
        year] unless a regulator requires otherwise, we will make available information necessary
        to demonstrate compliance with this Addendum and allow for an audit conducted by you or a
        mutually agreed auditor, subject to confidentiality and to reasonable limits on
        disruption.
      </p>
    ),
  },
  {
    id: 'deletion',
    heading: 'Return and deletion',
    body: (
      <p>
        On termination you may request return or deletion of personal data. We will comply within
        [DELETION WINDOW] except where law requires us to retain a copy, in which case we will
        tell you what is retained and why. Backups are overwritten on a rolling schedule.
      </p>
    ),
  },
  {
    id: 'precedence',
    heading: 'Precedence',
    body: (
      <p>
        Where this Addendum conflicts with the <a href="/terms">Terms of Service</a>, this
        Addendum prevails in respect of the processing of personal data.
      </p>
    ),
  },
];

export default function DpaPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Data Processing Addendum"
      summary="How we handle dealership data when we process it on your behalf, and who else is involved."
      updated="21 August 2026"
      sections={SECTIONS}
    />
  );
}
