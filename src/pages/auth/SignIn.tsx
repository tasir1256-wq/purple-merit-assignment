import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { DeviceMobile, Envelope } from "@phosphor-icons/react";
import AuthLayout, { AuthCard } from "./AuthLayout";
import { PrimaryButton } from "../../components/Button/Button";
import TextField, { FieldError } from "../../components/TextField/TextField";
import { useStore } from "../../context/StoreContext";
import { formatPhone, phoneDigits } from "../../utils/phone";
import { isValidEmail } from "../../utils/validation";
import brandMark from "../../assets/brand-mark.png";
import google from "../../assets/google.svg";
import apple from "../../assets/apple.svg";

/** 3a — Sign In or Sign Up (email + phone variants, empty / filled / invalid states) */
export default function SignIn() {
  const [params, setParams] = useSearchParams();
  const mode = params.get("mode") === "phone" ? "phone" : "email";
  const navigate = useNavigate();
  const { accountExists, signIn } = useStore();

  const [email, setEmail] = useState(params.get("email") ?? "");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const value = mode === "email" ? email : phone;
  const filled = value.trim().length > 0;

  const switchMode = () => {
    setError(null);
    setParams(mode === "email" ? { mode: "phone" } : {}, { replace: true });
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!filled) return;
    if (mode === "email") {
      if (!isValidEmail(email))
        return setError("Please enter a valid email address.");
      const normalized = email.trim().toLowerCase();
      setBusy(true);
      setTimeout(() => {
        navigate(
          accountExists(normalized) ? "/signin/password" : "/signin/create",
          { state: { email: normalized } },
        );
      }, 350);
    } else {
      if (phoneDigits(phone).length !== 10)
        return setError("Please enter a valid 10-digit mobile number.");
      setBusy(true);
      setTimeout(
        () => navigate("/signin/otp", { state: { phone: formatPhone(phone) } }),
        350,
      );
    }
  };

  const signInWithProvider = (provider: string) => {
    signIn(`${provider.toLowerCase()}-user@example.com`, "email");
    navigate("/onboarding/profile");
  };

  return (
    <AuthLayout overlay="light">
      <AuthCard>
        <form
          onSubmit={submit}
          noValidate
          className="flex flex-col items-center gap-6 px-12 pt-12 pb-8 max-sm:px-6"
        >
          <img
            src={brandMark}
            alt="Creators.app"
            className="size-[72px] rounded-full"
          />
          <div className="flex w-full flex-col gap-1 text-center">
            <h1 className="text-xl leading-7 font-semibold text-text">
              Welcome to Creators.app
            </h1>
            <p className="text-base leading-6 text-muted">
              Please sign in or sign up below.
            </p>
          </div>

          <div className="flex w-full items-center justify-between">
            <label
              htmlFor="identifier"
              className="text-base leading-6 font-semibold text-text"
            >
              {mode === "email" ? "Email" : "Mobile number"}
            </label>
            <button
              type="button"
              onClick={switchMode}
              className="flex items-center gap-1.5 text-base leading-6 font-semibold text-muted hover:text-ink"
            >
              {mode === "email" ? (
                <DeviceMobile size={16} className="text-text" />
              ) : (
                <Envelope size={16} className="text-text" />
              )}
              {mode === "email" ? "Use Mobile Number" : "Use Email"}
            </button>
          </div>

          {mode === "email" ? (
            <TextField
              id="identifier"
              type="email"
              autoComplete="email"
              autoFocus
              placeholder="you@email.com"
              value={email}
              error={!!error}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(null);
              }}
            />
          ) : (
            <TextField
              id="identifier"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              autoFocus
              placeholder="+91 00000 00000"
              value={phone}
              error={!!error}
              onChange={(e) => {
                const input = e.target.value;
                setPhone(
                  phoneDigits(input) && !"+91".startsWith(input.trim())
                    ? formatPhone(input)
                    : "",
                );
                setError(null);
              }}
            />
          )}
          {error && <FieldError className="w-full">{error}</FieldError>}

          <PrimaryButton type="submit" disabled={!filled} loading={busy}>
            {mode === "email" ? "Continue with Email" : "Send Code"}
          </PrimaryButton>
        </form>

        <div className="h-px bg-divider" />

        {mode === "email" && (
          <div className="flex flex-col gap-3 px-12 pt-8 pb-12 max-sm:px-6">
            {[
              { name: "Google", icon: google },
              { name: "Apple", icon: apple },
            ].map((provider) => (
              <button
                key={provider.name}
                type="button"
                onClick={() => signInWithProvider(provider.name)}
                className="flex h-[42px] items-center justify-center gap-2.5 rounded-xl bg-off text-base leading-6 font-semibold text-text shadow-[inset_0_0_0_1px_var(--color-line)] transition-colors hover:bg-[#f2f2ef]"
              >
                <img src={provider.icon} alt="" className="size-5" />
                Sign in with {provider.name}
              </button>
            ))}
          </div>
        )}
      </AuthCard>
    </AuthLayout>
  );
}
