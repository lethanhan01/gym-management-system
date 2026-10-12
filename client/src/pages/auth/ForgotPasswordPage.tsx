import { useState } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { authService } from "@/services/auth.service";
import { getApiError, isNetworkError } from "@/lib/api-error";
import { Form } from "@/components/ui/Form";
import { ButtonLink } from "@/components/ui/Button";
import { AuthShell, BtnPrimary, TextLink, Field, ErrorMsg, G, T } from "./_authui";

function ForgotView({ onSent }: Readonly<{ onSent: (email: string) => void }>) {
  const [email, setEmail] = useState(""); const [loading, setLoading] = useState(false); const [error, setError] = useState("");
  const { t } = useTranslation("auth");
  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      onSent(email.trim().toLowerCase());
    } catch (err) {
      if (isNetworkError(err)) {
        setError(t("login.networkError"));
      } else {
        setError(getApiError(err, t("forgotPassword.emailNotFound")));
      }
    } finally {
      setLoading(false);
    }
  }
  return <Form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
    <ButtonLink to="/login" variant="text-muted" className="rogym-sx-26e7fe5a inline-flex items-center gap-1"><ArrowLeft size={14} strokeWidth={2} /><span>{t("forgotPassword.backToLogin")}</span></ButtonLink>
    <div className="text-center my-2"><div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 rogym-sx-cd8c4f95"><Mail size={24} color={T} strokeWidth={1.5} /></div><h1 className="rogym-sx-28816d54">{t("forgotPassword.title")}</h1><p className="rogym-sx-a29e4e5b">{t("forgotPassword.subtitle")}</p></div>
    <Field label={t("forgotPassword.email")} type="email" placeholder={t("forgotPassword.emailPlaceholder")} value={email} onChange={setEmail} icon={Mail} />
    {error && <ErrorMsg message={error} />}<BtnPrimary type="submit" disabled={loading}>{loading ? t("forgotPassword.submitting") : t("forgotPassword.submit")}</BtnPrimary>
  </Form>;
}

function SentView({ email }: Readonly<{ email: string }>) { const navigate = useNavigate(); const { t } = useTranslation("auth"); return <div className="flex flex-col gap-5 items-center text-center"><div className="w-16 h-16 rounded-2xl flex items-center justify-center rogym-sx-b1711891"><svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke={G} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /><path d="M22 6l-10 7L2 6" stroke={G} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg></div><div><h1 className="rogym-sx-28816d54">{t("forgotPassword.sentTitle")}</h1><p className="rogym-sx-2a7c513c">{t("forgotPassword.sentBody")}</p></div><BtnPrimary onClick={() => navigate("/reset-password", { state: { email } })}>{t("forgotPassword.enterOtp")}</BtnPrimary><p className="rogym-sx-a3c9452a">{t("forgotPassword.backToLoginQ")} <TextLink to="/login">{t("forgotPassword.loginLink")}</TextLink></p></div>; }

export default function ForgotPasswordPage() { const [email, setEmail] = useState<string>(); return <AuthShell>{email ? <SentView email={email} /> : <ForgotView onSent={setEmail} />}</AuthShell>; }
