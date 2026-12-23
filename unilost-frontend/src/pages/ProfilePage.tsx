import { useEffect, useState, type FormEvent } from "react";
import {
  Bell,
  Camera,
  Check,
  ChevronDown,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { PageHeading, SectionCard } from "../components/UiPrimitives";
import {
  formatRoleLabel,
  getUserInitials,
  useAuth,
} from "../context/AuthContext";
import { unilostApi } from "../lib/api";
import { useToast } from "../lib/toast";

export function ProfilePage() {
  const toast = useToast();
  const { user, setUser } = useAuth();

  const [name, setName] = useState(user?.fullName ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [studentId, setStudentId] = useState(user?.studentId ?? "");
  const [university, setUniversity] = useState(user?.university ?? "");
  const [phone, setPhone] = useState(user?.phoneNumber ?? "");
  const [department, setDepartment] = useState(user?.department ?? "");
  const [semester, setSemester] = useState(user?.semester ?? "");
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.fullName);
    setEmail(user.email);
    setStudentId(user.studentId);
    setUniversity(user.university);
    setPhone(user.phoneNumber);
    setDepartment(user.department);
    setSemester(user.semester);
  }, [user]);

  const initials = getUserInitials(name);
  const roleLabel = formatRoleLabel(user?.role);

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await unilostApi.users.updateMe({
        fullName: name.trim(),
        university: university.trim(),
        department: department.trim(),
        semester: semester.trim(),
        phoneNumber: phone.trim(),
      });
      setUser(response.data.user);
      toast.success("Profile updated", {
        description: "Your changes have been saved to your account.",
      });
    } catch (err) {
      toast.info(
        err instanceof Error ? err.message : "Could not update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeading
        eyebrow="Your campus account"
        title="My profile"
        description="Keep your details up to date so your community can get in touch about a possible match."
      />

      <div className="profile-grid">
        <div className="stack-20">
          <section className="profile-hero-card">
            <div className="profile-cover" />
            <div className="profile-hero-body">
              <div className="profile-avatar-row">
                <span className="profile-avatar">{initials}</span>
                <button
                  type="button"
                  onClick={() =>
                    toast.info(
                      "Connect Cloudinary keys in unilost-backend/.env to upload avatars."
                    )
                  }
                  className="btn-outline"
                  style={{ minHeight: 34, padding: "0 12px", fontSize: 11 }}
                >
                  <Camera size={14} />
                  Update photo
                </button>
              </div>
              <h2 className="profile-name">{name || "UniLost Member"}</h2>
              <p className="profile-role">
                {roleLabel} · {university || "Pundra University"}
              </p>
              <div className="profile-tags">
                {department ? (
                  <span className="profile-tag tone-bg--blue">{department}</span>
                ) : null}
                <span
                  className="profile-tag"
                  style={{
                    background: "var(--muted)",
                    color: "var(--muted-foreground)",
                  }}
                >
                  {user?.studentId || "Verified member"}
                </span>
              </div>
            </div>
          </section>

          <SectionCard
            title="Campus activity"
            description="Your contribution so far"
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="contrib-row">
                <span className="contrib-left">
                  <span className="contrib-icon tone-bg--blue">
                    <MapPin size={16} />
                  </span>
                  Reports shared
                </span>
                <strong style={{ fontSize: 14 }}>6</strong>
              </div>
              <div className="contrib-row">
                <span className="contrib-left">
                  <span className="contrib-icon tone-bg--mint">
                    <ShieldCheck size={16} />
                  </span>
                  Items reunited
                </span>
                <strong style={{ fontSize: 14 }}>3</strong>
              </div>
              <div className="contrib-row">
                <span className="contrib-left">
                  <span className="contrib-icon tone-bg--peach">
                    <Bell size={16} />
                  </span>
                  Active claims
                </span>
                <strong style={{ fontSize: 14 }}>1</strong>
              </div>
            </div>
          </SectionCard>
        </div>

        <div className="stack-20">
          <SectionCard
            title="Personal information"
            description="These details are synced with your UniLost account."
          >
            <form onSubmit={saveProfile} className="profile-form-grid">
              <label className="form-label">
                <span className="form-label-text">Full name</span>
                <span className="input-icon-wrap">
                  <UserRound size={16} className="input-icon-left" />
                  <input
                    aria-label="Full name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="form-input form-input--pl"
                  />
                </span>
              </label>

              <label className="form-label">
                <span className="form-label-text">University email</span>
                <span className="input-icon-wrap">
                  <Mail size={16} className="input-icon-left" />
                  <input
                    aria-label="University email"
                    type="email"
                    value={email}
                    readOnly
                    className="form-input form-input--pl"
                    style={{ opacity: 0.72 }}
                  />
                </span>
              </label>

              <label className="form-label">
                <span className="form-label-text">Student ID</span>
                <input
                  aria-label="Student ID"
                  value={studentId}
                  readOnly
                  className="form-input"
                  style={{ opacity: 0.72 }}
                />
              </label>

              <label className="form-label">
                <span className="form-label-text">Phone number</span>
                <span className="input-icon-wrap">
                  <Phone size={16} className="input-icon-left" />
                  <input
                    aria-label="Phone number"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    className="form-input form-input--pl"
                  />
                </span>
              </label>

              <label className="form-label">
                <span className="form-label-text">Department</span>
                <span className="input-icon-wrap">
                  <input
                    aria-label="Department"
                    value={department}
                    onChange={(event) => setDepartment(event.target.value)}
                    className="form-input form-input--pr"
                  />
                  <ChevronDown size={16} className="input-icon-right" />
                </span>
              </label>

              <label className="form-label">
                <span className="form-label-text">Current semester</span>
                <span className="input-icon-wrap">
                  <input
                    aria-label="Current semester"
                    value={semester}
                    onChange={(event) => setSemester(event.target.value)}
                    className="form-input form-input--pr"
                  />
                  <ChevronDown size={16} className="input-icon-right" />
                </span>
              </label>

              <div className="form-footer-row span-2">
                <p style={{ fontSize: 10, color: "var(--muted-foreground)" }}>
                  Synced with MongoDB via /api/v1/users/me
                </p>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary"
                  style={{ minHeight: 40, fontSize: 12, fontWeight: 700 }}
                >
                  <Check size={16} />
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </SectionCard>

          <SectionCard
            title="Privacy & notifications"
            description="Choose how UniLost keeps you updated."
          >
            <div>
              <div className="settings-row">
                <div className="settings-row-left">
                  <span className="settings-icon tone-bg--blue">
                    <Bell size={16} />
                  </span>
                  <span>
                    <span className="settings-title">
                      Email me about possible matches
                    </span>
                    <span className="settings-sub">
                      Only when there’s something worth checking
                    </span>
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={emailUpdates}
                  aria-label="Email me about possible matches"
                  onClick={() => setEmailUpdates((enabled) => !enabled)}
                  className={`switch-btn ${emailUpdates ? "switch-btn--on" : ""}`}
                >
                  <span className="switch-knob" />
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  toast.info(
                    "Use PATCH /api/v1/auth/change-password to change your password."
                  )
                }
                className="settings-row"
              >
                <span className="settings-row-left">
                  <span
                    className="settings-icon"
                    style={{
                      background: "var(--muted)",
                      color: "var(--muted-foreground)",
                    }}
                  >
                    <LockKeyhole size={16} />
                  </span>
                  <span>
                    <span className="settings-title">Password &amp; security</span>
                    <span className="settings-sub">
                      Manage your sign-in details
                    </span>
                  </span>
                </span>
                <ChevronDown
                  size={16}
                  style={{
                    color: "var(--muted-foreground)",
                    transform: "rotate(-90deg)",
                  }}
                />
              </button>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
