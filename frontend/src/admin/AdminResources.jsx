import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, ExternalLink, Eye, EyeOff, FileText, Image as ImageIcon,
  LoaderCircle, Pencil, Plus, Search, Trash2, Upload, X
} from 'lucide-react';
import api, { apiErrorMessage } from '../services/api';
import { useSite } from '../context/SiteContext';
import { resourceAdminConfigs } from './config';
import { Modal } from '../components/States';
import { formatDate, truncate } from '../utils/resources';
import Pagination from '../components/Pagination';

const emptyValue = (field) => {
  if (field.default !== undefined) return field.default;
  if (field.type === 'checkbox') return false;
  if (field.type === 'number') return '';
  return '';
};

function initialForm(config, item = null) {
  const values = {};
  for (const field of config.fields) {
    if (item) {
      let value = item[field.name];
      if (field.type === 'datetime-local' && value) value = new Date(value).toISOString().slice(0, 16);
      values[field.name] = value ?? emptyValue(field);
    } else {
      values[field.name] = emptyValue(field);
    }
  }
  return values;
}

function resolveOptions(field, meta) {
  if (field.options) return field.options;
  const sourceMap = {
    categories: meta.categories || [],
    levels: meta.levels || [],
    classes: meta.classes || [],
    subjects: meta.subjects || [],
    trades: meta.trades || [],
    courses: meta.courses || [],
    ttcPrograms: meta.ttcPrograms || [],
    ttcInstitutions: meta.ttcInstitutions || []
  };
  return (sourceMap[field.optionsSource] || []).map((item) => ({
    value: item.id,
    label: item.educationLevel?.name ? `${item.name} — ${item.educationLevel.name}` : item.name
  }));
}

function currentImage(item, field) {
  if (!item) return '';
  return item[field.name] || '';
}

function publicItemLink(config, item) {
  if (!config?.publicPath) return null;
  if (config.noSlugLink) return config.publicPath;
  const identifier = item.slug || item.id;
  if (!identifier) return config.publicPath;
  return `${config.publicPath.replace(/\/$/, '')}/${encodeURIComponent(String(identifier))}`;
}

