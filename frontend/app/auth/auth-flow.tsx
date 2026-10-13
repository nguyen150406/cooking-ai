"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { isAuthRetryableFetchError, type AuthError } from "@supabase/supabase-js";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import {
  ChevronLeftIcon,
  CircleAlertIcon,
  EyeIcon,
  EyeOffIcon,
  MailIcon,
} from "lucide-react";
import { cn } from "cn";

import { MamLogo } from "@/components/brand/mam-logo";
import { MamTray } from "@/components/brand/mam-tray";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { createClient } from "@/lib/supabase/client";

type Step = "email" | "code" | "password";
type PasswordMode = "signin" | "signup";

const CODE_LENGTH = 6; // Supabase "Email OTP Length" (ADR-008)
const RESEND_SECONDS = 60; // Supabase "Minimum interval per user"

// Only the password sign-up form says an email is taken (ADR-008); every
// other message stays the same whether or not the account exists.
const EMAIL_TAKEN =
  "Email này đã có tài khoản. Đăng nhập bằng mật khẩu hoặc bằng mã.";

function toMessage(error: AuthError): string {
  if (isAuthRetryableFetchError(error)) {
    return "Không kết nối được. Kiểm tra mạng rồi thử lại.";
  }
  switch (error.code) {
    case "otp_expired":
      return "Mã chưa đúng hoặc đã hết hạn. Thử lại, hoặc gửi mã mới.";
    case "user_already_exists":
    case "email_exists":
      return EMAIL_TAKEN;
    case "invalid_credentials":
      return "Email hoặc mật khẩu chưa đúng.";
    case "weak_password":
      return "Mật khẩu chưa đủ mạnh. Dùng ít nhất 8 ký tự.";
    case "email_address_invalid":
      return "Email chưa đúng định dạng.";
    case "over_email_send_rate_limit":
      return "Mâm vừa gửi mã. Đợi khoảng một phút rồi thử lại.";
    case "over_request_rate_limit":
      return "Thử quá nhiều lần. Đợi một lát rồi thử lại.";
    default:
      return "Chưa làm được. Thử lại sau ít phút.";
  }
}

