import LegalPage from '../components/LegalPage';

// Plain-language draft. Have it reviewed by a qualified professional before public launch.
const SECTIONS = [
  { h: 'Using ScamSignal', p: [
    'ScamSignal provides scam indicators and community information to help you decide before you click, share or pay. Results are guidance, not guarantees. A check with no warnings does not prove something is safe, and a warning does not prove it is a scam.',
    'You are responsible for your own decisions. ScamSignal is not legal, financial or professional advice.',
  ] },
  { h: 'Not an official service', p: [
    'ScamSignal is an independent project. It is not a government service and is not affiliated with any bank, police or authority. If you have lost money, call 1930 and report at cybercrime.gov.in, India\'s official cybercrime reporting portal.',
  ] },
  { h: 'Accounts', ul: [
    'Give accurate information and keep your password secure.',
    'You are responsible for activity under your account.',
    'We may suspend or remove accounts that break these terms.',
  ] },
  { h: 'Community content', p: [
    'You keep ownership of what you post. By posting a report or comment you allow ScamSignal to display it on the service, including your username.',
  ], ul: [
    'Post only what you genuinely experienced or reasonably believe, and describe it honestly.',
    'Do not include passwords, OTPs, ID numbers or other people\'s personal details.',
    'No harassment, defamation, hate, spam or false reports meant to harm someone.',
    'Reports are reviewed before they appear. Moderators may approve, dispute, reject or remove content, and a report\'s status can change over time.',
  ] },
  { h: 'Acceptable use', ul: [
    'Do not attempt to break, overload or scrape the service, or bypass its limits.',
    'Do not use the checkers to prepare or test scams.',
    'Do not manipulate points, votes or badges.',
  ] },
  { h: 'Points and badges', p: ['Points and badges are recognition for contributions. They have no cash value and may be adjusted if content is removed or abuse is found.'] },
  { h: 'Availability and liability', p: [
    'The service is provided as is, without warranties of any kind. We may change, pause or discontinue features at any time. To the extent permitted by law, ScamSignal is not liable for losses arising from your use of, or reliance on, the service.',
  ] },
  { h: 'Changes and governing law', p: [
    'We may update these terms, and continued use means you accept the updated version. These terms are governed by the laws of India. Questions can be sent through the Contact page.',
  ] },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms and Conditions"
      intro="The ground rules for using ScamSignal and its community."
      updated="26 November 2026"
      sections={SECTIONS}
    />
  );
}