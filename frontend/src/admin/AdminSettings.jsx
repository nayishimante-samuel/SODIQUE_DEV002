import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeDollarSign, Building2, Check, Globe2, Image as ImageIcon, LoaderCircle,
  Save, Search, Share2, Upload
} from 'lucide-react';
import api, { apiErrorMessage } from '../services/api';
import { useSite } from '../context/SiteContext';
import { LoadingState, ErrorState } from '../components/States';

const defaultSettings = {
  siteName: 'SAMUEL EDUCATION HUB',
  projectName: 'NesaHub',
  tagline: 'Your Knowledge, Your Future, Your Success.',
  founder: 'Nayishimante Samuel',
  contactEmail: '',
  phone: '',
  location: 'Kigali, Rwanda',
  address: '',
  whatsapp: '',
  mapUrl: '',
  portfolioUrl: 'https://nayishimantesamuel.vercel.app',
  facebook: '',
  twitter: '',
  instagram: '',
  youtube: '',
  linkedin: '',
  seoTitle: 'NesaHub | SAMUEL EDUCATION HUB',
  seoDescription: '',
  about: '',
  mission: '',
  vision: '',
  footerNote: '',
  relatedContent: '[]',
  footerLinks: '[]',
  homepageSections: '[]',
  privacyPolicy: '',
  termsOfUse: '',
  adRpm: '0',
  adsenseClient: '',
  adsenseSlot: '',
  monetizationNote: '',
  logoUrl: ''
};

const jsonKeys = ['relatedContent', 'footerLinks', 'homepageSections'];

function prettyJson(value) {
  try {
    return JSON.stringify(JSON.parse(value || '[]'), null, 2);
  } catch {
    return value || '[]';
  }
}

function Field({ label, name, value, onChange, type = 'text', help, placeholder, rows = 3, className = '' }) {
  return (
    <label className={`settings-field ${className}`}>
      <span>{label}</span>
      {type === 'textarea' ? (
        <textarea rows={rows} value={value || ''} onChange={(event) => onChange(name, event.target.value)} placeholder={placeholder} />
      ) : (
        <input type={type} value={value || ''} onChange={(event) => onChange(name, event.target.value)} placeholder={placeholder} />
      )}
      {help && <small>{help}</small>}
    </label>
  );
}