export function AuthFlow() {
  const router = useRouter();
  const [supabase] = useState(createClient);
  const [step, setStep] = useState<Step>("email");
  const [mode, setMode] = useState<PasswordMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(0); // set when a code is sent

  useEffect(() => {
    if (step !== "code") return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [step]);

  function goTo(next: Step, nextMode: PasswordMode = mode) {
    setError("");
    setCode("");
    setMode(nextMode);
    setStep(next);
  }

  function enterApp() {
    router.replace("/");
    router.refresh();
  }

  // Sign-in and sign-up are one flow: a new email gets an account once the
  // code is verified.
  async function sendCode() {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true },
    });
    if (error) return toMessage(error);
    setResendAt(Date.now() + RESEND_SECONDS * 1000);
    setNow(Date.now());
    goTo("code");
    return "";
  }

  async function run(task: () => Promise<string>) {
    setPending(true);
    setError("");
    setError(await task());
    setPending(false);
  }

  function onEmailSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    run(sendCode);
  }

  function onCodeComplete(value: string) {
    if (pending) return;
    run(async () => {
      const { error } = await supabase.auth.verifyOtp({
        email,
        token: value,
        type: "email",
      });
      if (error) return toMessage(error);
      enterApp();
      return "";
    });
  }

  function onPasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    run(async () => {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) return toMessage(error);
        if (data.session) {
          enterApp();
          return "";
        }
        // Supabase answers a taken email like a new sign-up but sends nothing;
        // an empty identities list is how it marks that case.
        if (data.user?.identities?.length === 0) return EMAIL_TAKEN;
        setResendAt(Date.now() + RESEND_SECONDS * 1000);
        setNow(Date.now());
        goTo("code");
        return "";
      }
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      // Right password but the email was never confirmed: confirm it by code.
      if (error?.code === "email_not_confirmed") return sendCode();
      if (error) return toMessage(error);
      enterApp();
      return "";
    });
  }

  const secondsLeft = Math.max(0, Math.ceil((resendAt - now) / 1000));
  const passwordError = Boolean(error) && error !== EMAIL_TAKEN;
  const backLabel = step === "code" ? "Đổi email" : "Quay lại";

  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-brand lg:flex-row">
      <section
        className={cn(
          "flex shrink-0 items-center justify-between gap-3 overflow-hidden px-5 pt-10 text-brand-foreground selection:bg-brand-foreground selection:text-brand",
          "motion-safe:transition-[height] motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]",
          step === "email" ? "h-68" : "h-31 pr-5 pl-3.5",
          "lg:h-auto lg:flex-1 lg:flex-col lg:items-start lg:justify-start lg:px-18 lg:py-12",
        )}
      >
        {step !== "email" && (
          <>
            <button
              type="button"
              onClick={() => goTo("email")}
              className="inline-flex min-h-11 items-center gap-1 rounded-md px-1.5 text-[15px] font-semibold focus-visible:ring-2 focus-visible:ring-brand-foreground focus-visible:outline-none lg:hidden"
            >
              <ChevronLeftIcon className="size-4.5" strokeWidth={2.2} />
              {backLabel}
            </button>
            <MamLogo tone="light" className="size-8 lg:hidden" />
          </>
        )}
        <div className={cn(step !== "email" && "hidden lg:block")}>
          <div className="flex items-center gap-2.5 lg:gap-3">
            <MamLogo tone="light" className="lg:size-11" />
            <span className="font-heading text-[30px] tracking-[-0.5px] lg:text-[32px]">
              Mâm
            </span>
          </div>
          <p className="mt-3.5 font-heading text-[17px] leading-[1.4] italic lg:mt-24 lg:text-[56px] lg:leading-[1.12] lg:tracking-[-1px]">
            Hôm nay ăn gì,
            <br />
            để Mâm lo.
          </p>
        </div>
        <MamTray
          className={cn(
            "size-36 lg:mt-12 lg:ml-35 lg:size-70",
            step !== "email" && "hidden lg:block",
          )}
        />
      </section>

      <div className="-mt-2.5 flex flex-1 flex-col lg:mt-0 lg:items-center lg:justify-center lg:pr-10">
        <main className="flex-1 rounded-t-[24px] bg-background px-5 pt-7 pb-10 text-foreground shadow-[0_-10px_30px_-18px_rgba(40,14,4,0.6)] lg:w-110 lg:flex-none lg:rounded-[24px] lg:p-10 lg:shadow-[0_24px_48px_-24px_rgba(40,14,4,0.7)]">
          {step !== "email" && (
            <button
              type="button"
              onClick={() => goTo("email")}
              className="mb-4 hidden min-h-11 items-center gap-1 rounded-md text-[15px] font-semibold text-link focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none lg:-ml-1.5 lg:inline-flex lg:px-1.5"
            >
              <ChevronLeftIcon className="size-4.5" strokeWidth={2.2} />
              {backLabel}
            </button>
          )}

          {step === "email" && (
            <>
              <form onSubmit={onEmailSubmit}>
                <FieldGroup className="gap-3">
                  <Field data-invalid={Boolean(error) || undefined}>
                    <FieldLabel htmlFor="email">Email</FieldLabel>
                    <Input
                      id="email"
                      type="email"
                      required
                      autoComplete="email"
                      inputMode="email"
                      placeholder="ban@gmail.com"
                      value={email}
                      onChange={(event) => setEmail(event.target.value.trim())}
                      aria-invalid={Boolean(error) || undefined}
                      aria-describedby="email-hint"
                    />
                    <FieldDescription id="email-hint">
                      Mâm sẽ gửi mã xác nhận vào email này. Lần đầu dùng cũng
                      làm như vậy.
                    </FieldDescription>
                    {error && <ErrorText>{error}</ErrorText>}
                  </Field>
                  <SubmitButton pending={pending}>Tiếp tục</SubmitButton>
                </FieldGroup>
              </form>
              <TextAction onClick={() => goTo("password", "signin")}>
                Đăng nhập bằng mật khẩu
              </TextAction>
            </>
          )}

          {step === "code" && (
            <>
              <Heading>Kiểm tra email</Heading>
              <p className="mt-2 text-[15px] leading-normal text-muted-foreground">
                Mã xác nhận đã gửi tới{" "}
                <span className="font-semibold break-all text-foreground">
                  {email}
                </span>
              </p>
              <Field
                className="mt-6 gap-2.5"
                data-invalid={Boolean(error) || undefined}
              >
                <InputOTP
                  maxLength={CODE_LENGTH}
                  pattern={REGEXP_ONLY_DIGITS}
                  value={code}
                  onChange={(value) => {
                    setCode(value);
                    if (error) setError("");
                  }}
                  onComplete={onCodeComplete}
                  autoFocus
                  aria-label="Mã xác nhận 6 số"
                  containerClassName="w-full"
                >
                  <InputOTPGroup className="w-full gap-2 has-aria-invalid:ring-0">
                    {Array.from({ length: CODE_LENGTH }, (_, index) => (
                      <InputOTPSlot
                        key={index}
                        index={index}
                        aria-invalid={Boolean(error) || undefined}
                        className="h-15 flex-1 rounded-lg border bg-popover text-[26px] font-semibold text-foreground tabular-nums aria-invalid:border-2 aria-invalid:border-destructive data-[active=true]:border-2 data-[active=true]:border-foreground data-[active=true]:ring-0"
                      />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
                {pending && (
                  <FieldDescription className="flex items-center gap-2">
                    <Spinner />
                    Đang kiểm tra mã…
                  </FieldDescription>
                )}
                {error && <ErrorText>{error}</ErrorText>}
              </Field>
              {email.toLowerCase().endsWith("@gmail.com") && (
                <a
                  href="https://mail.google.com"
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "mt-4.5 w-full bg-popover font-medium",
                  )}
                >
                  <MailIcon data-icon="inline-start" />
                  Mở Gmail
                </a>
              )}
              <Separator className="mt-5.5" />
              <div className="mt-4 flex flex-col gap-1.5 text-sm text-muted-foreground">
                {secondsLeft > 0 ? (
                  <p>
                    Chưa nhận được? Gửi lại sau{" "}
                    <span className="font-semibold text-foreground tabular-nums">
                      {Math.floor(secondsLeft / 60)}:
                      {String(secondsLeft % 60).padStart(2, "0")}
                    </span>
                  </p>
                ) : (
                  <p>
                    Chưa nhận được?{" "}
                    <button
                      type="button"
                      onClick={() => run(sendCode)}
                      disabled={pending}
                      className="inline-flex min-h-11 items-center rounded-sm font-semibold text-link underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                      Gửi mã mới
                    </button>
                  </p>
                )}
                <p>Xem cả mục Spam hoặc Quảng cáo.</p>
              </div>
            </>
          )}

          {step === "password" && (
            <>
              <Heading>
                {mode === "signin"
                  ? "Đăng nhập bằng mật khẩu"
                  : "Tạo tài khoản bằng mật khẩu"}
              </Heading>
              <form onSubmit={onPasswordSubmit} className="mt-5.5">
                <FieldGroup className="gap-4">
                  <Field data-invalid={error === EMAIL_TAKEN || undefined}>
                    <FieldLabel htmlFor="email">Email</FieldLabel>
                    <Input
                      id="email"
                      type="email"
                      required
                      autoComplete="email"
                      inputMode="email"
                      placeholder="ban@gmail.com"
                      value={email}
                      onChange={(event) => setEmail(event.target.value.trim())}
                      aria-invalid={error === EMAIL_TAKEN || undefined}
                    />
                    {error === EMAIL_TAKEN && <ErrorText>{error}</ErrorText>}
                  </Field>
                  <Field data-invalid={passwordError || undefined}>
                    <FieldLabel htmlFor="password">Mật khẩu</FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        id="password"
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={mode === "signup" ? 8 : undefined}
                        autoComplete={
                          mode === "signup" ? "new-password" : "current-password"
                        }
                        autoFocus={Boolean(email)}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        aria-invalid={passwordError || undefined}
                        aria-describedby={
                          mode === "signup" ? "password-hint" : undefined
                        }
                      />
                      <InputGroupAddon align="inline-end">
                        <InputGroupButton
                          size="icon-sm"
                          className="size-11 text-muted-foreground [&_svg]:size-5"
                          onClick={() => setShowPassword((shown) => !shown)}
                          aria-label={
                            showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"
                          }
                          aria-pressed={showPassword}
                        >
                          {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                        </InputGroupButton>
                      </InputGroupAddon>
                    </InputGroup>
                    {mode === "signup" && (
                      <FieldDescription id="password-hint">
                        Ít nhất 8 ký tự. Mâm sẽ gửi mã vào email để xác nhận.
                      </FieldDescription>
                    )}
                    {passwordError && <ErrorText>{error}</ErrorText>}
                  </Field>
                  <SubmitButton pending={pending}>
                    {mode === "signin" ? "Đăng nhập" : "Tạo tài khoản"}
                  </SubmitButton>
                </FieldGroup>
              </form>
              <div className="mt-3 flex flex-col items-center">
                {mode === "signin" ? (
                  <>
                    <TextAction onClick={() => goTo("email")}>
                      Đăng nhập bằng mã
                    </TextAction>
                    <p className="text-[15px] text-muted-foreground">
                      Chưa có tài khoản?
                      <TextAction
                        inline
                        onClick={() => goTo("password", "signup")}
                      >
                        Tạo tài khoản
                      </TextAction>
                    </p>
                  </>
                ) : (
                  <p className="text-[15px] text-muted-foreground">
                    Đã có tài khoản?
                    <TextAction
                      inline
                      onClick={() => goTo("password", "signin")}
                    >
                      Đăng nhập
                    </TextAction>
                  </p>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return (
    <h1 className="font-heading text-[28px] leading-tight tracking-[-0.4px] text-balance">
      {children}
    </h1>
  );
}

function ErrorText({ children }: { children: ReactNode }) {
  return (
    <FieldError className="flex items-start gap-1.5 font-medium">
      <CircleAlertIcon className="mt-px size-4.5 shrink-0" aria-hidden="true" />
      {children}
    </FieldError>
  );
}

function SubmitButton({
  pending,
  children,
}: {
  pending: boolean;
  children: ReactNode;
}) {
  return (
    <Button type="submit" size="lg" disabled={pending} className="font-semibold">
      {pending && <Spinner data-icon="inline-start" />}
      {children}
    </Button>
  );
}

function TextAction({
  inline = false,
  onClick,
  children,
}: {
  inline?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button
      type="button"
      variant="link"
      size="lg"
      onClick={onClick}
      className={cn(
        "text-[15px]",
        inline ? "h-11 px-1.5" : "mx-auto mt-1.5 flex",
      )}
    >
      {children}
    </Button>
  );
}
