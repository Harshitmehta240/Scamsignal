
import { useEffect, useRef, useState } from 'react';
import {
  Link,
  Navigate,
  useParams,
  useSearchParams,
  useNavigate,
} from 'react-router-dom';
import { motion } from 'framer-motion';
import jsQR from 'jsqr';

import {
  Globe,
  PhoneCall,
  QrCode,
  Wallet,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  ImageUp,
  Flag,
  LifeBuoy,
  Award,
} from 'lucide-react';

import PageShell from '../components/PageShell';
import { useAuth } from '../context/AuthContext';
import api, { errMsg } from '../utils/api';
import { BADGES } from '../utils/badges';
import CommunityLookup from '../components/CommunityLookup';
import UpiIntel, { UpiChecking } from '../components/UpiIntel';
import PhoneIntel from '../components/PhoneIntel';

import {
  analyzeUrl,
  analyzeUpi,
  analyzeQrContent,
  LABELS,
} from '../utils/analyze';

const CFG = {
  url: {
    tab: 'URL',
    icon: Globe,
    title: 'URL Intelligence',
    intro:
      'Paste a suspicious link. We inspect the address for common phishing patterns before you open it.',
    ph: 'https://example.com/login',
  },

  phone: {
    tab: 'Phone',
    icon: PhoneCall,
    title: 'Phone Number Intelligence',
    intro:
      'Check a phone number using international number validation, carrier intelligence, fraud reputation and ScamSignal community reports.',
    ph: '+91 98765 43210',
  },

  qr: {
    tab: 'QR',
    icon: QrCode,
    title: 'QR Code Analysis',
    intro:
      'Upload a QR image. ScamSignal reads its contents and sends UPI IDs or website links to the correct checker.',
  },

  upi: {
    tab: 'UPI',
    icon: Wallet,
    title: 'UPI Checker',
    intro:
      'Check a UPI ID against ScamSignal community reports before you pay. We never start a payment or contact the account holder.',
    ph: 'name@bank',
  },
};

// Decode QR image in the browser.
async function decodeQr(file) {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file.');
  }

  const imageUrl = URL.createObjectURL(file);

  try {
    const img = new Image();
    img.src = imageUrl;

    await img.decode();

    if (!img.naturalWidth || !img.naturalHeight) {
      throw new Error('The selected image could not be loaded.');
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', {
      willReadFrequently: true,
    });

    if (!ctx) {
      throw new Error('Your browser could not process this image.');
    }

    // Try original size and an enlarged version for small QR images.
    const maxDimension = 1800;
    const originalScale = Math.min(
      1,
      maxDimension / Math.max(img.naturalWidth, img.naturalHeight)
    );

    const scales = [
      originalScale,
      Math.min(3, originalScale * 1.5),
      Math.min(4, originalScale * 2),
    ];

    for (const scale of [...new Set(scales)]) {
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.imageSmoothingEnabled = scale < 1;

      ctx.drawImage(
        img,
        0,
        0,
        canvas.width,
        canvas.height
      );

      const imageData = ctx.getImageData(
        0,
        0,
        canvas.width,
        canvas.height
      );

      const decoded = jsQR(
        imageData.data,
        imageData.width,
        imageData.height,
        {
          inversionAttempts: 'attemptBoth',
        }
      );

      if (decoded?.data) {
        return decoded.data.trim();
      }
    }

    return null;
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