export default function AdminSettings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [logoUploading, setLogoUploading] = useState(false);
  const { refresh: refreshSite } = useSite();

  const load = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/settings');
      const rows = response.data.settings || {};
      const normalized = { ...defaultSettings, ...rows };
      for (const key of jsonKeys) normalized[key] = prettyJson(normalized[key]);
      setSettings(normalized);
      setError('');
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = (name, value) => setSettings((current) => ({ ...current, [name]: value }));

  const save = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    for (const key of jsonKeys) {
      try {
        JSON.parse(settings[key] || '[]');
      } catch {
        setError(`${key} contains invalid JSON. Fix it before saving.`);
        return;
      }
    }
    setSaving(true);
    try {
      const response = await api.put('/admin/settings', { settings });
      setNotice(response.data.message || 'Website settings saved.');
      await refreshSite();
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  const uploadLogo = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setLogoUploading(true);
    setError('');
    setNotice('');
    try {
      const body = new FormData();
      body.append('image', file);
      const response = await api.post('/admin/settings/logo', body);
      setSettings((current) => ({ ...current, logoUrl: response.data.logoUrl }));
      setNotice('Website logo updated.');
      await refreshSite();
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setLogoUploading(false);
      event.target.value = '';
    }
  };

  if (loading) return <LoadingState label="Loading website settings…" />;
  if (error && !settings.siteName) return <ErrorState message={error} onRetry={load} />;

  return (
    <form className="admin-settings-page" onSubmit={save}>
      <div className="admin-page-intro compact">
        <div>
          <span className="admin-kicker">Website management</span>
          <h2>Site information and settings</h2>
          <p>Everything here appears on the public website. Changes are saved only when you press Save settings.</p>
        </div>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? <LoaderCircle size={16} className="spin" /> : <Save size={16} />} {saving ? 'Saving…' : 'Save settings'}
        </button>
      </div>

      {notice && <div className="admin-notice success" role="status"><Check size={15} /> {notice}</div>}
      {error && <div className="admin-notice error" role="alert">{error}</div>}

      <div className="settings-layout">
        <div className="settings-main">
          <section className="settings-card">
            <div className="settings-card-head"><span><Building2 size={18} /></span><div><h3>Website identity</h3><p>Name, project title and founder information.</p></div></div>
            <div className="settings-grid">
              <Field label="Website name" name="siteName" value={settings.siteName} onChange={update} />
              <Field label="Project name (browser title)" name="projectName" value={settings.projectName} onChange={update} />
              <Field label="Tagline" name="tagline" value={settings.tagline} onChange={update} className="span-2" />
              <Field label="Founder and developer" name="founder" value={settings.founder} onChange={update} />
              <Field label="Contact email" name="contactEmail" type="email" value={settings.contactEmail} onChange={update} />
              <Field label="Phone" name="phone" value={settings.phone} onChange={update} />
              <Field label="Location" name="location" value={settings.location} onChange={update} />
            </div>
          </section>

          <section className="settings-card">
            <div className="settings-card-head"><span><Globe2 size={18} /></span><div><h3>Contact and profile links</h3><p>Public contact details and the Visit Me portfolio link.</p></div></div>
            <div className="settings-grid">
              <Field label="Address" name="address" value={settings.address} onChange={update} />
              <Field label="WhatsApp" name="whatsapp" value={settings.whatsapp} onChange={update} />
              <Field label="Portfolio URL (Visit Me button)" name="portfolioUrl" type="url" value={settings.portfolioUrl} onChange={update} className="span-2" />
              <Field label="Map URL" name="mapUrl" type="url" value={settings.mapUrl} onChange={update} className="span-2" />
            </div>
          </section>

          <section className="settings-card">
            <div className="settings-card-head"><span><Share2 size={18} /></span><div><h3>Social media</h3><p>Only configured links appear in the public footer.</p></div></div>
            <div className="settings-grid">
              <Field label="Facebook URL" name="facebook" type="url" value={settings.facebook} onChange={update} />
              <Field label="X / Twitter URL" name="twitter" type="url" value={settings.twitter} onChange={update} />
              <Field label="Instagram URL" name="instagram" type="url" value={settings.instagram} onChange={update} />
              <Field label="YouTube URL" name="youtube" type="url" value={settings.youtube} onChange={update} />
              <Field label="LinkedIn URL" name="linkedin" type="url" value={settings.linkedin} onChange={update} />
            </div>
          </section>

          <section className="settings-card">
            <div className="settings-card-head"><span><Search size={18} /></span><div><h3>About and SEO</h3><p>Search result information and public explanatory content.</p></div></div>
            <div className="settings-grid">
              <Field label="SEO title" name="seoTitle" value={settings.seoTitle} onChange={update} className="span-2" />
              <Field label="SEO description" name="seoDescription" type="textarea" rows={3} value={settings.seoDescription} onChange={update} className="span-2" />
              <Field label="About the library (HTML allowed)" name="about" type="textarea" rows={6} value={settings.about} onChange={update} className="span-2" />
              <Field label="Mission" name="mission" type="textarea" rows={3} value={settings.mission} onChange={update} />
              <Field label="Vision" name="vision" type="textarea" rows={3} value={settings.vision} onChange={update} />
              <Field label="Privacy policy (HTML allowed)" name="privacyPolicy" type="textarea" rows={6} value={settings.privacyPolicy} onChange={update} className="span-2" />
              <Field label="Terms of use (HTML allowed)" name="termsOfUse" type="textarea" rows={6} value={settings.termsOfUse} onChange={update} className="span-2" />
            </div>
          </section>

          <section className="settings-card">
            <div className="settings-card-head"><span><BadgeDollarSign size={18} /></span><div><h3>Monetization and estimated revenue</h3><p>Track visits and estimate advertising revenue. Estimates are not actual payouts.</p></div></div>
            <div className="settings-grid">
              <Field label="Estimated RPM (USD per 1,000 visits)" name="adRpm" type="number" value={settings.adRpm} onChange={update} help="Example: 2.50 means an estimate of $2.50 per 1,000 tracked page views." />
              <Field label="AdSense client ID" name="adsenseClient" value={settings.adsenseClient} onChange={update} placeholder="ca-pub-…" />
              <Field label="AdSense slot ID" name="adsenseSlot" value={settings.adsenseSlot} onChange={update} placeholder="Optional" />
              <Field label="Monetization note" name="monetizationNote" type="textarea" rows={3} value={settings.monetizationNote} onChange={update} className="span-2" />
            </div>
            <div className="settings-callout">
              <BadgeDollarSign size={17} />
              <p>
                SAMUEL EDUCATION HUB records page visits and calculates an <strong>estimated</strong> revenue using the RPM you enter.
                Actual money is paid only through an approved advertising or payment service, such as Google AdSense.
                Review the <Link to="/admin/reports">Reports &amp; analytics</Link> page after the library receives traffic.
              </p>
            </div>
          </section>

          <section className="settings-card">
            <div className="settings-card-head"><span><Search size={18} /></span><div><h3>Footer and related content</h3><p>Manage footer links, related content labels and homepage section settings.</p></div></div>
            <div className="settings-grid">
              <Field label="Footer note" name="footerNote" value={settings.footerNote} onChange={update} className="span-2" />
              <Field label="Related content (JSON array)" name="relatedContent" type="textarea" rows={7} value={settings.relatedContent} onChange={update} className="span-2" help='Example: ["Featured Books", "Latest Notes", "Past Papers"]' />
              <Field label="Footer links (JSON array)" name="footerLinks" type="textarea" rows={7} value={settings.footerLinks} onChange={update} className="span-2" help='Example: [{"label":"About","url":"/about"}]' />
              <Field label="Homepage sections (JSON array)" name="homepageSections" type="textarea" rows={5} value={settings.homepageSections} onChange={update} className="span-2" />
            </div>
          </section>
        </div>

        <aside className="settings-sidebar">
          <div className="settings-card logo-settings">
            <div className="settings-card-head"><span><ImageIcon size={18} /></span><div><h3>Website logo</h3><p>Square image, at least 256 × 256 px.</p></div></div>
            <div className="logo-preview">
              <img src={settings.logoUrl || '/logo.svg'} alt="Current website logo" />
            </div>
            <label className="admin-logo-upload">
              <Upload size={15} /> {logoUploading ? 'Uploading…' : 'Upload new logo'}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadLogo} disabled={logoUploading} />
            </label>
            {settings.logoUrl && <button type="button" className="text-btn" onClick={() => update('logoUrl', '')}>Use default logo</button>}
          </div>
          <div className="settings-sidebar-note">
            <strong>Save reminder</strong>
            <p>Identity, logo and contact changes are not public until you press “Save settings” (logo uploads apply immediately).</p>
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
            {saving ? <LoaderCircle size={16} className="spin" /> : <Save size={16} />} {saving ? 'Saving…' : 'Save all settings'}
          </button>
        </aside>
      </div>
    </form>
  );
}
