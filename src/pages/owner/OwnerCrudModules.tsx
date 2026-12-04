import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { ImageUploadField } from './OwnerContentModules';
import type { BlogPostItem, CreativeWorkItem, ProjectItem, ServiceItem } from '../../types';

interface CrudProps {
  onNotify: (type: 'success' | 'error', msg: string) => void;
  onPublicSync: () => Promise<void>;
}

const inputCls =
  'w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#0A0A0E] text-sm';
const textareaCls =
  'w-full p-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#0A0A0E] text-sm';

// --- D. Projects Manager ---
export const ProjectsManagerModule: React.FC<CrudProps> = ({ onNotify, onPublicSync }) => {
  const [items, setItems] = useState<ProjectItem[]>([]);
  const [editing, setEditing] = useState<Partial<ProjectItem> | null>(null);

  const load = async () => {
    const res = await apiRequest<{ projects: ProjectItem[] }>('/api/owner/projects', { authScope: 'owner' });
    setItems(res.projects);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      if (editing.id) {
        await apiRequest(`/api/owner/projects/${editing.id}`, { method: 'PUT', authScope: 'owner', body: editing });
      } else {
        await apiRequest('/api/owner/projects', { method: 'POST', authScope: 'owner', body: editing });
      }
      setEditing(null);
      await load();
      await onPublicSync();
      onNotify('success', 'Project saved.');
    } catch (err) {
      onNotify('error', (err as Error).message);
    }
  };

  const remove = async (id: number) => {
    await apiRequest(`/api/owner/projects/${id}`, { method: 'DELETE', authScope: 'owner' });
    await load();
    await onPublicSync();
    onNotify('success', 'Project deleted.');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-2xl font-semibold">Projects & Case Studies</h3>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title_en: '',
              title_hi: '',
              category: 'Web Engineering',
              summary_en: '',
              summary_hi: '',
              description_en: '',
              description_hi: '',
              challenge_en: '',
              challenge_hi: '',
              solution_en: '',
              solution_hi: '',
              tech_stack: [],
              image_url: '',
              live_url: '',
              featured: false,
              published: true,
              is_case_study: false,
            })
          }
          className="h-9 px-4 inline-flex items-center gap-1.5 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-xs font-semibold"
        >
          <Plus className="w-3.5 h-3.5" /> Add Project
        </button>
      </div>

      {editing && (
        <form
          onSubmit={save}
          className="p-6 rounded-xl border border-[#9C7838]/50 dark:border-[#D2B478]/50 bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              required
              placeholder="Title (English)"
              className={inputCls}
              value={editing.title_en || ''}
              onChange={(e) => setEditing({ ...editing, title_en: e.target.value })}
            />
            <input
              placeholder="Title (Hindi)"
              className={inputCls}
              value={editing.title_hi || ''}
              onChange={(e) => setEditing({ ...editing, title_hi: e.target.value })}
            />
            <input
              placeholder="Category (e.g. AI Systems, Web Engineering)"
              className={inputCls}
              value={editing.category || ''}
              onChange={(e) => setEditing({ ...editing, category: e.target.value })}
            />
            <input
              placeholder="Tech stack (comma separated)"
              className={inputCls}
              value={(editing.tech_stack || []).join(', ')}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  tech_stack: e.target.value.split(',').map((x) => x.trim()).filter(Boolean),
                })
              }
            />
            <textarea
              rows={2}
              placeholder="Short Summary (English)"
              className={textareaCls}
              value={editing.summary_en || ''}
              onChange={(e) => setEditing({ ...editing, summary_en: e.target.value })}
            />
            <textarea
              rows={2}
              placeholder="Short Summary (Hindi)"
              className={textareaCls}
              value={editing.summary_hi || ''}
              onChange={(e) => setEditing({ ...editing, summary_hi: e.target.value })}
            />
            <textarea
              rows={3}
              placeholder="Full Description (English)"
              className={textareaCls}
              value={editing.description_en || ''}
              onChange={(e) => setEditing({ ...editing, description_en: e.target.value })}
            />
            <textarea
              rows={3}
              placeholder="Full Description (Hindi)"
              className={textareaCls}
              value={editing.description_hi || ''}
              onChange={(e) => setEditing({ ...editing, description_hi: e.target.value })}
            />
            <textarea
              rows={2}
              placeholder="Challenge (English)"
              className={textareaCls}
              value={editing.challenge_en || ''}
              onChange={(e) => setEditing({ ...editing, challenge_en: e.target.value })}
            />
            <textarea
              rows={2}
              placeholder="Solution (English)"
              className={textareaCls}
              value={editing.solution_en || ''}
              onChange={(e) => setEditing({ ...editing, solution_en: e.target.value })}
            />
            <input
              placeholder="Live Project URL (optional https://...)"
              className={inputCls}
              value={editing.live_url || ''}
              onChange={(e) => setEditing({ ...editing, live_url: e.target.value })}
            />
          </div>

          <ImageUploadField
            label="Project Cover Image"
            value={editing.image_url || ''}
            onChange={(url) => setEditing({ ...editing, image_url: url })}
            onNotify={onNotify}
          />

          <div className="flex flex-wrap gap-6 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.published)}
                onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
              />
              <span>Published</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.featured)}
                onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
              />
              <span>Featured on Homepage</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.is_case_study)}
                onChange={(e) => setEditing({ ...editing, is_case_study: e.target.checked })}
              />
              <span>Include in Case Studies</span>
            </label>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="h-9 px-5 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-xs font-semibold"
            >
              Save Project
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="h-9 px-4 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] text-xs"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-[#E2DFD7] dark:divide-[#222229] rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13]">
        {items.map((p) => (
          <div key={p.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold">{p.title_en}</p>
              <p className="text-xs text-[#6B6D76] dark:text-[#8E909B]">
                {p.category} · {p.published ? 'Published' : 'Draft'}
                {p.featured ? ' · Featured' : ''}
                {p.is_case_study ? ' · Case Study' : ''}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditing(p)}
                className="h-8 px-3 inline-flex items-center gap-1.5 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] text-xs"
              >
                <Pencil className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => remove(p.id)}
                className="h-8 px-3 inline-flex items-center gap-1.5 rounded-md border border-[#E2C2C7] dark:border-[#492228] text-xs text-[#9C2335] dark:text-[#F0B4BC]"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- E. Services Manager ---
export const ServicesManagerModule: React.FC<CrudProps> = ({ onNotify, onPublicSync }) => {
  const [items, setItems] = useState<ServiceItem[]>([]);
  const [editing, setEditing] = useState<Partial<ServiceItem> | null>(null);

  const load = async () => {
    const res = await apiRequest<{ services: ServiceItem[] }>('/api/owner/services', { authScope: 'owner' });
    setItems(res.services);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      if (editing.id) {
        await apiRequest(`/api/owner/services/${editing.id}`, { method: 'PUT', authScope: 'owner', body: editing });
      } else {
        await apiRequest('/api/owner/services', { method: 'POST', authScope: 'owner', body: editing });
      }
      setEditing(null);
      await load();
      await onPublicSync();
      onNotify('success', 'Service saved.');
    } catch (err) {
      onNotify('error', (err as Error).message);
    }
  };

  const remove = async (id: number) => {
    await apiRequest(`/api/owner/services/${id}`, { method: 'DELETE', authScope: 'owner' });
    await load();
    await onPublicSync();
    onNotify('success', 'Service deleted.');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-2xl font-semibold">Services & Solutions</h3>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title_en: '',
              title_hi: '',
              summary_en: '',
              summary_hi: '',
              details_en: '',
              details_hi: '',
              deliverables_en: [],
              deliverables_hi: [],
              image_url: '',
              published: true,
            })
          }
          className="h-9 px-4 inline-flex items-center gap-1.5 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-xs font-semibold"
        >
          <Plus className="w-3.5 h-3.5" /> Add Service
        </button>
      </div>

      {editing && (
        <form
          onSubmit={save}
          className="p-6 rounded-xl border border-[#9C7838]/50 dark:border-[#D2B478]/50 bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              required
              placeholder="Service Title (English)"
              className={inputCls}
              value={editing.title_en || ''}
              onChange={(e) => setEditing({ ...editing, title_en: e.target.value })}
            />
            <input
              placeholder="Service Title (Hindi)"
              className={inputCls}
              value={editing.title_hi || ''}
              onChange={(e) => setEditing({ ...editing, title_hi: e.target.value })}
            />
            <textarea
              rows={2}
              placeholder="Summary (English)"
              className={textareaCls}
              value={editing.summary_en || ''}
              onChange={(e) => setEditing({ ...editing, summary_en: e.target.value })}
            />
            <textarea
              rows={2}
              placeholder="Summary (Hindi)"
              className={textareaCls}
              value={editing.summary_hi || ''}
              onChange={(e) => setEditing({ ...editing, summary_hi: e.target.value })}
            />
            <textarea
              rows={3}
              placeholder="Details (English)"
              className={textareaCls}
              value={editing.details_en || ''}
              onChange={(e) => setEditing({ ...editing, details_en: e.target.value })}
            />
            <textarea
              rows={3}
              placeholder="Details (Hindi)"
              className={textareaCls}
              value={editing.details_hi || ''}
              onChange={(e) => setEditing({ ...editing, details_hi: e.target.value })}
            />
            <input
              placeholder="Deliverables EN (comma separated)"
              className={inputCls}
              value={(editing.deliverables_en || []).join(', ')}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  deliverables_en: e.target.value.split(',').map((x) => x.trim()).filter(Boolean),
                })
              }
            />
            <input
              placeholder="Deliverables HI (comma separated)"
              className={inputCls}
              value={(editing.deliverables_hi || []).join(', ')}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  deliverables_hi: e.target.value.split(',').map((x) => x.trim()).filter(Boolean),
                })
              }
            />
          </div>
          <ImageUploadField
            label="Service Visual"
            value={editing.image_url || ''}
            onChange={(url) => setEditing({ ...editing, image_url: url })}
            onNotify={onNotify}
          />
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(editing.published)}
              onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
            />
            <span>Published</span>
          </label>
          <div className="flex gap-3">
            <button
              type="submit"
              className="h-9 px-5 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-xs font-semibold"
            >
              Save Service
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="h-9 px-4 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] text-xs"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-[#E2DFD7] dark:divide-[#222229] rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13]">
        {items.map((s) => (
          <div key={s.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold">{s.title_en}</p>
              <p className="text-xs text-[#6B6D76] dark:text-[#8E909B]">{s.published ? 'Published' : 'Draft'}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditing(s)}
                className="h-8 px-3 inline-flex items-center gap-1.5 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] text-xs"
              >
                <Pencil className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => remove(s.id)}
                className="h-8 px-3 inline-flex items-center gap-1.5 rounded-md border border-[#E2C2C7] dark:border-[#492228] text-xs text-[#9C2335] dark:text-[#F0B4BC]"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- F. Creative Manager ---
export const CreativeManagerModule: React.FC<CrudProps> = ({ onNotify, onPublicSync }) => {
  const [items, setItems] = useState<CreativeWorkItem[]>([]);
  const [editing, setEditing] = useState<Partial<CreativeWorkItem> | null>(null);

  const load = async () => {
    const res = await apiRequest<{ works: CreativeWorkItem[] }>('/api/owner/creative', { authScope: 'owner' });
    setItems(res.works);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      if (editing.id) {
        await apiRequest(`/api/owner/creative/${editing.id}`, { method: 'PUT', authScope: 'owner', body: editing });
      } else {
        await apiRequest('/api/owner/creative', { method: 'POST', authScope: 'owner', body: editing });
      }
      setEditing(null);
      await load();
      await onPublicSync();
      onNotify('success', 'Creative item saved.');
    } catch (err) {
      onNotify('error', (err as Error).message);
    }
  };

  const remove = async (id: number) => {
    await apiRequest(`/api/owner/creative/${id}`, { method: 'DELETE', authScope: 'owner' });
    await load();
    await onPublicSync();
    onNotify('success', 'Creative item deleted.');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-2xl font-semibold">Creative Work & Gallery</h3>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title_en: '',
              title_hi: '',
              category: 'Banner',
              description_en: '',
              description_hi: '',
              image_url: '',
              published: true,
            })
          }
          className="h-9 px-4 inline-flex items-center gap-1.5 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-xs font-semibold"
        >
          <Plus className="w-3.5 h-3.5" /> Add Creative Asset
        </button>
      </div>

      {editing && (
        <form
          onSubmit={save}
          className="p-6 rounded-xl border border-[#9C7838]/50 dark:border-[#D2B478]/50 bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              required
              placeholder="Title (English)"
              className={inputCls}
              value={editing.title_en || ''}
              onChange={(e) => setEditing({ ...editing, title_en: e.target.value })}
            />
            <input
              placeholder="Title (Hindi)"
              className={inputCls}
              value={editing.title_hi || ''}
              onChange={(e) => setEditing({ ...editing, title_hi: e.target.value })}
            />
            <select
              className={inputCls}
              value={editing.category || 'Gallery'}
              onChange={(e) => setEditing({ ...editing, category: e.target.value })}
            >
              <option value="Thumbnail">Thumbnail</option>
              <option value="Poster">Poster</option>
              <option value="Banner">Banner</option>
              <option value="Graphic">Graphic</option>
              <option value="Gallery">Gallery</option>
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <textarea
              rows={2}
              placeholder="Description (English)"
              className={textareaCls}
              value={editing.description_en || ''}
              onChange={(e) => setEditing({ ...editing, description_en: e.target.value })}
            />
            <textarea
              rows={2}
              placeholder="Description (Hindi)"
              className={textareaCls}
              value={editing.description_hi || ''}
              onChange={(e) => setEditing({ ...editing, description_hi: e.target.value })}
            />
          </div>
          <ImageUploadField
            label="Creative Asset Image"
            value={editing.image_url || ''}
            onChange={(url) => setEditing({ ...editing, image_url: url })}
            onNotify={onNotify}
          />
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(editing.published)}
              onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
            />
            <span>Published</span>
          </label>
          <div className="flex gap-3">
            <button
              type="submit"
              className="h-9 px-5 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-xs font-semibold"
            >
              Save Asset
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="h-9 px-4 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] text-xs"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {items.map((w) => (
          <div
            key={w.id}
            className="p-4 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3 min-w-0">
              {w.image_url && (
                <img
                  src={w.image_url}
                  alt={w.title_en}
                  className="w-14 h-12 rounded object-cover shrink-0"
                  referrerPolicy="no-referrer"
                />
              )}
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{w.title_en}</p>
                <p className="text-xs text-[#6B6D76] dark:text-[#8E909B]">
                  {w.category} · {w.published ? 'Published' : 'Draft'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditing(w)}
                className="h-8 px-2.5 rounded border border-[#D8D4CA] dark:border-[#2B2B35] text-xs"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => remove(w.id)}
                className="h-8 px-2.5 rounded border border-[#E2C2C7] dark:border-[#492228] text-xs text-[#9C2335] dark:text-[#F0B4BC]"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- G. Blog Manager ---
export const BlogManagerModule: React.FC<CrudProps> = ({ onNotify, onPublicSync }) => {
  const [items, setItems] = useState<BlogPostItem[]>([]);
  const [editing, setEditing] = useState<Partial<BlogPostItem> | null>(null);

  const load = async () => {
    const res = await apiRequest<{ posts: BlogPostItem[] }>('/api/owner/blog', { authScope: 'owner' });
    setItems(res.posts);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      if (editing.id) {
        await apiRequest(`/api/owner/blog/${editing.id}`, { method: 'PUT', authScope: 'owner', body: editing });
      } else {
        await apiRequest('/api/owner/blog', { method: 'POST', authScope: 'owner', body: editing });
      }
      setEditing(null);
      await load();
      await onPublicSync();
      onNotify('success', 'Article saved.');
    } catch (err) {
      onNotify('error', (err as Error).message);
    }
  };

  const remove = async (id: number) => {
    await apiRequest(`/api/owner/blog/${id}`, { method: 'DELETE', authScope: 'owner' });
    await load();
    await onPublicSync();
    onNotify('success', 'Article deleted.');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-2xl font-semibold">Insights & Blog Articles</h3>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title_en: '',
              title_hi: '',
              category: 'Engineering',
              excerpt_en: '',
              excerpt_hi: '',
              content_en: '',
              content_hi: '',
              image_url: '',
              seo_title: '',
              seo_description: '',
              published: true,
            })
          }
          className="h-9 px-4 inline-flex items-center gap-1.5 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-xs font-semibold"
        >
          <Plus className="w-3.5 h-3.5" /> New Article
        </button>
      </div>

      {editing && (
        <form
          onSubmit={save}
          className="p-6 rounded-xl border border-[#9C7838]/50 dark:border-[#D2B478]/50 bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              required
              placeholder="Article Title (English)"
              className={inputCls}
              value={editing.title_en || ''}
              onChange={(e) => setEditing({ ...editing, title_en: e.target.value })}
            />
            <input
              placeholder="Article Title (Hindi)"
              className={inputCls}
              value={editing.title_hi || ''}
              onChange={(e) => setEditing({ ...editing, title_hi: e.target.value })}
            />
            <input
              placeholder="Category"
              className={inputCls}
              value={editing.category || ''}
              onChange={(e) => setEditing({ ...editing, category: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <textarea
              rows={2}
              placeholder="Excerpt (English)"
              className={textareaCls}
              value={editing.excerpt_en || ''}
              onChange={(e) => setEditing({ ...editing, excerpt_en: e.target.value })}
            />
            <textarea
              rows={2}
              placeholder="Excerpt (Hindi)"
              className={textareaCls}
              value={editing.excerpt_hi || ''}
              onChange={(e) => setEditing({ ...editing, excerpt_hi: e.target.value })}
            />
            <textarea
              rows={5}
              placeholder="Article Body (English)"
              className={textareaCls}
              value={editing.content_en || ''}
              onChange={(e) => setEditing({ ...editing, content_en: e.target.value })}
            />
            <textarea
              rows={5}
              placeholder="Article Body (Hindi)"
              className={textareaCls}
              value={editing.content_hi || ''}
              onChange={(e) => setEditing({ ...editing, content_hi: e.target.value })}
            />
            <input
              placeholder="SEO Meta Title"
              className={inputCls}
              value={editing.seo_title || ''}
              onChange={(e) => setEditing({ ...editing, seo_title: e.target.value })}
            />
            <input
              placeholder="SEO Meta Description"
              className={inputCls}
              value={editing.seo_description || ''}
              onChange={(e) => setEditing({ ...editing, seo_description: e.target.value })}
            />
          </div>
          <ImageUploadField
            label="Article Feature Image"
            value={editing.image_url || ''}
            onChange={(url) => setEditing({ ...editing, image_url: url })}
            onNotify={onNotify}
          />
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(editing.published)}
              onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
            />
            <span>Published</span>
          </label>
          <div className="flex gap-3">
            <button
              type="submit"
              className="h-9 px-5 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-xs font-semibold"
            >
              Save Article
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="h-9 px-4 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] text-xs"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-[#E2DFD7] dark:divide-[#222229] rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13]">
        {items.map((post) => (
          <div key={post.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold">{post.title_en}</p>
              <p className="text-xs text-[#6B6D76] dark:text-[#8E909B]">
                {post.category} · {post.published ? 'Published' : 'Draft'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditing(post)}
                className="h-8 px-3 inline-flex items-center gap-1.5 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] text-xs"
              >
                <Pencil className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => remove(post.id)}
                className="h-8 px-3 inline-flex items-center gap-1.5 rounded-md border border-[#E2C2C7] dark:border-[#492228] text-xs text-[#9C2335] dark:text-[#F0B4BC]"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
