import React, { useState } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import type { SiteConfig } from '../../types';

export interface OverviewData {
  metrics: {
    totalProjects: number;
    publishedProjects: number;
    totalInquiries: number;
    newInquiries: number;
    totalVisitors: number;
    verifiedVisitors: number;
    totalServices: number;
    totalCreative: number;
    totalBlogPosts: number;
    totalViews: number;
  };
  recentInquiries: Array<{
    id: number;
    reference_id: string;
    full_name: string;
    project_name: string;
    website_type: string;
    status: string;
    created_at: string;
  }>;
  topPages: Array<{ path: string; views: number }>;
  recentActivity: Array<{
    id: number;
    event_type: string;
    actor: string;
    ip_address: string;
    details: string;
    created_at: string;
  }>;
}

export const ImageUploadField: React.FC<{
  label: string;
  value: string;
  onChange: (url: string) => void;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}> = ({ label, value, onChange, onNotify }) => {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await apiRequest<{ ok: boolean; url: string }>('/api/owner/upload', {
        method: 'POST',
        authScope: 'owner',
        body: fd,
        isFormData: true,
      });
      onChange(res.url);
      onNotify('success', 'Image uploaded securely to disk storage.');
    } catch (err) {
      onNotify('error', (err as Error).message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-[#3F4149] dark:text-[#C5C7D0]">{label}</label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/uploads/... or /src/assets/images/..."
          className="flex-1 h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#0A0A0E] text-xs font-mono"
        />
        <label className="h-10 px-4 inline-flex items-center justify-center gap-2 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#FFFFFF] dark:bg-[#14141B] text-xs font-medium cursor-pointer hover:border-[#9C7838] dark:hover:border-[#D2B478] whitespace-nowrap">
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={handleFile} />
        </label>
      </div>
      {value && (
        <div className="h-24 w-40 rounded-md overflow-hidden border border-[#E2DFD7] dark:border-[#23232B] bg-[#ECEAE4] dark:bg-[#111116]">
          <img src={value} alt={label} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
        </div>
      )}
    </div>
  );
};

export const OverviewModule: React.FC<{
  data: OverviewData | null;
  onJump: (mod: string) => void;
}> = ({ data, onJump }) => {
  if (!data) {
    return <div className="h-48 rounded-xl bg-[#EAE7E0] dark:bg-[#121218] animate-pulse" />;
  }

  const statCards = [
    { label: 'Total Projects', value: data.metrics.totalProjects, sub: `${data.metrics.publishedProjects} published` },
    { label: 'Client Inquiries', value: data.metrics.totalInquiries, sub: `${data.metrics.newInquiries} new` },
    { label: 'Registered Visitors', value: data.metrics.totalVisitors, sub: `${data.metrics.verifiedVisitors} verified` },
    { label: 'Page Views', value: data.metrics.totalViews, sub: `${data.metrics.totalBlogPosts} articles · ${data.metrics.totalServices} services` },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s) => (
          <div
            key={s.label}
            className="p-5 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-1.5"
          >
            <p className="text-xs text-[#6B6D76] dark:text-[#8E909B]">{s.label}</p>
            <p className="font-mono-num text-3xl font-semibold text-[#111114] dark:text-[#F4F3EF]">{s.value}</p>
            <p className="text-xs text-[#8A682D] dark:text-[#D2B478]">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-semibold">Recent Project Inquiries</h3>
            <button
              type="button"
              onClick={() => onJump('inquiries')}
              className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478] hover:underline"
            >
              Manage All
            </button>
          </div>
          {data.recentInquiries.length === 0 ? (
            <p className="text-xs text-[#6B6D76] dark:text-[#8E909B] py-6">No inquiries submitted yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#EAE7E0] dark:border-[#1E1E26] text-[#6B6D76] dark:text-[#8E909B]">
                    <th className="py-2 pr-3 font-medium">Reference</th>
                    <th className="py-2 pr-3 font-medium">Client</th>
                    <th className="py-2 pr-3 font-medium">Project</th>
                    <th className="py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EDE6] dark:divide-[#1A1A22]">
                  {data.recentInquiries.map((inq) => (
                    <tr key={inq.id}>
                      <td className="py-2.5 pr-3 font-mono-num text-[#8A682D] dark:text-[#D2B478]">{inq.reference_id}</td>
                      <td className="py-2.5 pr-3 font-medium">{inq.full_name}</td>
                      <td className="py-2.5 pr-3 text-[#555760] dark:text-[#A1A3AD]">{inq.project_name}</td>
                      <td className="py-2.5">{inq.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 p-6 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-4">
          <h3 className="font-display text-xl font-semibold">Website Activity</h3>
          {data.topPages.length === 0 ? (
            <p className="text-xs text-[#6B6D76] dark:text-[#8E909B]">Page view activity will appear as visitors browse.</p>
          ) : (
            <ul className="divide-y divide-[#F0EDE6] dark:divide-[#1A1A22] text-xs">
              {data.topPages.map((p) => (
                <li key={p.path} className="py-2 flex items-center justify-between">
                  <span className="font-mono text-[#3F4149] dark:text-[#C5C7D0]">{p.path}</span>
                  <span className="font-mono-num font-semibold">{p.views}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="p-6 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-semibold">Recent Security & Audit Events</h3>
          <button
            type="button"
            onClick={() => onJump('security')}
            className="text-xs font-medium text-[#8A682D] dark:text-[#D2B478] hover:underline"
          >
            Security Manager
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#EAE7E0] dark:border-[#1E1E26] text-[#6B6D76] dark:text-[#8E909B]">
                <th className="py-2 pr-3 font-medium">Event</th>
                <th className="py-2 pr-3 font-medium">Actor</th>
                <th className="py-2 pr-3 font-medium">Details</th>
                <th className="py-2 font-medium">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EDE6] dark:divide-[#1A1A22]">
              {data.recentActivity.map((ev) => (
                <tr key={ev.id}>
                  <td className="py-2 pr-3 font-mono">{ev.event_type}</td>
                  <td className="py-2 pr-3 text-[#555760] dark:text-[#A1A3AD]">{ev.actor}</td>
                  <td className="py-2 pr-3 text-[#555760] dark:text-[#A1A3AD]">{ev.details}</td>
                  <td className="py-2 font-mono-num text-[#6B6D76] dark:text-[#8E909B]">
                    {new Date(ev.created_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const ConfigEditorsModule: React.FC<{
  section: 'homepage' | 'about' | 'contact' | 'appearance' | 'seo' | 'settings';
  config: SiteConfig;
  onSave: (next: SiteConfig) => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}> = ({ section, config, onSave, onNotify }) => {
  const [draft, setDraft] = useState<SiteConfig>(config);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(draft);
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#0A0A0E] text-sm';
  const textareaCls =
    'w-full p-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#0A0A0E] text-sm';

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {section === 'homepage' && (
        <div className="p-6 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-5">
          <h3 className="font-display text-2xl font-semibold">Homepage Hero & Sections</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Hero Heading (English)</label>
              <input
                className={inputCls}
                value={draft.homepage.heroHeadingEn}
                onChange={(e) => setDraft({ ...draft, homepage: { ...draft.homepage, heroHeadingEn: e.target.value } })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Hero Heading (Hindi)</label>
              <input
                className={inputCls}
                value={draft.homepage.heroHeadingHi}
                onChange={(e) => setDraft({ ...draft, homepage: { ...draft.homepage, heroHeadingHi: e.target.value } })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Hero Description (English)</label>
              <textarea
                rows={3}
                className={textareaCls}
                value={draft.homepage.heroDescriptionEn}
                onChange={(e) => setDraft({ ...draft, homepage: { ...draft.homepage, heroDescriptionEn: e.target.value } })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Hero Description (Hindi)</label>
              <textarea
                rows={3}
                className={textareaCls}
                value={draft.homepage.heroDescriptionHi}
                onChange={(e) => setDraft({ ...draft, homepage: { ...draft.homepage, heroDescriptionHi: e.target.value } })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Primary CTA Button (English / Hindi)</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  className={inputCls}
                  value={draft.homepage.primaryCtaEn}
                  onChange={(e) => setDraft({ ...draft, homepage: { ...draft.homepage, primaryCtaEn: e.target.value } })}
                />
                <input
                  className={inputCls}
                  value={draft.homepage.primaryCtaHi}
                  onChange={(e) => setDraft({ ...draft, homepage: { ...draft.homepage, primaryCtaHi: e.target.value } })}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Secondary CTA Button (English / Hindi)</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  className={inputCls}
                  value={draft.homepage.secondaryCtaEn}
                  onChange={(e) => setDraft({ ...draft, homepage: { ...draft.homepage, secondaryCtaEn: e.target.value } })}
                />
                <input
                  className={inputCls}
                  value={draft.homepage.secondaryCtaHi}
                  onChange={(e) => setDraft({ ...draft, homepage: { ...draft.homepage, secondaryCtaHi: e.target.value } })}
                />
              </div>
            </div>
          </div>

          <ImageUploadField
            label="Hero Feature Visual"
            value={draft.homepage.heroBackgroundImage}
            onChange={(url) => setDraft({ ...draft, homepage: { ...draft.homepage, heroBackgroundImage: url } })}
            onNotify={onNotify}
          />

          <div className="pt-4 border-t border-[#EAE7E0] dark:border-[#1E1E26] space-y-3">
            <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={draft.homepage.bannerEnabled}
                onChange={(e) => setDraft({ ...draft, homepage: { ...draft.homepage, bannerEnabled: e.target.checked } })}
              />
              <span>Show Top Announcement Banner</span>
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                className={inputCls}
                placeholder="Banner text (English)"
                value={draft.homepage.bannerTextEn}
                onChange={(e) => setDraft({ ...draft, homepage: { ...draft.homepage, bannerTextEn: e.target.value } })}
              />
              <input
                className={inputCls}
                placeholder="Banner text (Hindi)"
                value={draft.homepage.bannerTextHi}
                onChange={(e) => setDraft({ ...draft, homepage: { ...draft.homepage, bannerTextHi: e.target.value } })}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#EAE7E0] dark:border-[#1E1E26] space-y-2">
            <p className="text-xs font-semibold">Visible Homepage Sections</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(Object.keys(draft.homepage.visibleSections) as Array<keyof SiteConfig['homepage']['visibleSections']>).map(
                (key) => (
                  <label key={key} className="flex items-center gap-2 text-xs capitalize cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.homepage.visibleSections[key]}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          homepage: {
                            ...draft.homepage,
                            visibleSections: { ...draft.homepage.visibleSections, [key]: e.target.checked },
                          },
                        })
                      }
                    />
                    <span>{key}</span>
                  </label>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {section === 'about' && (
        <div className="space-y-6">
          <div className="p-6 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-5">
            <h3 className="font-display text-2xl font-semibold">Profile, Biography & Portrait</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Full Name</label>
                <input
                  className={inputCls}
                  value={draft.about.fullName}
                  onChange={(e) => setDraft({ ...draft, about: { ...draft.about, fullName: e.target.value } })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Location (EN / HI)</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    className={inputCls}
                    value={draft.about.locationEn}
                    onChange={(e) => setDraft({ ...draft, about: { ...draft.about, locationEn: e.target.value } })}
                  />
                  <input
                    className={inputCls}
                    value={draft.about.locationHi}
                    onChange={(e) => setDraft({ ...draft, about: { ...draft.about, locationHi: e.target.value } })}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Biography (English)</label>
                <textarea
                  rows={4}
                  className={textareaCls}
                  value={draft.about.bioEn}
                  onChange={(e) => setDraft({ ...draft, about: { ...draft.about, bioEn: e.target.value } })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Biography (Hindi)</label>
                <textarea
                  rows={4}
                  className={textareaCls}
                  value={draft.about.bioHi}
                  onChange={(e) => setDraft({ ...draft, about: { ...draft.about, bioHi: e.target.value } })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Vision Statement (English)</label>
                <textarea
                  rows={3}
                  className={textareaCls}
                  value={draft.about.visionEn}
                  onChange={(e) => setDraft({ ...draft, about: { ...draft.about, visionEn: e.target.value } })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Vision Statement (Hindi)</label>
                <textarea
                  rows={3}
                  className={textareaCls}
                  value={draft.about.visionHi}
                  onChange={(e) => setDraft({ ...draft, about: { ...draft.about, visionHi: e.target.value } })}
                />
              </div>
            </div>
            <ImageUploadField
              label="Authentic Owner Portrait (optional — preserves original photo faithfully)"
              value={draft.about.profileImageUrl}
              onChange={(url) => setDraft({ ...draft, about: { ...draft.about, profileImageUrl: url } })}
              onNotify={onNotify}
            />
          </div>

          {/* Journey Milestones Editor */}
          <div className="p-6 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold">Journey Milestones</h3>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    about: {
                      ...draft.about,
                      journey: [
                        ...draft.about.journey,
                        {
                          id: `j_${Date.now()}`,
                          periodEn: 'New Phase',
                          periodHi: 'नया चरण',
                          titleEn: 'Milestone Title',
                          titleHi: 'शीर्षक',
                          descriptionEn: '',
                          descriptionHi: '',
                        },
                      ],
                    },
                  })
                }
                className="h-8 px-3 inline-flex items-center gap-1.5 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5" /> Add Milestone
              </button>
            </div>
            <div className="space-y-4">
              {draft.about.journey.map((m, idx) => (
                <div key={m.id || idx} className="p-4 rounded-lg border border-[#E2DFD7] dark:border-[#23232B] space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-mono-num text-xs text-[#8A682D] dark:text-[#D2B478]">Milestone #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          about: { ...draft.about, journey: draft.about.journey.filter((_, i) => i !== idx) },
                        })
                      }
                      className="text-xs text-[#A32638] hover:underline inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      className={inputCls}
                      placeholder="Period (EN)"
                      value={m.periodEn}
                      onChange={(e) => {
                        const list = [...draft.about.journey];
                        list[idx] = { ...m, periodEn: e.target.value };
                        setDraft({ ...draft, about: { ...draft.about, journey: list } });
                      }}
                    />
                    <input
                      className={inputCls}
                      placeholder="Period (HI)"
                      value={m.periodHi}
                      onChange={(e) => {
                        const list = [...draft.about.journey];
                        list[idx] = { ...m, periodHi: e.target.value };
                        setDraft({ ...draft, about: { ...draft.about, journey: list } });
                      }}
                    />
                    <input
                      className={inputCls}
                      placeholder="Title (EN)"
                      value={m.titleEn}
                      onChange={(e) => {
                        const list = [...draft.about.journey];
                        list[idx] = { ...m, titleEn: e.target.value };
                        setDraft({ ...draft, about: { ...draft.about, journey: list } });
                      }}
                    />
                    <input
                      className={inputCls}
                      placeholder="Title (HI)"
                      value={m.titleHi}
                      onChange={(e) => {
                        const list = [...draft.about.journey];
                        list[idx] = { ...m, titleHi: e.target.value };
                        setDraft({ ...draft, about: { ...draft.about, journey: list } });
                      }}
                    />
                    <textarea
                      rows={2}
                      className={textareaCls}
                      placeholder="Description (EN)"
                      value={m.descriptionEn}
                      onChange={(e) => {
                        const list = [...draft.about.journey];
                        list[idx] = { ...m, descriptionEn: e.target.value };
                        setDraft({ ...draft, about: { ...draft.about, journey: list } });
                      }}
                    />
                    <textarea
                      rows={2}
                      className={textareaCls}
                      placeholder="Description (HI)"
                      value={m.descriptionHi}
                      onChange={(e) => {
                        const list = [...draft.about.journey];
                        list[idx] = { ...m, descriptionHi: e.target.value };
                        setDraft({ ...draft, about: { ...draft.about, journey: list } });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Skills Manager */}
          <div className="p-6 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold">Technology & Skills</h3>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    about: {
                      ...draft.about,
                      skills: [
                        ...draft.about.skills,
                        { id: `s_${Date.now()}`, categoryEn: 'New Category', categoryHi: 'नई श्रेणी', itemsEn: [], itemsHi: [] },
                      ],
                    },
                  })
                }
                className="h-8 px-3 inline-flex items-center gap-1.5 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5" /> Add Skill Group
              </button>
            </div>
            <div className="space-y-4">
              {draft.about.skills.map((grp, idx) => (
                <div key={grp.id || idx} className="p-4 rounded-lg border border-[#E2DFD7] dark:border-[#23232B] space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      className={inputCls}
                      placeholder="Category (EN)"
                      value={grp.categoryEn}
                      onChange={(e) => {
                        const list = [...draft.about.skills];
                        list[idx] = { ...grp, categoryEn: e.target.value };
                        setDraft({ ...draft, about: { ...draft.about, skills: list } });
                      }}
                    />
                    <input
                      className={inputCls}
                      placeholder="Category (HI)"
                      value={grp.categoryHi}
                      onChange={(e) => {
                        const list = [...draft.about.skills];
                        list[idx] = { ...grp, categoryHi: e.target.value };
                        setDraft({ ...draft, about: { ...draft.about, skills: list } });
                      }}
                    />
                    <input
                      className={inputCls}
                      placeholder="Skills EN (comma separated)"
                      value={grp.itemsEn.join(', ')}
                      onChange={(e) => {
                        const list = [...draft.about.skills];
                        list[idx] = {
                          ...grp,
                          itemsEn: e.target.value.split(',').map((x) => x.trim()).filter(Boolean),
                        };
                        setDraft({ ...draft, about: { ...draft.about, skills: list } });
                      }}
                    />
                    <input
                      className={inputCls}
                      placeholder="Skills HI (comma separated)"
                      value={grp.itemsHi.join(', ')}
                      onChange={(e) => {
                        const list = [...draft.about.skills];
                        list[idx] = {
                          ...grp,
                          itemsHi: e.target.value.split(',').map((x) => x.trim()).filter(Boolean),
                        };
                        setDraft({ ...draft, about: { ...draft.about, skills: list } });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {section === 'contact' && (
        <div className="p-6 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-5">
          <h3 className="font-display text-2xl font-semibold">Contact Settings & Public Visibility Controls</h3>
          <p className="text-xs text-[#555760] dark:text-[#A1A3AD]">
            Public display toggles remain disabled by default so private phone numbers and emails are never exposed until you explicitly enable them.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2 p-4 rounded-lg border border-[#E2DFD7] dark:border-[#23232B]">
              <label className="text-xs font-medium">WhatsApp Number</label>
              <input
                className={inputCls}
                value={draft.contact.whatsappNumber}
                onChange={(e) => setDraft({ ...draft, contact: { ...draft.contact, whatsappNumber: e.target.value } })}
              />
              <label className="flex items-center gap-2 text-xs pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.contact.publicWhatsappEnabled}
                  onChange={(e) =>
                    setDraft({ ...draft, contact: { ...draft.contact, publicWhatsappEnabled: e.target.checked } })
                  }
                />
                <span>Show WhatsApp Publicly</span>
              </label>
            </div>

            <div className="space-y-2 p-4 rounded-lg border border-[#E2DFD7] dark:border-[#23232B]">
              <label className="text-xs font-medium">Mobile Call Number</label>
              <input
                className={inputCls}
                value={draft.contact.mobileNumber}
                onChange={(e) => setDraft({ ...draft, contact: { ...draft.contact, mobileNumber: e.target.value } })}
              />
              <label className="flex items-center gap-2 text-xs pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.contact.publicCallEnabled}
                  onChange={(e) =>
                    setDraft({ ...draft, contact: { ...draft.contact, publicCallEnabled: e.target.checked } })
                  }
                />
                <span>Show Call Action Publicly</span>
              </label>
            </div>

            <div className="space-y-2 p-4 rounded-lg border border-[#E2DFD7] dark:border-[#23232B]">
              <label className="text-xs font-medium">Configured Email Address</label>
              <input
                type="email"
                className={inputCls}
                placeholder="owner@yourdomain.com"
                value={draft.contact.email}
                onChange={(e) => setDraft({ ...draft, contact: { ...draft.contact, email: e.target.value } })}
              />
              <label className="flex items-center gap-2 text-xs pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.contact.publicEmailEnabled}
                  onChange={(e) =>
                    setDraft({ ...draft, contact: { ...draft.contact, publicEmailEnabled: e.target.checked } })
                  }
                />
                <span>Show Email Action Publicly</span>
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-[#EAE7E0] dark:border-[#1E1E26] space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold">Social Media Links</p>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    contact: { ...draft.contact, socialLinks: [...draft.contact.socialLinks, { label: '', url: '' }] },
                  })
                }
                className="h-8 px-3 inline-flex items-center gap-1.5 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] text-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Add Social Link
              </button>
            </div>
            {draft.contact.socialLinks.map((link, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <input
                  className={`${inputCls} sm:col-span-4`}
                  placeholder="Platform (e.g. LinkedIn, GitHub)"
                  value={link.label}
                  onChange={(e) => {
                    const next = [...draft.contact.socialLinks];
                    next[idx] = { ...link, label: e.target.value };
                    setDraft({ ...draft, contact: { ...draft.contact, socialLinks: next } });
                  }}
                />
                <input
                  className={`${inputCls} sm:col-span-7`}
                  placeholder="https://..."
                  value={link.url}
                  onChange={(e) => {
                    const next = [...draft.contact.socialLinks];
                    next[idx] = { ...link, url: e.target.value };
                    setDraft({ ...draft, contact: { ...draft.contact, socialLinks: next } });
                  }}
                />
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      contact: {
                        ...draft.contact,
                        socialLinks: draft.contact.socialLinks.filter((_, i) => i !== idx),
                      },
                    })
                  }
                  className="sm:col-span-1 h-10 inline-flex items-center justify-center text-[#A32638]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'appearance' && (
        <div className="p-6 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-5">
          <h3 className="font-display text-2xl font-semibold">Website Appearance & Brand Identity</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Default Theme</label>
              <select
                className={inputCls}
                value={draft.appearance.defaultTheme}
                onChange={(e) =>
                  setDraft({ ...draft, appearance: { ...draft.appearance, defaultTheme: e.target.value as 'dark' | 'light' } })
                }
              >
                <option value="dark">Premium Dark Theme</option>
                <option value="light">Premium Light Theme</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Logo Wordmark Text</label>
              <input
                className={inputCls}
                value={draft.appearance.logoText}
                onChange={(e) => setDraft({ ...draft, appearance: { ...draft.appearance, logoText: e.target.value } })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Accent Color (Champagne Gold Default)</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={draft.appearance.accentColor}
                  onChange={(e) => setDraft({ ...draft, appearance: { ...draft.appearance, accentColor: e.target.value } })}
                  className="h-10 w-14 rounded cursor-pointer border border-[#D8D4CA] dark:border-[#2B2B35]"
                />
                <input
                  className={inputCls}
                  value={draft.appearance.accentColor}
                  onChange={(e) => setDraft({ ...draft, appearance: { ...draft.appearance, accentColor: e.target.value } })}
                />
              </div>
            </div>
          </div>
          <ImageUploadField
            label="Custom Logo Mark Image (optional)"
            value={draft.appearance.logoImageUrl}
            onChange={(url) => setDraft({ ...draft, appearance: { ...draft.appearance, logoImageUrl: url } })}
            onNotify={onNotify}
          />
        </div>
      )}

      {section === 'seo' && (
        <div className="p-6 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-2xl font-semibold">SEO & Search Engine Controls</h3>
            <div className="flex items-center gap-4 text-xs">
              <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="text-[#8A682D] dark:text-[#D2B478] hover:underline">
                View /sitemap.xml
              </a>
              <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="text-[#8A682D] dark:text-[#D2B478] hover:underline">
                View /robots.txt
              </a>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Global Site Title</label>
              <input
                className={inputCls}
                value={draft.seo.siteTitle}
                onChange={(e) => setDraft({ ...draft, seo: { ...draft.seo, siteTitle: e.target.value } })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Canonical Base URL</label>
              <input
                className={inputCls}
                placeholder="https://aryandangi.com"
                value={draft.seo.canonicalBaseUrl}
                onChange={(e) => setDraft({ ...draft, seo: { ...draft.seo, canonicalBaseUrl: e.target.value } })}
              />
            </div>
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs font-medium">Default Meta Description</label>
              <textarea
                rows={3}
                className={textareaCls}
                value={draft.seo.metaDescription}
                onChange={(e) => setDraft({ ...draft, seo: { ...draft.seo, metaDescription: e.target.value } })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Google Search Console Verification Code</label>
              <input
                className={inputCls}
                placeholder="Paste content token"
                value={draft.seo.googleSiteVerification}
                onChange={(e) => setDraft({ ...draft, seo: { ...draft.seo, googleSiteVerification: e.target.value } })}
              />
            </div>
          </div>
          <ImageUploadField
            label="Social Sharing (OpenGraph) Image"
            value={draft.seo.ogImage}
            onChange={(url) => setDraft({ ...draft, seo: { ...draft.seo, ogImage: url } })}
            onNotify={onNotify}
          />
          <div className="flex flex-wrap gap-6 pt-2">
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={draft.seo.sitemapEnabled}
                onChange={(e) => setDraft({ ...draft, seo: { ...draft.seo, sitemapEnabled: e.target.checked } })}
              />
              <span>Enable Dynamic /sitemap.xml</span>
            </label>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={draft.seo.robotsAllowIndexing}
                onChange={(e) => setDraft({ ...draft, seo: { ...draft.seo, robotsAllowIndexing: e.target.checked } })}
              />
              <span>Allow Public Search Indexing (Owner routes always remain Disallowed)</span>
            </label>
          </div>
        </div>
      )}

      {section === 'settings' && (
        <div className="space-y-6">
          <div className="p-6 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-4">
            <h3 className="font-display text-2xl font-semibold">Brand, Studio & Footer Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Primary Brand Name</label>
                <input
                  className={inputCls}
                  value={draft.general.brandName}
                  onChange={(e) => setDraft({ ...draft, general: { ...draft.general, brandName: e.target.value } })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Associated Studio Name</label>
                <input
                  className={inputCls}
                  value={draft.general.studioName}
                  onChange={(e) => setDraft({ ...draft, general: { ...draft.general, studioName: e.target.value } })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Primary Tagline (English)</label>
                <input
                  className={inputCls}
                  value={draft.general.primaryTaglineEn}
                  onChange={(e) => setDraft({ ...draft, general: { ...draft.general, primaryTaglineEn: e.target.value } })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Primary Tagline (Hindi)</label>
                <input
                  className={inputCls}
                  value={draft.general.primaryTaglineHi}
                  onChange={(e) => setDraft({ ...draft, general: { ...draft.general, primaryTaglineHi: e.target.value } })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Footer Note (English)</label>
                <input
                  className={inputCls}
                  value={draft.general.footerNoteEn}
                  onChange={(e) => setDraft({ ...draft, general: { ...draft.general, footerNoteEn: e.target.value } })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Footer Note (Hindi)</label>
                <input
                  className={inputCls}
                  value={draft.general.footerNoteHi}
                  onChange={(e) => setDraft({ ...draft, general: { ...draft.general, footerNoteHi: e.target.value } })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Default Language</label>
                <select
                  className={inputCls}
                  value={draft.general.defaultLanguage}
                  onChange={(e) =>
                    setDraft({ ...draft, general: { ...draft.general, defaultLanguage: e.target.value as 'en' | 'hi' } })
                  }
                >
                  <option value="en">English</option>
                  <option value="hi">Hindi (हिन्दी)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-4">
            <h3 className="font-display text-2xl font-semibold">Navigation Links</h3>
            <div className="space-y-3">
              {draft.navigation.primaryLinks.map((navItem, idx) => (
                <div key={navItem.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <input
                    className={`${inputCls} sm:col-span-4`}
                    value={navItem.labelEn}
                    onChange={(e) => {
                      const next = [...draft.navigation.primaryLinks];
                      next[idx] = { ...navItem, labelEn: e.target.value };
                      setDraft({ ...draft, navigation: { primaryLinks: next } });
                    }}
                  />
                  <input
                    className={`${inputCls} sm:col-span-4`}
                    value={navItem.labelHi}
                    onChange={(e) => {
                      const next = [...draft.navigation.primaryLinks];
                      next[idx] = { ...navItem, labelHi: e.target.value };
                      setDraft({ ...draft, navigation: { primaryLinks: next } });
                    }}
                  />
                  <span className="sm:col-span-2 font-mono text-xs text-[#6B6D76]">{navItem.path}</span>
                  <label className="sm:col-span-2 flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={navItem.visible}
                      onChange={(e) => {
                        const next = [...draft.navigation.primaryLinks];
                        next[idx] = { ...navItem, visible: e.target.checked };
                        setDraft({ ...draft, navigation: { primaryLinks: next } });
                      }}
                    />
                    <span>Visible</span>
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="h-11 px-6 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-sm font-semibold disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Changes to Database'}
        </button>
      </div>
    </form>
  );
};
