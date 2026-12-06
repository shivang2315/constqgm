"use client";

import React, { useEffect, useState } from "react";
import { Building2, Save, Sparkles, User } from "lucide-react";
import { useWorkspace } from "@/components/dashboard/WorkspaceContext";
import { ACCOUNT_TYPES } from "@/lib/constants";
import type { AccountType } from "@/types/constiq";

export default function SettingsPage() {
  const {
    profile,
    company,
    userEmail,
    updateProfileAndCompany,
    seedStarterData,
  } = useWorkspace();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [accountType, setAccountType] = useState<AccountType>("Contractor");
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("");
  const [location, setLocation] = useState("");
  const [taxId, setTaxId] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setPhone(profile.phone || "");
      setAccountType(profile.account_type || "Contractor");
    }
    if (company) {
      setCompanyName(company.name || "");
      setIndustry(company.industry || "");
      setLocation(company.location || "");
      setTaxId(company.tax_id || "");
    }
  }, [profile, company]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfileAndCompany({
        profilePatch: {
          full_name: fullName,
          phone,
          account_type: accountType,
          company_name: companyName,
        },
        companyPatch: {
          name: companyName,
          industry,
          location,
          tax_id: taxId,
          phone,
        },
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            Workspace & Company Settings
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Manage your CONSTIQ account profile, company branding, and
            construction database workspace.
          </p>
        </div>

        <button
          type="button"
          onClick={seedStarterData}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-[#FF9D00]/50 bg-[#0B1E38] px-4 py-2.5 text-xs font-bold text-[#FFB52E] transition hover:bg-[#FF9D00] hover:text-[#06152D]"
        >
          <Sparkles className="h-4 w-4" />
          Load Sample Construction Data
        </button>
      </div>

      <form
        onSubmit={handleSave}
        className="grid gap-6 lg:grid-cols-2"
      >
        <div className="space-y-4 rounded-3xl border border-[#263B55] bg-[#0B1E38]/90 p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <User className="h-4 w-4 text-[#FF9D00]" />
            User Profile
          </h2>
          <div>
            <label className="text-xs font-semibold text-slate-300">
              Email (Verified)
            </label>
            <input
              type="text"
              disabled
              value={userEmail}
              className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D]/60 px-3 py-2.5 text-sm text-slate-400"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-300">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2.5 text-sm text-white focus:border-[#FF9D00] focus:outline-none"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Phone
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Account Type
              </label>
              <select
                value={accountType}
                onChange={(e) => setAccountType(e.target.value as AccountType)}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2.5 text-sm text-white"
              >
                {ACCOUNT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-3xl border border-[#263B55] bg-[#0B1E38]/90 p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <Building2 className="h-4 w-4 text-[#FF9D00]" />
            Company Organization
          </h2>
          <div>
            <label className="text-xs font-semibold text-slate-300">
              Company Name
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-300">
              Construction Specialty / Industry
            </label>
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2.5 text-sm text-white"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Headquarters Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300">
                Tax / Registration ID
              </label>
              <input
                type="text"
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#263B55] bg-[#06152D] px-3 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          <div className="flex justify-end pt-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FF9D00] to-[#FFB52E] px-6 py-3 text-xs font-extrabold text-[#06152D] shadow-lg"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Workspace Settings"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
