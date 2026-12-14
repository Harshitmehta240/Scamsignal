import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Plus, Phone } from 'lucide-react';
import PageShell from '../components/PageShell';

const ITEMS = [
  { id: 'clicked-link', t: 'I clicked a suspicious link.',
    steps: ['Close the page. Do not enter any details.', 'If a file downloaded, do not open it. Delete it and run a security scan.', 'From a safe device, change passwords for accounts you used on that device and turn on two-step verification.', 'Watch your bank, UPI and email activity for anything unfamiliar.', 'Report the link on the national portal if it was part of a fraud attempt.'] },
  { id: 'shared-otp', t: 'I shared an OTP.',
    steps: ['Contact your bank immediately using the number on your card or in the official app.', 'Ask them to block cards or UPI access that may be affected.', 'Change PINs and passwords on affected accounts.', 'Check recent transactions. If money moved, call 1930 and file a report right away.'] },
  { id: 'lost-upi', t: 'I lost money through UPI.',
    steps: ['Call 1930 immediately. Faster reporting improves the chance of action.', 'Report on cybercrime.gov.in.', 'Inform your bank and your UPI app support.', 'Save screenshots, transaction IDs, UPI reference numbers, chats and call logs.', 'Do not pay anyone who offers to recover your money for a fee.'] },
  { id: 'suspicious-call', t: 'I received a suspicious call.',
    steps: ['Hang up. Do not share OTPs, PINs, card details or passwords.', 'Be wary of anyone claiming to be police, customs or a bank who demands money or secrecy.', 'Verify by calling the organisation on its official number, not one the caller gave.', 'Block the number and report it through your phone app or the national portal.'] },
  { id: 'fake-website', t: 'I entered information on a fake website.',
    steps: ['Change the password on any account that shares it, starting with email and banking.', 'Turn on two-step verification.', 'If you entered card or bank details, call your bank to block and reissue.', 'Monitor statements and report the site if money or data was taken.'] },
];

export default function HelpPage() {
  const { hash } = useLocation();

  useEffect(() => {
    const id = hash.slice(1);
    const el = id && document.getElementById(id);
    if (el && el.tagName === 'DETAILS') el.open = true;
  }, [hash]);

  return (
    <PageShell eyebrow="Help Centre" title="Been scammed? You're not alone." intro="Practical first steps for the most common situations. Act quickly and keep records.">
      <div className="callout">
        <Phone size={22} />
        <p>Lost money? Call <b>1930</b> and report on <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer">cybercrime.gov.in</a>, India's official cybercrime reporting portal.</p>
      </div>
      <div className="stack">
        {ITEMS.map((i) => (
          <details key={i.id} id={i.id} className="acc">
            <summary>{i.t}<Plus size={22} /></summary>
            <div className="acc-body">
              <div><h4>What to do</h4><ol>{i.steps.map((s) => <li key={s}>{s}</li>)}</ol></div>
            </div>
          </details>
        ))}
      </div>
      <p className="fine" style={{ marginTop: 24 }}>General guidance only. Follow instructions from your bank and the authorities.</p>
    </PageShell>
  );
}