// Identify the content stored inside the QR.
function identifyQrContent(rawText) {
  const decoded = String(rawText || '').trim();

  if (!decoded) {
    return { type: 'unknown', value: '' };
  }

  // UPI payment QR.
  if (/^upi:\/\/pay(?:\?|$)/i.test(decoded)) {
    try {
      const params = new URL(decoded).searchParams;
      const upiId = params.get('pa')?.trim();

      if (upiId) {
        return {
          type: 'upi',
          value: upiId,
        };
      }

      return {
        type: 'unknown',
        value: decoded,
        error: 'UPI payment QR detected, but it does not contain a UPI ID.',
      };
    } catch {
      return {
        type: 'unknown',
        value: decoded,
        error: 'The UPI payment information in this QR is invalid.',
      };
    }
  }

  // Direct UPI ID.
  const upiPattern =
    /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z0-9.-]{2,64}$/;

  if (upiPattern.test(decoded)) {
    return {
      type: 'upi',
      value: decoded,
    };
  }

  // Website URL.
  const hasProtocol = /^https?:\/\//i.test(decoded);
  const startsWithWww = /^www\./i.test(decoded);

  const looksLikeDomain =
    /^[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:[/:?#].*)?$/i.test(decoded);

  if (hasProtocol || startsWithWww || looksLikeDomain) {
    const url = hasProtocol
      ? decoded
      : `https://${decoded}`;

    return {
      type: 'url',
      value: url,
    };
  }

  return {
    type: 'unknown',
    value: decoded,
  };
}

function adaptUpi(data) {
  return {
    upi: data,
    level: data.level || null,
    signals: data.signals || [],
    details: [],
  };
}

function adaptPhone(data) {
  return {
    phone: data.phone,
    community: data.community,
    aiExplanation: data.aiExplanation,
    aiStatus: data.aiStatus,
    provider: data.provider,
    level: data.level || null,
    signals: data.signals || [],
    details: [],
  };
}

function Result({ r }) {
  if (r.error) {
    return (
      <div className="result">
        <div className="verdict lv-high">
          <ShieldAlert size={28} />
          <div>
            <b>{r.error}</b>
          </div>
        </div>
      </div>
    );
  }

  const Icon =
    r.level === 'low'
      ? ShieldCheck
      : r.level === 'medium'
        ? ShieldQuestion
        : ShieldAlert;

  return (
    <motion.div
      className="result"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className={`verdict lv-${r.level}`}>
        <Icon size={30} />

        <div>
          <b>{LABELS[r.level]}</b>
          <small>
            Based on pattern checks. Not a guarantee either way.
          </small>
        </div>
      </div>

      {r.decoded && (
        <dl className="detail">
          <dt>Decoded QR Content</dt>
          <dd style={{ overflowWrap: 'anywhere' }}>
            {r.decoded}
          </dd>
        </dl>
      )}

      <div className="sigs">
        {r.signals?.map((s) => (
          <div key={s.title} className={`sig ${s.level}`}>
            <div>
              <b>{s.title}</b>
              <span>{s.text}</span>
            </div>
          </div>
        ))}
      </div>

      {r.details?.length > 0 && (
        <dl className="detail">
          {r.details.map((d) => (
            <div key={d.k} style={{ display: 'contents' }}>
              <dt>{d.k}</dt>
              <dd>{d.v}</dd>
            </div>
          ))}
        </dl>
      )}

      <p className="fine">
        If you already clicked, paid or shared a code, see the{' '}
        <Link to="/help" style={{ color: 'var(--cyan)' }}>
          Help Centre
        </Link>.
      </p>
    </motion.div>
  );
}

export default function ScanPage() {
  const { type } = useParams();
  const cfg = CFG[type];

  const [sp] = useSearchParams();
  const navigate = useNavigate();

  const { user, loading } = useAuth();

  const [value, setValue] = useState('');
  const [result, setResult] = useState(null);
  const [preview, setPreview] = useState(null);
  const [over, setOver] = useState(false);
  const [note, setNote] = useState('');
  const [earned, setEarned] = useState([]);
  const [checking, setChecking] = useState(false);

  const auto = useRef('');
  const reqId = useRef(0);

  // Save scan history.
  const persist = async (r, input) => {
    setNote('');
    setEarned([]);

    if ((r?.upi || r?.phone) && !r.level) {
      if (user) {
        setNote(
          'This check could not be completed, so it was not saved to your history.'
        );
      }
      return;
    }

    if (!user || !r || r.error) return;

    try {
      const { data } = await api.post('/scans', {
        type,
        input,
        level: r.level,
        signals: (r.signals || []).map((s) => ({
          level: s.level,
          title: s.title,
        })),
      });

      setNote(
        data.saved
          ? 'Saved to your history.'
          : 'History saving is turned off in your profile.'
      );

      setEarned(data.newBadges || []);
    } catch {
      setNote('Could not save this check.');
    }
  };

  // Run the selected checker.
  const execute = async (input) => {
    const myId = ++reqId.current;
    const trimmed = String(input || '').trim();

    setNote('');
    setEarned([]);

    if (!trimmed) {
      setChecking(false);

      setResult({
        error:
          type === 'phone'
            ? 'Please enter a phone number.'
            : type === 'upi'
              ? 'Please enter a UPI ID.'
              : 'Please enter a value.',
      });

      return;
    }

    // URL checker.
    if (type === 'url') {
      const r = analyzeUrl(trimmed);

      setResult(r);
      await persist(r, trimmed);

      return;
    }

    // QR is handled by image upload.
    if (type === 'qr') return;

    // Phone and UPI use their existing backend endpoints.
    setChecking(true);
    setResult(null);

    try {
      if (type === 'phone') {
        const { data } = await api.post('/phone/check', {
          phone: trimmed,
        });

        if (myId !== reqId.current) return;

        const r = adaptPhone(data);

        setResult(r);
        setChecking(false);

        await persist(
          r,
          data.phone?.formatted || trimmed
        );

        return;
      }

      if (type === 'upi') {
        const { data } = await api.post('/upi/check', {
          upiId: trimmed,
        });

        if (myId !== reqId.current) return;

        const r = adaptUpi(data);

        setResult(r);
        setChecking(false);

        await persist(r, data.upiId || trimmed);
      }
    } catch (e) {
      if (myId !== reqId.current) return;

      setChecking(false);
      setResult({ error: errMsg(e) });
    }
  };

  // Reset page state when changing checker tabs.
  useEffect(() => {
    reqId.current += 1;

    setChecking(false);
    setValue('');
    setResult(null);
    setPreview(null);
    setNote('');
    setEarned([]);

    auto.current = '';
  }, [type]);

  // Handle values passed through the URL.
  useEffect(() => {
    const q = sp.get('q');
    const source = sp.get('source');

    const key = `${type}:${q}:${source}`;

    if (!cfg || !q || loading || auto.current === key) {
      return;
    }

    auto.current = key;
    setValue(q);

    // QR-detected data is filled into the checker.
    // The user chooses when to run the check.
    if (source === 'qr') {
      setResult(null);
      setChecking(false);
      return;
    }

    // Preserve existing automatic checking for other links.
    execute(q);
  }, [type, sp, loading, user]);

  if (!cfg) {
    return <Navigate to="/scan/url" replace />;
  }

  const submit = (e) => {
    e.preventDefault();

    if (checking) return;

    execute(value);
  };

  // QR image upload and automatic routing.
  const onFile = async (file) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setResult({
        error: 'Please choose an image file.',
      });
      return;
    }

    setResult(null);
    setNote('');

    const imagePreview = URL.createObjectURL(file);

    setPreview((oldPreview) => {
      if (oldPreview) URL.revokeObjectURL(oldPreview);
      return imagePreview;
    });

    try {
      const decodedText = await decodeQr(file);

      if (!decodedText) {
        setResult({
          error:
            'QR code could not be read. Try a clear image with the complete QR code visible.',
        });
        return;
      }

      const detected = identifyQrContent(decodedText);

      // UPI QR detected.
      if (detected.type === 'upi') {
        navigate(
          `/scan/upi?q=${encodeURIComponent(detected.value)}&source=qr`
        );
        return;
      }

      // URL QR detected.
      if (detected.type === 'url') {
        navigate(
          `/scan/url?q=${encodeURIComponent(detected.value)}&source=qr`
        );
        return;
      }

      // QR contains other information.
      const r = detected.error
        ? {
            error: detected.error,
          }
        : analyzeQrContent(detected.value);

      setResult({
        ...r,
        decoded: detected.value,
      });

      await persist(
        {
          ...r,
          decoded: detected.value,
        },
        detected.value
      );
    } catch (e) {
      console.error('QR decoding failed:', e);

      setResult({
        error:
          e.message || 'Could not read this QR image. Please try another image.',
      });
    }
  };

  return (
    <PageShell
      eyebrow="Scanner"
      title={cfg.title}
      intro={cfg.intro}
    >
      <div className="scan-tabs">
        {Object.entries(CFG).map(([k, c]) => (
          <Link
            key={k}
            to={`/scan/${k}`}
            className={`scan-tab ${k === type ? 'on' : ''}`}
          >
            <c.icon size={16} />
            {c.tab}
          </Link>
        ))}
      </div>

      <div className="scan-layout">
        <div>
          <div className="scan-box glass">
            {type === 'qr' ? (
              <>
                <label
                  className={`drop ${over ? 'over' : ''}`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setOver(true);
                  }}
                  onDragLeave={() => setOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setOver(false);
                    onFile(e.dataTransfer.files[0]);
                  }}
                >
                  {preview ? (
                    <img
                      src={preview}
                      alt="Uploaded QR code"
                    />
                  ) : (
                    <ImageUp size={36} />
                  )}

                  <span>
                    {preview
                      ? 'Choose another image'
                      : 'Drop a QR image here, or click to upload'}
                  </span>

                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      onFile(file);
                      e.target.value = '';
                    }}
                  />
                </label>

                <p className="scan-hint">
                  QR images are decoded in your browser. ScamSignal does not
                  open detected links or start payments.
                </p>
              </>
            ) : (
              <form onSubmit={submit}>
                <div className="scan-row">
                  <input
                    className="scan-input"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder={cfg.ph}
                    aria-label={cfg.title}
                    autoComplete="off"
                    spellCheck="false"
                  />

                  <button
                    className="btn btn-primary"
                    type="submit"
                    disabled={checking}
                  >
                    <ScanSearch size={18} />
                    {checking ? 'Checking…' : 'Analyze'}
                  </button>
                </div>

                <p className="scan-hint">
                  {type === 'upi'
                    ? 'Your UPI ID is checked against ScamSignal community reports. We never start a payment or contact the account holder.'
                    : type === 'phone'
                      ? 'Enter an international number with country code, such as +91 98765 43210. We never call or message the number.'
                      : 'We never open the link.'}
                </p>
              </form>
            )}
          </div>

          {checking && type === 'upi' && <UpiChecking />}

          {checking && type === 'phone' && (
            <div className="result" role="status">
              <p>
                Checking phone number validity, country, carrier, fraud
                reputation and community reports…
              </p>
            </div>
          )}

          {result?.upi && <UpiIntel r={result} />}

          {result?.phone && <PhoneIntel r={result} />}

          {result &&
            !result.error &&
            !result.upi &&
            !result.phone && (
              <Result r={result} />
            )}

          {result &&
            !result.error &&
            !result.upi &&
            !result.phone && (
              <CommunityLookup
                type={type}
                result={result}
                value={value}
              />
            )}

          {result && !result.error && (
            <p className="fine" style={{ marginTop: 14 }}>
              {user ? (
                note
              ) : (
                <>
                  <Link
                    to="/login"
                    state={{ from: `/scan/${type}` }}
                    style={{ color: 'var(--lime)' }}
                  >
                    Sign in
                  </Link>{' '}
                  to save checks to your history.
                </>
              )}

              {earned.length > 0 && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    marginLeft: 10,
                    color: 'var(--lime)',
                  }}
                >
                  <Award size={14} />
                  Badge unlocked:{' '}
                  {earned
                    .map(
                      (id) =>
                        BADGES.find((b) => b.id === id)?.name
                    )
                    .join(', ')}
                </span>
              )}
            </p>
          )}
        </div>

        <aside className="side-box glass">
          <h3>Seen something suspicious?</h3>

          <p>
            Community reporting helps others avoid the same trap.
          </p>

          <Link to="/report" className="btn btn-ghost">
            <Flag size={16} />
            Report it
          </Link>

          <Link to="/help" className="btn btn-ghost">
            <LifeBuoy size={16} />
            Already affected? Get help
          </Link>

          {user && (
            <Link to="/history" className="btn btn-ghost">
              Your scan history
            </Link>
          )}
        </aside>
      </div>
    </PageShell>
  );
}
