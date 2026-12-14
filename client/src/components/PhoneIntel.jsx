
import '../styles/phone-intel.css';
import { motion } from 'framer-motion';
import {
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  Phone,
  Radio,
  Users,
  Brain,
  Activity,
  Database,
} from 'lucide-react';

const LEVELS = {
  high: 'High Risk',
  medium: 'Suspicious',
  low: 'No Major Warning Signs',
};

function display(value) {
  if (value === null || value === undefined || value === '') {
    return 'Not available';
  }

  if (value === true) return 'Yes';
  if (value === false) return 'No';

  return String(value);
}

function Field({ label, value }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{display(value)}</dd>
    </div>
  );
}

export default function PhoneIntel({ r }) {
  const data = r.phone || {};
  const community = r.community || {};
  const external = r.externalReputation || data.callerApi || {};
  const totals = r.reportTotals || {
    scamsignal: community.count || 0,
    callerApi: 0,
    knownCombined: community.count || 0,
  };

  const Icon = r.level === 'high'
    ? ShieldAlert
    : r.level === 'medium'
      ? ShieldQuestion
      : ShieldCheck;

  return (
    <motion.div
      className="result phone-intel"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className={`verdict lv-${r.level}`}>
        <Icon size={30} />
        <div>
          <b>{LEVELS[r.level] || 'Unknown'}</b>
          <small>
            Based on IPQS phone intelligence and approved ScamSignal community reports.
          </small>
        </div>
      </div>

      <p className="fine">
        Provider: {r.provider} · {r.plan}
      </p>

      <h4 className="phone-intel-heading">
        <Phone size={17} /> Phone Number Details
      </h4>

      <dl className="detail">
        <Field label="Formatted number" value={data.formatted} />
        <Field label="Local format" value={data.localFormat} />
        <Field label="Country" value={data.country} />
        <Field label="Country code" value={data.countryCode} />
        <Field label="Dialing code" value={data.dialingCode} />
        <Field label="Region" value={data.region} />
        <Field label="City" value={data.city} />
        <Field label="Timezone" value={data.timezone} />
      </dl>

      <h4 className="phone-intel-heading">
        <Radio size={17} /> Carrier & Network
      </h4>

      <dl className="detail">
        <Field label="Carrier" value={data.carrier} />
        <Field label="Line type" value={data.lineType} />
        <Field label="VoIP" value={data.voip} />
        <Field label="Prepaid" value={data.prepaid} />
        <Field label="Number valid" value={data.valid} />
        <Field label="Active" value={data.active} />
        <Field label="Active status" value={data.activeStatus} />
      </dl>

      <h4 className="phone-intel-heading">
        <Activity size={17} /> Fraud & Reputation Signals
      </h4>

      <dl className="detail">
        <Field
          label="IPQS fraud score"
          value={data.fraudScore === null ? 'Not available' : `${data.fraudScore}/100`}
        />
        <Field label="Recent abuse" value={data.recentAbuse} />
        <Field label="Risky indicator" value={data.risky} />
        <Field label="Spammer" value={data.spammer} />
        <Field label="Leaked online" value={data.leaked} />
        <Field label="Do not call" value={data.doNotCall} />
        <Field label="User activity" value={data.userActivity} />
      </dl>

      {data.smsPumping && (
        <>
          <h4 className="phone-intel-heading">SMS Pumping Intelligence</h4>
          <dl className="detail">
            <Field label="SMS pumping risk score" value={data.smsPumping.risk_score} />
            <Field label="SMS pumping velocity" value={data.smsPumping.velocity} />
            <Field label="Provider message" value={data.smsPumping.message} />
          </dl>
        </>
      )}

      <h4 className="phone-intel-heading">
        <ShieldQuestion size={17} /> Why this result?
      </h4>

      <div className="sigs">
        {(r.signals || []).map((item, index) => (
          <div
            key={`${item.title}-${index}`}
            className={`sig ${item.level}`}
          >
            <div>
              <b>{item.title}</b>
              <span>{item.text}</span>
            </div>
          </div>
        ))}
      </div>

      <section className="glass phone-intel-panel">
        <h4>
          <Database size={17} /> CallerAPI Global Reputation
        </h4>

        {external.available ? (
          <>
            <p>
              <strong>{external.totalComplaints ?? 0}</strong>
              {' '}CallerAPI complaint(s) recorded.
            </p>

            <dl className="detail">
              <Field
                label="CallerAPI spam score"
                value={external.spamScore === null
                  ? 'Not available'
                  : `${external.spamScore}/100`}
              />
              <Field label="Marked as spam" value={external.isSpam} />
              <Field label="Reputation" value={external.reputation} />
              <Field label="Entity type" value={external.entityType} />
            </dl>

            {external.businessInfo?.name && (
              <div className="phone-intel-report">
                <b>{external.businessInfo.name}</b>
                <p>
                  {[
                    external.businessInfo.industry,
                    external.businessInfo.city,
                    external.businessInfo.country,
                  ].filter(Boolean).join(' · ')}
                </p>
                <small>
                  {external.businessInfo.verified
                    ? 'Verified business information from CallerAPI'
                    : 'Business information supplied by CallerAPI'}
                </small>
              </div>
            )}

            {external.complaints?.map((item, index) => (
              <div className="phone-intel-report" key={`callerapi-${index}`}>
                <b>{item.subject}</b>
                {item.comment && <p>{item.comment}</p>}
                {item.createdAt && (
                  <small>
                    {new Date(item.createdAt).toLocaleDateString()}
                  </small>
                )}
              </div>
            ))}

            {!external.complaints?.length && external.totalComplaints > 0 && (
              <p className="fine">
                CallerAPI returned a complaint count but no individual complaint details for this lookup.
              </p>
            )}
          </>
        ) : (
          <p className="fine">
            {external.reason === 'not_configured'
              ? 'CallerAPI is not configured yet. Add CALLERAPI_API_KEY to server/.env to enable external complaint history.'
              : 'CallerAPI could not return data for this lookup. Other phone intelligence remains available.'}
          </p>
        )}

        <p className="fine">
          Known reports: {totals.knownCombined} total ·
          {' '}ScamSignal: {totals.scamsignal} ·
          {' '}CallerAPI: {totals.callerApi}.
          Counts come from separate sources and may overlap.
        </p>
      </section>

      <section className="glass phone-intel-panel">
        <h4>
          <Users size={17} /> ScamSignal Community
        </h4>

        <p>
          <strong>{community.count || 0}</strong> approved report(s) found.
        </p>

        {community.categories?.length > 0 && (
          <div className="phone-intel-categories">
            {community.categories.map((item) => (
              <span key={item.category}>
                {item.category} · {item.count}
              </span>
            ))}
          </div>
        )}

        {community.reports?.map((report, index) => (
          <div className="phone-intel-report" key={`${report.category}-${index}`}>
            <b>{report.category}</b>
            <p>{report.excerpt}</p>
            <small>
              {report.helpful} found helpful · {report.commentCount} comments
            </small>
          </div>
        ))}

        {community.count === 0 && (
          <p className="fine">
            No approved community reports match this number. This does not prove it is safe.
          </p>
        )}
      </section>

      <section className="glass phone-intel-panel">
        <h4>
          <Brain size={17} /> AI Risk Explanation
        </h4>

        <p>{r.aiExplanation || 'AI explanation unavailable.'}</p>

        <small>
          AI explains provider evidence; the risk classification is determined by ScamSignal's rules.
        </small>
      </section>

      <p className="fine">
        IPQS Free plan limitations may affect available reputation and activation
        data. Unavailable fields are not treated as negative signals. A low fraud
        score does not guarantee safety, and a phone number's carrier, country,
        prepaid or VoIP status alone does not prove fraud.
      </p>
    </motion.div>
  );
}
