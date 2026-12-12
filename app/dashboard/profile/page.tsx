"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

export default function ProfilePage() {
  const supabase = createClient();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [createdAt, setCreatedAt] = useState("");
  const [provider, setProvider] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        setError("Could not load your profile.");
        setLoading(false);
        return;
      }

      const user = data.user;

      setName(user.user_metadata?.full_name ?? "");
      setEmail(user.email ?? "");
      setCreatedAt(user.created_at);

      const providers =
        user.identities?.map((identity) => identity.provider) ?? [];

      setProvider(providers.includes("google") ? "Google" : "Email");

      setLoading(false);
    }

    loadProfile();
  }, [supabase]);

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    const { error } = await supabase.auth.updateUser({
      data: {
        full_name: name.trim(),
      },
    });

    if (error) {
      setError(error.message);
    } else {
      setMessage("Your profile has been updated.");
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <div className="p-6 text-sm text-description">Loading profile...</div>
    );
  }

  return (
    <div className="w-full p-6 md:p-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Profile</h1>
        <p className="mt-2 text-sm text-description">
          Manage your personal information and account details.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-xl border border-light-grey bg-white dark:bg-second-background p-6"
      >
        <h2 className="text-base font-semibold">Personal information</h2>

        <div className="mt-6 flex flex-col gap-5">
          <div>
            <label className="block text-sm font-medium mb-2">Full name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={100}
              className="w-full rounded-lg border border-light-grey bg-background px-4 py-3 text-sm outline-none focus:border-foreground"
              placeholder="Your full name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Email address
            </label>
            <input
              type="email"
              value={email}
              disabled
              className="w-full rounded-lg border border-light-grey bg-light-bg px-4 py-3 text-sm text-description cursor-not-allowed"
            />
            <p className="mt-2 text-xs text-description">
              Changing your email address requires a separate confirmation
              process.
            </p>
          </div>
        </div>

        {message && <p className="mt-4 text-sm text-green-600">{message}</p>}

        {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={saving || !name.trim()}
            className="rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-80 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>

      <div className="mt-6 rounded-xl border border-light-grey bg-white dark:bg-second-background p-6">
        <h2 className="text-base font-semibold">Account information</h2>

        <div className="mt-5 flex flex-col gap-4 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-description">Account created</span>
            <span className="text-right">
              {new Date(createdAt).toLocaleDateString()}
            </span>
          </div>

          <div className="flex justify-between gap-4">
            <span className="text-description">Sign-in provider</span>
            <span>{provider}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
