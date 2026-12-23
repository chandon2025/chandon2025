import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Building2,
  Eye,
  EyeOff,
  GraduationCap,
  HeartHandshake,
  IdCard,
  Loader2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { ApiRequestError } from "../lib/api";
import { useRouter } from "../lib/router";
import { useToast } from "../lib/toast";

export function AuthPage({ initialMode = "login" }: { initialMode?: "login" | "register" }) {
  const { login, register } = useAuth();
  const { navigate } = useRouter();
  const toast = useToast();

  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);

  // Login fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [studentId, setStudentId] = useState("");
  const [university, setUniversity] = useState("Pundra University");
  const [department, setDepartment] = useState("");
  const [semester, setSemester] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");

  const switchMode = (nextMode: "login" | "register") => {
    setMode(nextMode);
    setError(null);
    setFieldErrors({});
    setShowPassword(false);
    navigate(nextMode === "login" ? "/login" : "/register");
  };

  const applyError = (err: unknown) => {
    if (err instanceof ApiRequestError) {
      setError(err.message);
      const mapped: Record<string, string> = {};
      for (const issue of err.fieldErrors) {
        if (issue.field && issue.message) {
          const shortKey = issue.field.replace(/^body\./, "");
          mapped[shortKey] = issue.message;
        }
      }
      setFieldErrors(mapped);
    } else if (err instanceof Error) {
      setError(err.message);
    } else {
      setError("Something went wrong. Please try again.");
    }
  };

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setFieldErrors({});
    setSubmitting(true);
    try {
      const signedIn = await login({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      toast.success(`Welcome back, ${signedIn.fullName.split(" ")[0]}!`);
      navigate("/");
    } catch (err) {
      applyError(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setFieldErrors({});
    setSubmitting(true);
    try {
      const created = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        studentId: studentId.trim(),
        university: university.trim(),
        department: department.trim(),
        semester: semester.trim(),
        phoneNumber: phoneNumber.trim(),
        password,
      });
      toast.success("Account created!", {
        description: `Welcome to UniLost, ${created.fullName.split(" ")[0]}.`,
      });
      navigate("/");
    } catch (err) {
      applyError(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        {/* Left brand showcase panel */}
        <section className="auth-brand-panel" aria-label="About UniLost">
          <div className="hero-ring-1" />
          <div className="hero-ring-2" />

          <div className="auth-brand-top">
            <img
              src="/pundra-logo.jpg"
              alt="Pundra University logo"
              className="auth-logo-img"
            />
            <span>
              <span className="auth-logo-name">UniLost</span>
              <span className="auth-logo-sub">Campus community</span>
            </span>
          </div>

          <div className="auth-brand-copy">
            <div className="hero-pill">
              <Sparkles size={14} />
              Together, things find their way home
            </div>
            <h1 className="auth-hero-title">
              Your campus lost &amp; found, connected and safe.
            </h1>
            <p className="auth-hero-text">
              Report lost or found belongings, review smart match suggestions,
              and coordinate verified handoffs with fellow students.
            </p>
          </div>

          <div className="auth-feature-list">
            <div className="auth-feature-item">
              <span className="auth-feature-icon">
                <ShieldCheck size={16} />
              </span>
              <span>Secure JWT sessions with encrypted passwords</span>
            </div>
            <div className="auth-feature-item">
              <span className="auth-feature-icon">
                <BadgeCheck size={16} />
              </span>
              <span>86 items reunited with their owners this semester</span>
            </div>
            <div className="auth-feature-item">
              <span className="auth-feature-icon">
                <HeartHandshake size={16} />
              </span>
              <span>1,240 students helping each other across campus</span>
            </div>
          </div>
        </section>

        {/* Right form panel */}
        <section className="auth-form-panel">
          <div className="auth-form-inner">
            <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                onClick={() => switchMode("login")}
                className={`auth-tab ${mode === "login" ? "auth-tab--active" : ""}`}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "register"}
                onClick={() => switchMode("register")}
                className={`auth-tab ${mode === "register" ? "auth-tab--active" : ""}`}
              >
                Create account
              </button>
            </div>

            <div className="auth-heading">
              <h2>
                {mode === "login" ? "Welcome back" : "Join your campus hub"}
              </h2>
              <p>
                {mode === "login"
                  ? "Sign in with your university email to access UniLost."
                  : "Create your verified student account to report and claim items."}
              </p>
            </div>

            {error ? (
              <div className="auth-error" role="alert">
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{error}</span>
              </div>
            ) : null}

            {mode === "login" ? (
              <form onSubmit={handleLogin} className="auth-form">
                <label className="form-label">
                  <span className="form-label-text">University email</span>
                  <span className="input-icon-wrap">
                    <Mail size={16} className="input-icon-left" />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@northbridge.edu"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="form-input form-input--pl"
                    />
                  </span>
                  {fieldErrors.email ? (
                    <span className="auth-field-error">{fieldErrors.email}</span>
                  ) : null}
                </label>

                <label className="form-label">
                  <span className="form-label-text">Password</span>
                  <span className="input-icon-wrap">
                    <Lock size={16} className="input-icon-left" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="form-input form-input--pl form-input--pr"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="pw-toggle-btn"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </span>
                  {fieldErrors.password ? (
                    <span className="auth-field-error">{fieldErrors.password}</span>
                  ) : null}
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary auth-submit-btn"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={16} className="spin-icon" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign in
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>

                <p className="auth-switch-line">
                  New to UniLost?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("register")}
                    className="auth-switch-btn"
                  >
                    Create an account
                  </button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="auth-form">
                <div className="auth-register-grid">
                  <label className="form-label span-2">
                    <span className="form-label-text">Full name</span>
                    <span className="input-icon-wrap">
                      <UserRound size={16} className="input-icon-left" />
                      <input
                        required
                        autoComplete="name"
                        placeholder="e.g. Maya Chen"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="form-input form-input--pl"
                      />
                    </span>
                    {fieldErrors.fullName ? (
                      <span className="auth-field-error">{fieldErrors.fullName}</span>
                    ) : null}
                  </label>

                  <label className="form-label span-2">
                    <span className="form-label-text">University email</span>
                    <span className="input-icon-wrap">
                      <Mail size={16} className="input-icon-left" />
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="maya.chen@northbridge.edu"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="form-input form-input--pl"
                      />
                    </span>
                    {fieldErrors.email ? (
                      <span className="auth-field-error">{fieldErrors.email}</span>
                    ) : null}
                  </label>

                  <label className="form-label">
                    <span className="form-label-text">Student ID</span>
                    <span className="input-icon-wrap">
                      <IdCard size={16} className="input-icon-left" />
                      <input
                        required
                        placeholder="NB-2025-04182"
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        className="form-input form-input--pl"
                      />
                    </span>
                    {fieldErrors.studentId ? (
                      <span className="auth-field-error">{fieldErrors.studentId}</span>
                    ) : null}
                  </label>

                  <label className="form-label">
                    <span className="form-label-text">Phone number</span>
                    <span className="input-icon-wrap">
                      <Phone size={16} className="input-icon-left" />
                      <input
                        required
                        autoComplete="tel"
                        placeholder="+8801XXXXXXXXX"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className="form-input form-input--pl"
                      />
                    </span>
                    {fieldErrors.phoneNumber ? (
                      <span className="auth-field-error">
                        {fieldErrors.phoneNumber}
                      </span>
                    ) : null}
                  </label>

                  <label className="form-label span-2">
                    <span className="form-label-text">University</span>
                    <span className="input-icon-wrap">
                      <Building2 size={16} className="input-icon-left" />
                      <input
                        required
                        placeholder="Pundra University"
                        value={university}
                        onChange={(e) => setUniversity(e.target.value)}
                        className="form-input form-input--pl"
                      />
                    </span>
                    {fieldErrors.university ? (
                      <span className="auth-field-error">
                        {fieldErrors.university}
                      </span>
                    ) : null}
                  </label>

                  <label className="form-label">
                    <span className="form-label-text">Department</span>
                    <span className="input-icon-wrap">
                      <GraduationCap size={16} className="input-icon-left" />
                      <input
                        required
                        placeholder="Computer Science"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="form-input form-input--pl"
                      />
                    </span>
                    {fieldErrors.department ? (
                      <span className="auth-field-error">
                        {fieldErrors.department}
                      </span>
                    ) : null}
                  </label>

                  <label className="form-label">
                    <span className="form-label-text">Semester</span>
                    <input
                      required
                      placeholder="Spring 2025"
                      value={semester}
                      onChange={(e) => setSemester(e.target.value)}
                      className="form-input"
                    />
                    {fieldErrors.semester ? (
                      <span className="auth-field-error">{fieldErrors.semester}</span>
                    ) : null}
                  </label>

                  <label className="form-label span-2">
                    <span className="form-label-text">Password</span>
                    <span className="input-icon-wrap">
                      <Lock size={16} className="input-icon-left" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        autoComplete="new-password"
                        placeholder="Min 8 chars, upper, lower & number"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="form-input form-input--pl form-input--pr"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        className="pw-toggle-btn"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </span>
                    {fieldErrors.password ? (
                      <span className="auth-field-error">{fieldErrors.password}</span>
                    ) : (
                      <span className="auth-hint">
                        Use at least 8 characters with uppercase, lowercase, and a number.
                      </span>
                    )}
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary auth-submit-btn"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={16} className="spin-icon" />
                      Creating account...
                    </>
                  ) : (
                    <>
                      Create account
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>

                <p className="auth-switch-line">
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => switchMode("login")}
                    className="auth-switch-btn"
                  >
                    Sign in
                  </button>
                </p>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
