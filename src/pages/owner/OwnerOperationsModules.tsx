import React, { useEffect, useState } from 'react';
import { Download, Lock, Shield, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import type { InquiryItem } from '../../types';

const INQUIRY_STATUSES = [
  'New',
  'Reviewing',
  'Contacted',
  'Requirements Confirmed',
  'Quotation Sent',
  'Approved',
  'In Progress',
  'Testing',
  'Delivered',
  'Closed',
];

export const InquiriesManagerModule: React.FC<{
  onNotify: (type: 'success' | 'error', msg: string) => void;
}> = ({ onNotify }) => {
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [filterStatus, setFilterStatus] = useState('All');
  const [selected, setSelected] = useState<InquiryItem | null>(null);
  const [statusVal, setStatusVal] = useState('New');
  const [contactStatusVal, setContactStatusVal] = useState('Not Contacted');
  const [notesVal, setNotesVal] = useState('');

  const load = async () => {
    const res = await apiRequest<{ inquiries: InquiryItem[] }>('/api/owner/inquiries', { authScope: 'owner' });
    setInquiries(res.inquiries);
    if (selected) {
      const updated = res.inquiries.find((i) => i.id === selected.id) || null;
      setSelected(updated);
    }
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const selectItem = (item: InquiryItem) => {
    setSelected(item);
    setStatusVal(item.status);
    setContactStatusVal(item.contact_status || 'Not Contacted');
    setNotesVal(item.internal_notes || '');
  };

  const saveUpdate = async () => {
    if (!selected) return;
    try {
      await apiRequest(`/api/owner/inquiries/${selected.id}`, {
        method: 'PATCH',
        authScope: 'owner',
        body: { status: statusVal, contact_status: contactStatusVal, internal_notes: notesVal },
      });
      await load();
      onNotify('success', `Inquiry ${selected.reference_id} updated.`);
    } catch (err) {
      onNotify('error', (err as Error).message);
    }
  };

  const remove = async (id: number) => {
    await apiRequest(`/api/owner/inquiries/${id}`, { method: 'DELETE', authScope: 'owner' });
    setSelected(null);
    await load();
    onNotify('success', 'Inquiry deleted.');
  };

  const filtered = filterStatus === 'All' ? inquiries : inquiries.filter((i) => i.status === filterStatus);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="font-display text-2xl font-semibold">Client Project Inquiries</h3>
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#ECEAE4] dark:bg-[#13131A] border border-[#E2DFD7] dark:border-[#23232B]">
          {['All', 'New', 'Reviewing', 'Contacted', 'Quotation Sent', 'In Progress', 'Closed'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-2.5 py-1 text-xs rounded-md ${
                filterStatus === st
                  ? 'bg-[#FFFFFF] dark:bg-[#22222C] text-[#111114] dark:text-[#F4F3EF] font-semibold'
                  : 'text-[#555760] dark:text-[#9A9CA7]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 divide-y divide-[#E2DFD7] dark:divide-[#222229] rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] max-h-[680px] overflow-y-auto">
          {filtered.length === 0 ? (
            <p className="p-6 text-xs text-[#6B6D76] dark:text-[#8E909B]">No inquiries match this filter.</p>
          ) : (
            filtered.map((inq) => (
              <button
                key={inq.id}
                type="button"
                onClick={() => selectItem(inq)}
                className={`w-full text-left p-4 space-y-1 transition-colors ${
                  selected?.id === inq.id
                    ? 'bg-[#F5F1E7] dark:bg-[#191610]'
                    : 'hover:bg-[#FAF9F6] dark:hover:bg-[#13131A]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-num text-xs font-semibold text-[#8A682D] dark:text-[#D2B478]">
                    {inq.reference_id}
                  </span>
                  <span className="text-[11px] text-[#6B6D76] dark:text-[#8E909B]">{inq.status}</span>
                </div>
                <p className="text-sm font-semibold">{inq.project_name}</p>
                <p className="text-xs text-[#555760] dark:text-[#A1A3AD]">
                  {inq.full_name} · {inq.website_type}
                </p>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-7 p-6 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13]">
          {!selected ? (
            <p className="text-sm text-[#6B6D76] dark:text-[#8E909B] py-16 text-center">
              Select an inquiry from the list to inspect requirements, update status, and record private notes.
            </p>
          ) : (
            <div className="space-y-5 text-xs sm:text-sm">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EAE7E0] dark:border-[#1E1E26]">
                <div>
                  <p className="font-mono-num text-xs text-[#8A682D] dark:text-[#D2B478]">{selected.reference_id}</p>
                  <h4 className="font-display text-2xl font-semibold">{selected.project_name}</h4>
                  <p className="text-xs text-[#6B6D76] dark:text-[#8E909B]">
                    Submitted {new Date(selected.created_at).toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(selected.id)}
                  className="h-8 px-3 inline-flex items-center gap-1 rounded border border-[#E2C2C7] dark:border-[#492228] text-xs text-[#9C2335] dark:text-[#F0B4BC]"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div><span className="text-[#6B6D76]">Customer:</span> <strong>{selected.full_name}</strong></div>
                <div><span className="text-[#6B6D76]">Email:</span> <a href={`mailto:${selected.email}`} className="underline">{selected.email}</a></div>
                <div><span className="text-[#6B6D76]">Mobile:</span> <span className="font-mono-num">{selected.mobile_number}</span></div>
                <div><span className="text-[#6B6D76]">WhatsApp:</span> <span className="font-mono-num">{selected.whatsapp_number}</span></div>
                <div><span className="text-[#6B6D76]">Business:</span> {selected.business_name || '—'} ({selected.industry || '—'})</div>
                <div><span className="text-[#6B6D76]">Type:</span> {selected.website_type}</div>
                <div><span className="text-[#6B6D76]">Budget:</span> {selected.estimated_budget || '—'}</div>
                <div><span className="text-[#6B6D76]">Timeline:</span> {selected.expected_timeline || '—'}</div>
                <div><span className="text-[#6B6D76]">Preferred Language:</span> {selected.preferred_language}</div>
              </div>

              <div className="space-y-2 pt-3 border-t border-[#EAE7E0] dark:border-[#1E1E26] text-xs">
                <p><strong>Main Purpose:</strong> {selected.main_purpose}</p>
                <p className="whitespace-pre-line"><strong>Detailed Description:</strong> {selected.detailed_description}</p>
                <p><strong>Technical Requirements:</strong> {selected.tech_requirements.join(' · ') || '—'}</p>
                {selected.custom_features && <p><strong>Custom Features:</strong> {selected.custom_features}</p>}
                {selected.additional_requirements && <p><strong>Additional Notes:</strong> {selected.additional_requirements}</p>}
              </div>

              <div className="pt-4 border-t border-[#EAE7E0] dark:border-[#1E1E26] space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Inquiry Status</label>
                    <select
                      value={statusVal}
                      onChange={(e) => setStatusVal(e.target.value)}
                      className="w-full h-9 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#0A0A0E] text-xs"
                    >
                      {INQUIRY_STATUSES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Contact Status</label>
                    <select
                      value={contactStatusVal}
                      onChange={(e) => setContactStatusVal(e.target.value)}
                      className="w-full h-9 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#0A0A0E] text-xs"
                    >
                      <option value="Not Contacted">Not Contacted</option>
                      <option value="WhatsApp Sent">WhatsApp Sent</option>
                      <option value="Call Completed">Call Completed</option>
                      <option value="Email Replied">Email Replied</option>
                      <option value="Follow-up Scheduled">Follow-up Scheduled</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium">Private Internal Notes</label>
                  <textarea
                    rows={3}
                    value={notesVal}
                    onChange={(e) => setNotesVal(e.target.value)}
                    placeholder="Notes visible only to the website owner..."
                    className="w-full p-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#0A0A0E] text-xs"
                  />
                </div>

                <button
                  type="button"
                  onClick={saveUpdate}
                  className="h-9 px-5 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-xs font-semibold"
                >
                  Save Inquiry Status & Notes
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const VisitorsManagerModule: React.FC<{
  onNotify: (type: 'success' | 'error', msg: string) => void;
}> = ({ onNotify }) => {
  const [visitors, setVisitors] = useState<Array<Record<string, unknown>>>([]);
  const [deletionRequests, setDeletionRequests] = useState<Array<Record<string, unknown>>>([]);

  const load = async () => {
    const res = await apiRequest<{
      visitors: Array<Record<string, unknown>>;
      deletionRequests: Array<Record<string, unknown>>;
    }>('/api/owner/visitors', { authScope: 'owner' });
    setVisitors(res.visitors);
    setDeletionRequests(res.deletionRequests);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const deleteVisitor = async (id: number) => {
    await apiRequest(`/api/owner/visitors/${id}`, { method: 'DELETE', authScope: 'owner' });
    await load();
    onNotify('success', 'Visitor account removed permanently.');
  };

  return (
    <div className="space-y-8">
      <div className="p-6 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-4">
        <h3 className="font-display text-2xl font-semibold">Private Visitor Registrations</h3>
        <p className="text-xs text-[#6B6D76] dark:text-[#8E909B]">
          Only the authenticated website owner can view or manage visitor contact details.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#EAE7E0] dark:border-[#1E1E26] text-[#6B6D76] dark:text-[#8E909B]">
                <th className="py-2 pr-3 font-medium">Full Name</th>
                <th className="py-2 pr-3 font-medium">Email</th>
                <th className="py-2 pr-3 font-medium">Mobile</th>
                <th className="py-2 pr-3 font-medium">Verified</th>
                <th className="py-2 pr-3 font-medium">Registered</th>
                <th className="py-2 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EDE6] dark:divide-[#1A1A22]">
              {visitors.map((v) => (
                <tr key={String(v.id)}>
                  <td className="py-2.5 pr-3 font-medium">{String(v.full_name)}</td>
                  <td className="py-2.5 pr-3">{String(v.email)}</td>
                  <td className="py-2.5 pr-3 font-mono-num">{String(v.mobile_number)}</td>
                  <td className="py-2.5 pr-3">{v.email_verified ? 'Verified' : 'Pending'}</td>
                  <td className="py-2.5 pr-3 font-mono-num">{new Date(String(v.created_at)).toLocaleDateString()}</td>
                  <td className="py-2.5">
                    <button
                      type="button"
                      onClick={() => deleteVisitor(Number(v.id))}
                      className="text-[#9C2335] dark:text-[#F0B4BC] hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {visitors.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-[#6B6D76]">
                    No registered visitors yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="p-6 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-4">
        <h3 className="font-display text-2xl font-semibold">Data Deletion Requests</h3>
        {deletionRequests.length === 0 ? (
          <p className="text-xs text-[#6B6D76]">No data deletion requests submitted.</p>
        ) : (
          <div className="divide-y divide-[#EAE7E0] dark:divide-[#1E1E26] text-xs">
            {deletionRequests.map((req) => (
              <div key={String(req.id)} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium">{String(req.email)}</p>
                  <p className="text-[#6B6D76]">{String(req.reason || 'No reason provided')}</p>
                </div>
                <span className="font-mono-num">{String(req.status)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const SecurityManagerModule: React.FC<{
  onLockSession: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}> = ({ onLockSession, onNotify }) => {
  const [data, setData] = useState<{
    totpEnabled: boolean;
    envOverrideActive: boolean;
    sessions: Array<Record<string, unknown>>;
    events: Array<Record<string, unknown>>;
  } | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [totpSetup, setTotpSetup] = useState<{ secret: string; otpauthUri: string } | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [disablePass, setDisablePass] = useState('');

  const load = async () => {
    const res = await apiRequest<{
      totpEnabled: boolean;
      envOverrideActive: boolean;
      sessions: Array<Record<string, unknown>>;
      events: Array<Record<string, unknown>>;
    }>('/api/owner/security', { authScope: 'owner' });
    setData(res);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/owner/security/change-password', {
        method: 'POST',
        authScope: 'owner',
        body: { currentPassword, newPassword },
      });
      setCurrentPassword('');
      setNewPassword('');
      onNotify('success', 'Owner password updated and other sessions revoked.');
      await load();
    } catch (err) {
      onNotify('error', (err as Error).message);
    }
  };

  const start2fa = async () => {
    try {
      const res = await apiRequest<{ secret: string; otpauthUri: string }>('/api/owner/security/2fa/setup', {
        method: 'POST',
        authScope: 'owner',
      });
      setTotpSetup(res);
    } catch (err) {
      onNotify('error', (err as Error).message);
    }
  };

  const confirm2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/owner/security/2fa/verify', {
        method: 'POST',
        authScope: 'owner',
        body: { code: totpCode },
      });
      setTotpSetup(null);
      setTotpCode('');
      onNotify('success', 'Two-factor authentication enabled.');
      await load();
    } catch (err) {
      onNotify('error', (err as Error).message);
    }
  };

  const disable2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/owner/security/2fa/disable', {
        method: 'POST',
        authScope: 'owner',
        body: { password: disablePass },
      });
      setDisablePass('');
      onNotify('success', 'Two-factor authentication disabled.');
      await load();
    } catch (err) {
      onNotify('error', (err as Error).message);
    }
  };

  const revokeSession = async (sessionId: string) => {
    await apiRequest('/api/owner/security/revoke-session', {
      method: 'POST',
      authScope: 'owner',
      body: { sessionId },
    });
    await load();
    onNotify('success', 'Session revoked.');
  };

  const downloadBackup = async () => {
    try {
      const res = await apiRequest<Record<string, unknown>>('/api/owner/backup', { authScope: 'owner' });
      const blob = new Blob([JSON.stringify(res, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `aryan-dangi-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      onNotify('success', 'Database backup exported.');
    } catch (err) {
      onNotify('error', (err as Error).message);
    }
  };

  if (!data) return <div className="h-48 rounded-xl bg-[#EAE7E0] dark:bg-[#121218] animate-pulse" />;

  return (
    <div className="space-y-6">
      {/* Quick Security Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-4">
          <h3 className="font-display text-2xl font-semibold">Session Lock & Database Backup</h3>
          <p className="text-xs text-[#555760] dark:text-[#A1A3AD] leading-relaxed">
            Locking immediately requires password re-authentication on all protected API routes. Export a complete JSON snapshot of website settings, content, and inquiries anytime.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onLockSession}
              className="h-10 px-4 inline-flex items-center gap-2 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] text-xs font-semibold"
            >
              <Lock className="w-3.5 h-3.5" /> Lock Session Now
            </button>
            <button
              type="button"
              onClick={downloadBackup}
              className="h-10 px-4 inline-flex items-center gap-2 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-xs font-semibold"
            >
              <Download className="w-3.5 h-3.5" /> Export JSON Backup
            </button>
          </div>
        </div>

        {/* Password Change */}
        <form
          onSubmit={changePassword}
          className="p-6 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-3"
        >
          <h3 className="font-display text-2xl font-semibold">Change Owner Password</h3>
          {data.envOverrideActive ? (
            <p className="text-xs text-[#6B6D76]">
              Environment variable credentials (OWNER_PASSWORD) are active. Update the secret in your hosting panel.
            </p>
          ) : (
            <>
              <input
                type="password"
                required
                placeholder="Current Password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#0A0A0E] text-xs"
              />
              <input
                type="password"
                required
                minLength={10}
                placeholder="New Password (min 10 characters)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#0A0A0E] text-xs"
              />
              <button
                type="submit"
                className="h-9 px-4 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-xs font-semibold"
              >
                Update Password
              </button>
            </>
          )}
        </form>
      </div>

      {/* Optional TOTP 2FA */}
      <div className="p-6 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#8A682D] dark:text-[#D2B478]" />
          <h3 className="font-display text-2xl font-semibold">
            Two-Factor Authentication (TOTP) — {data.totpEnabled ? 'Enabled' : 'Disabled'}
          </h3>
        </div>
        {!data.totpEnabled ? (
          totpSetup ? (
            <form onSubmit={confirm2fa} className="space-y-3 max-w-lg">
              <p className="text-xs text-[#555760] dark:text-[#A1A3AD]">
                Add this secret key in Google Authenticator, Authy, or 1Password, then enter the 6-digit code below:
              </p>
              <div className="p-3 rounded-md bg-[#F8F7F4] dark:bg-[#0A0A0E] border border-[#D8D4CA] dark:border-[#2B2B35] font-mono text-xs break-all">
                Secret: <strong>{totpSetup.secret}</strong>
              </div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                placeholder="Enter 6-digit code"
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full h-10 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#0A0A0E] font-mono-num text-sm"
              />
              <button
                type="submit"
                className="h-9 px-5 rounded-md bg-[#111114] text-[#F8F7F4] dark:bg-[#D2B478] dark:text-[#0B0B0E] text-xs font-semibold"
              >
                Verify & Enable 2FA
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={start2fa}
              className="h-9 px-4 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] text-xs font-semibold"
            >
              Configure Authenticator App (2FA)
            </button>
          )
        ) : (
          <form onSubmit={disable2fa} className="flex flex-wrap items-center gap-3 max-w-lg">
            <input
              type="password"
              required
              placeholder="Confirm owner password to disable 2FA"
              value={disablePass}
              onChange={(e) => setDisablePass(e.target.value)}
              className="flex-1 h-9 px-3 rounded-md border border-[#D8D4CA] dark:border-[#2B2B35] bg-[#F8F7F4] dark:bg-[#0A0A0E] text-xs"
            />
            <button
              type="submit"
              className="h-9 px-4 rounded-md border border-[#E2C2C7] dark:border-[#492228] text-xs text-[#9C2335] dark:text-[#F0B4BC]"
            >
              Disable 2FA
            </button>
          </form>
        )}
      </div>

      {/* Active Sessions */}
      <div className="p-6 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-4">
        <h3 className="font-display text-2xl font-semibold">Active Owner Sessions</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#EAE7E0] dark:border-[#1E1E26] text-[#6B6D76]">
                <th className="py-2 pr-3">Session</th>
                <th className="py-2 pr-3">IP Address</th>
                <th className="py-2 pr-3">State</th>
                <th className="py-2 pr-3">Last Activity</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EDE6] dark:divide-[#1A1A22]">
              {data.sessions.map((s) => (
                <tr key={String(s.id)}>
                  <td className="py-2.5 pr-3 font-mono">
                    {String(s.id)} {s.isCurrent ? '(Current)' : ''}
                  </td>
                  <td className="py-2.5 pr-3 font-mono-num">{String(s.ipAddress)}</td>
                  <td className="py-2.5 pr-3">{s.isLocked ? 'Locked' : 'Unlocked'}</td>
                  <td className="py-2.5 pr-3 font-mono-num">{new Date(String(s.lastActivityAt)).toLocaleString()}</td>
                  <td className="py-2.5">
                    {!s.isCurrent && (
                      <button
                        type="button"
                        onClick={() => revokeSession(String(s.id))}
                        className="text-[#9C2335] dark:text-[#F0B4BC] hover:underline"
                      >
                        Revoke
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Security Event Log */}
      <div className="p-6 rounded-xl border border-[#E2DFD7] dark:border-[#23232B] bg-[#FFFFFF] dark:bg-[#0E0E13] space-y-4">
        <h3 className="font-display text-2xl font-semibold">Login History & Security Events</h3>
        <div className="overflow-x-auto max-h-80 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#EAE7E0] dark:border-[#1E1E26] text-[#6B6D76]">
                <th className="py-2 pr-3">Event</th>
                <th className="py-2 pr-3">Actor</th>
                <th className="py-2 pr-3">IP</th>
                <th className="py-2 pr-3">Details</th>
                <th className="py-2">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EDE6] dark:divide-[#1A1A22]">
              {data.events.map((ev) => (
                <tr key={String(ev.id)}>
                  <td className="py-2 pr-3 font-mono">{String(ev.event_type)}</td>
                  <td className="py-2 pr-3">{String(ev.actor)}</td>
                  <td className="py-2 pr-3 font-mono-num">{String(ev.ip_address)}</td>
                  <td className="py-2 pr-3 text-[#555760] dark:text-[#A1A3AD]">{String(ev.details)}</td>
                  <td className="py-2 font-mono-num">{new Date(String(ev.created_at)).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
