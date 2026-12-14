import LegalPage from '../components/LegalPage';

// Plain-language draft describing how this build works. Have it reviewed by a qualified professional before public launch.
const SECTIONS = [
  { h: 'What this policy covers', p: [
    'ScamSignal helps people investigate suspicious links, phone numbers, UPI IDs and QR codes. This policy explains what information the service handles and the choices you have.',
  ] },
  { h: 'Information we collect', ul: [
    'Account details: your name, username, email and a password stored only as a salted hash, never in readable form.',
    'Scan history: if you are signed in and history saving is on, the text you checked (a link, number, UPI ID or decoded QR content), the result level and the warning titles shown.',
    'Community content: reports and comments you post, with your username. Public once approved.',
    'Messages you send through the Contact page, with the name and email you enter.',
    'A sign-in cookie that keeps you logged in (see Cookies).',
  ] },
  { h: 'Checks run in your browser', p: [
    'Pattern checks for links, phone numbers and UPI IDs run in your browser. QR images are decoded in your browser and the image is never uploaded.',
    'To show matching community reports, the link domain, number or UPI ID you checked is sent to our server and compared with approved reports. This lookup also works when you are not signed in.',
    'We never open the links you check or contact the numbers you enter.',
  ] },
  { h: 'How we use information', ul: [
    'To run your account and show your scan history.',
    'To publish, moderate and rank community reports and comments, and calculate points and badges.',
    'To protect the service, for example with rate limiting and abuse prevention.',
    'To reply to messages you send us.',
  ] },
  { h: 'What others can see', p: [
    'Your public profile shows your name, username, bio, points, badges and approved reports. Reports and comments show your username. Your scan history, email and account settings are private.',
    'We do not sell your personal information.',
  ] },
  { h: 'Cookies and third parties', ul: [
    'One strictly necessary cookie keeps you signed in for up to 7 days. It is not readable by page scripts.',
    'We do not use advertising or analytics cookies.',
    'Pages load fonts from Google Fonts, so your browser contacts Google to fetch them.',
    'Our hosting and database providers process data on our behalf to run the service.',
  ] },
  { h: 'Your choices', ul: [
    'Turn off history saving any time in your profile.',
    'Delete individual scans or your whole history from the Scan history page.',
    'Delete your own reports and comments.',
    'Change your name, bio and password in your profile.',
    'To delete your account or ask a privacy question, use the Contact page.',
  ] },
  { h: 'Security', p: [
    'We use hashed passwords, protected cookies and rate limiting. No online service can guarantee perfect security, so please use a strong, unique password.',
  ] },
  { h: 'Children', p: ['ScamSignal is not directed at children. If you are under 18, please use it with a parent or guardian.'] },
  { h: 'Changes and contact', p: [
    'We may update this policy as the service changes. The date above shows the latest version. Questions can be sent through the Contact page.',
  ] },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      intro="What ScamSignal collects, why, and the controls you have."
      updated="26 November 2026"
      sections={SECTIONS}
    />
  );
}