function AdminResourceForm({ config, item, meta, onClose, onSaved }) {
  const [form, setForm] = useState(() => initialForm(config, item));
  const [uploads, setUploads] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const isEdit = Boolean(item);

  const setValue = (name, value) => setForm((current) => ({ ...current, [name]: value }));

  const handleFile = (field, file) => {
    if (!file) {
      setUploads((current) => {
        const next = { ...current };
        delete next[field.uploadKey];
        return next;
      });
      return;
    }
    setUploads((current) => ({ ...current, [field.uploadKey]: file }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      const body = new FormData();
      for (const field of config.fields) {
        if (field.type === 'file') {
          if (uploads[field.uploadKey]) body.append(field.uploadKey, uploads[field.uploadKey]);
          const linkValue = form[field.name];
          body.append(field.name, linkValue || '');
          continue;
        }
        const value = form[field.name];
        if (field.type === 'checkbox') body.append(field.name, value ? 'true' : 'false');
        else if (value !== '' && value !== null && value !== undefined) body.append(field.name, value);
      }

      if (isEdit) {
        await api.put(`/admin/${config.api}/${item.id}`, body);
      } else {
        await api.post(`/admin/${config.api}`, body);
      }
      onSaved(isEdit ? `${config.singular} updated.` : `${config.singular} created.`);
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open title={`${isEdit ? 'Edit' : 'Add'} ${config.singular.toLowerCase()}`} onClose={onClose} wide>
      <form className="admin-resource-form" onSubmit={submit}>
        <div className="admin-form-grid">
          {config.fields.map((field) => {
            const value = form[field.name];
            const options = resolveOptions(field, meta);
            const existingImage = currentImage(item, field);
            const fileSelected = uploads[field.uploadKey];
            return (
              <div className={`admin-form-field ${field.col === 2 ? 'span-2' : ''} ${field.type === 'checkbox' ? 'checkbox-field' : ''}`} key={field.name}>
                {field.type === 'checkbox' ? (
                  <label className="checkbox-label">
                    <input type="checkbox" checked={Boolean(value)} onChange={(event) => setValue(field.name, event.target.checked)} />
                    <span><strong>{field.label}</strong>{field.help && <small>{field.help}</small>}</span>
                  </label>
                ) : (
                  <>
                    <label htmlFor={`field-${field.name}`}>
                      {field.label} {field.required && <em>*</em>}
                    </label>
                    {field.type === 'textarea' && (
                      <textarea
                        id={`field-${field.name}`}
                        rows={4}
                        required={field.required}
                        value={value || ''}
                        placeholder={field.placeholder}
                        onChange={(event) => setValue(field.name, event.target.value)}
                      />
                    )}
                    {field.type === 'richtext' && (
                      <textarea
                        id={`field-${field.name}`}
                        rows={10}
                        className="rich-editor"
                        required={field.required}
                        value={value || ''}
                        placeholder="<p>Write the content here…</p>"
                        onChange={(event) => setValue(field.name, event.target.value)}
                      />
                    )}
                    {field.type === 'text' && (
                      <input id={`field-${field.name}`} type="text" required={field.required} value={value || ''} placeholder={field.placeholder} onChange={(event) => setValue(field.name, event.target.value)} />
                    )}
                    {field.type === 'url' && (
                      <input id={`field-${field.name}`} type="url" required={field.required} value={value || ''} placeholder={field.placeholder || 'https://…'} onChange={(event) => setValue(field.name, event.target.value)} />
                    )}
                    {field.type === 'email' && (
                      <input id={`field-${field.name}`} type="email" required={field.required} value={value || ''} placeholder={field.placeholder} onChange={(event) => setValue(field.name, event.target.value)} />
                    )}
                    {field.type === 'number' && (
                      <input id={`field-${field.name}`} type="number" min="0" required={field.required} value={value ?? ''} placeholder={field.placeholder} onChange={(event) => setValue(field.name, event.target.value)} />
                    )}
                    {field.type === 'datetime-local' && (
                      <input id={`field-${field.name}`} type="datetime-local" required={field.required} value={value || ''} onChange={(event) => setValue(field.name, event.target.value)} />
                    )}
                    {field.type === 'select' && (
                      <select id={`field-${field.name}`} required={field.required} value={value || ''} onChange={(event) => setValue(field.name, event.target.value)}>
                        {field.placeholder !== undefined && <option value="">{field.placeholder}</option>}
                        {!field.placeholder && !field.required && <option value="">Choose…</option>}
                        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                    )}
                    {field.type === 'file' && (
                      <div className="admin-file-field">
                        <label className="file-drop">
                          <Upload size={17} />
                          <span>{fileSelected ? fileSelected.name : 'Choose file from this computer'}</span>
                          <input id={`field-${field.name}`} type="file" accept={field.accept} onChange={(event) => handleFile(field, event.target.files?.[0])} />
                        </label>
                        <div className="file-url-field">
                          <label className="file-url-label" htmlFor={`link-${field.name}`}>Or paste an online link</label>
                          <input
                            id={`link-${field.name}`}
                            type="url"
                            placeholder="https://example.com/file.pdf"
                            value={value || ''}
                            onChange={(event) => setValue(field.name, event.target.value)}
                          />
                        </div>
                        {existingImage && field.accept?.startsWith('image') && (
                          <div className="existing-image-preview">
                            <img src={existingImage} alt="Current upload" />
                            <a href={existingImage} target="_blank" rel="noreferrer">View current</a>
                          </div>
                        )}
                        {existingImage && !field.accept?.startsWith('image') && (
                          <a className="existing-file-link" href={existingImage} target="_blank" rel="noreferrer"><FileText size={14} /> View current file</a>
                        )}
                      </div>
                    )}
                    {field.help && field.type !== 'file' && <small className="field-help">{field.help}</small>}
                    {field.help && field.type === 'file' && <small className="field-help">{field.help}</small>}
                  </>
                )}
              </div>
            );
          })}
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="admin-form-footer">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? <LoaderCircle size={15} className="spin" /> : <Upload size={15} />}
            {saving ? 'Saving…' : isEdit ? 'Save changes' : `Create ${config.singular.toLowerCase()}`}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function AdminResources() {
  const { resourceType } = useParams();
  const config = resourceAdminConfigs[resourceType];
  const { meta } = useSite();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const statusField = config?.fields.some((field) => field.name === 'isPublished') ? 'isPublished' : 'isActive';

  const load = async () => {
    if (!config) return;
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/admin/${config.api}`, {
        params: { q: query || undefined, status: status || undefined, page, limit: 20 }
      });
      setItems(response.data.items || []);
      setPagination(response.data.pagination);
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setItems([]);
    setPage(1);
    setQuery('');
    setSearch('');
    setStatus('');
    setNotice('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resourceType]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resourceType, query, status, page]);

  const onSaved = (message) => {
    setModal(null);
    setNotice(message);
    setPage(1);
    load();
  };

  const toggleStatus = async (item) => {
    setBusyId(item.id);
    setNotice('');
    try {
      await api.put(`/admin/${config.api}/${item.id}`, { [statusField]: !item[statusField] });
      setNotice(`${config.singular} ${item[statusField] ? 'unpublished' : 'published'}.`);
      load();
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (item) => {
    const name = item.title || item.name || 'this record';
    if (!window.confirm(`Delete “${name}”? This cannot be undone.`)) return;
    setBusyId(item.id);
    setNotice('');
    try {
      await api.delete(`/admin/${config.api}/${item.id}`);
      setNotice(`${config.singular} deleted.`);
      load();
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setBusyId(null);
    }
  };

  const submitSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setQuery(search.trim());
  };

  if (!config) {
    return (
      <div className="admin-empty-panel">
        <h2>Unknown content section</h2>
        <p>This administration section does not exist.</p>
        <Link to="/admin" className="btn btn-primary">Back to dashboard</Link>
      </div>
    );
  }

  return (
    <div className="admin-resource-page">
      <div className="admin-page-intro compact">
        <div>
          <span className="admin-kicker">{config.typeName || 'Library content'}</span>
          <h2>{config.title}</h2>
          <p>Manage every {config.singular.toLowerCase()} in the public library. Only the administrator can make changes here.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModal({ item: null })}>
          <Plus size={16} /> Add {config.singular.toLowerCase()}
        </button>
      </div>

      <div className="admin-toolbar">
        <form className="admin-search" onSubmit={submitSearch}>
          <Search size={16} />
          <input type="search" placeholder={`Search ${config.title.toLowerCase()}…`} value={search} onChange={(event) => setSearch(event.target.value)} />
          <button type="submit">Search</button>
        </form>
        <div className="admin-toolbar-right">
          <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
            <option value="">All statuses</option>
            <option value="published">Published / active</option>
            <option value="draft">Draft / inactive</option>
          </select>
          <span className="admin-count">{pagination?.total || 0} total</span>
        </div>
      </div>

      {notice && <div className="admin-notice success" role="status">{notice}</div>}
      {error && <div className="admin-notice error" role="alert">{error}</div>}

      <div className="admin-table-card">
        {loading ? (
          <div className="admin-table-loading"><LoaderCircle className="spin" size={22} /> Loading {config.title.toLowerCase()}…</div>
        ) : items.length === 0 ? (
          <div className="admin-empty-panel inline">
            <span className="admin-empty-icon"><ImageIcon size={24} /></span>
            <h3>No {config.title.toLowerCase()} yet</h3>
            <p>Use the “Add {config.singular.toLowerCase()}” button to create the first record.</p>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setModal({ item: null })}><Plus size={14} /> Add now</button>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Resource</th>
                  <th>Context</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th className="actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const image = item.coverImage || item.imageUrl;
                  const title = item.title || item.name;
                  const context = item.subject?.name || item.trade?.name || item.location || item.course?.name || item.type || item.section || '—';
                  const published = statusField === 'isPublished' ? item.isPublished : item.isActive;
                  const viewLink = publicItemLink(config, item);
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="admin-table-resource">
                          {image ? (
                            <img src={image} alt="" className="admin-table-thumb" />
                          ) : (
                            <span className="admin-table-thumb placeholder"><FileText size={16} /></span>
                          )}
                          <div><strong>{title}</strong><span>{item.section && item.section !== 'GENERAL' ? item.section : config.typeName || config.singular}</span></div>
                        </div>
                      </td>
                      <td><span className="table-context">{truncate(context, 40)}</span></td>
                      <td>
                        <button type="button" className={`status-pill ${published ? 'published' : 'draft'}`} onClick={() => toggleStatus(item)} disabled={busyId === item.id} title={published ? 'Click to unpublish' : 'Click to publish'}>
                          {published ? <Eye size={12} /> : <EyeOff size={12} />} {published ? 'Published' : 'Draft'}
                        </button>
                      </td>
                      <td><span className="table-date">{formatDate(item.createdAt)}</span></td>
                      <td>
                        <div className="table-actions">
                          {viewLink && (
                            <Link
                              to={viewLink}
                              target="_blank"
                              rel="noreferrer"
                              title="View on public site"
                              className="icon-action"
                            >
                              <ExternalLink size={15} />
                            </Link>
                          )}
                          <button type="button" className="icon-action" onClick={() => setModal({ item })} title="Edit"><Pencil size={15} /></button>
                          <button type="button" className="icon-action danger" onClick={() => remove(item)} disabled={busyId === item.id} title="Delete"><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination pagination={pagination} onPageChange={setPage} />

      {modal && (
        <AdminResourceForm
          config={config}
          item={modal.item}
          meta={meta}
          onClose={() => setModal(null)}
          onSaved={onSaved}
        />
      )}
    </div>
  );
}
