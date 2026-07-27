"use client";

import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { Input } from "@heroui/input";
import { Tabs, Tab } from "@heroui/tabs";
import { motion, AnimatePresence } from "framer-motion";
import { EyeIcon, EyeOffIcon, LogIn, Mail, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { GoogleIcon } from "@/components/icons";
import { createClient } from "@/lib/supabase/client";

type LoginStep = "initial" | "otp-verification";
type Message = { type: "success" | "error"; text: string } | null;

export default function AdminLoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const [loginStep, setLoginStep] = useState<LoginStep>("initial");
  const [message, setMessage] = useState<Message>(null);
  const [activeTab, setActiveTab] = useState<string>("google");

  const router = useRouter();

  const getRedirectUrl = async (userId: string): Promise<string> => {
    const supabase = createClient();
    const { data: storeMembers } = await supabase
      .from("store_members")
      .select("store_id")
      .eq("user_id", userId)
      .order("created_at", { ascending: true })
      .limit(1);

    if (!storeMembers?.length) return "/admin/buat-toko";

    const { data: store } = await supabase
      .from("stores")
      .select("slug")
      .eq("id", storeMembers[0].store_id)
      .single();

    return store ? `/admin/${store.slug}` : "/admin/buat-toko";
  };

  const handleRedirect = async (): Promise<boolean> => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const redirectUrl = await getRedirectUrl(user.id);
      router.replace(redirectUrl);
      return true;
    }
    return false;
  };

  useEffect(() => {
    handleRedirect().then((redirected) => {
      if (!redirected) setIsCheckingAuth(false);
    });
  }, [router]);

  // Password Login
  const handlePasswordLogin = async () => {
    if (!email || !password) {
      setMessage({ type: "error", text: "Email dan Password wajib diisi" });
      return;
    }

    try {
      setIsLoading(true);
      setMessage(null);
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      await handleRedirect();
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error.message || "Gagal login. Cek email/password Anda.",
      });
      setIsLoading(false);
    }
  };

  // Verify OTP
  const handleVerifyOTP = async () => {
    if (otpCode.length < 6) {
      setMessage({ type: "error", text: "Masukkan 6 digit kode OTP" });
      return;
    }

    try {
      setIsLoading(true);
      setMessage(null);
      const supabase = createClient();
      const { error } = await supabase.auth.verifyOtp({
        email,
        token: otpCode,
        type: "email",
      });
      if (error) throw error;
      await handleRedirect();
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error.message || "Kode OTP salah atau kedaluwarsa",
      });
      setIsLoading(false);
    }
  };

  // Google Login
  const handleGoogleLogin = async () => {
    try {
      setIsLoading(true);
      const supabase = createClient();
      await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${location.origin}/auth/callback`,
          queryParams: { access_type: "offline", prompt: "consent" },
        },
      });
    } catch (error: any) {
      setMessage({
        type: "error",
        text: error.message || "Gagal login dengan Google",
      });
      setIsLoading(false);
    }
  };

  if (isCheckingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <div className="flex flex-col items-center gap-4">
          <div className="border-primary h-12 w-12 animate-spin rounded-full border-4 border-t-transparent shadow-sm" />
          <div className="animate-pulse text-sm font-medium text-zinc-500">
            Menyiapkan akses aman...
          </div>
        </div>
      </div>
    );
  }

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-zinc-50/50 px-4">
      {/* Decorative background elements */}
      <div className="bg-primary/10 absolute -top-[10%] -left-[10%] h-[40%] w-[40%] rounded-full blur-[100px]" />
      <div className="absolute -right-[10%] -bottom-[10%] h-[40%] w-[40%] rounded-full bg-blue-400/10 blur-[100px]" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="z-10 w-full max-w-md"
      >
        <div className="mb-8 text-center">
          <div className="bg-primary/10 ring-primary/20 mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl shadow-sm ring-1">
            <ShieldCheck className="text-primary h-8 w-8" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
            Bouquet Admin
          </h1>
          <p className="mt-2 text-zinc-500">
            Masuk untuk mengelola bisnis buket Anda
          </p>
        </div>

        <Card className="glass-card shadow-primary/5 overflow-hidden border-none shadow-2xl">
          <CardBody className="p-0">
            <Tabs
              fullWidth
              size="lg"
              aria-label="Metode Log In"
              selectedKey={activeTab}
              onSelectionChange={(key) => setActiveTab(key as string)}
              classNames={{
                tabList: "bg-zinc-100/50 p-1 rounded-none",
                cursor: "bg-white shadow-sm",
                tab: "h-12",
                tabContent:
                  "font-semibold text-zinc-500 group-data-[selected=true]:text-primary",
              }}
            >
              <Tab
                key="google"
                title={
                  <div className="flex items-center gap-2">
                    <GoogleIcon className="h-4 w-4" />
                    <span>Google</span>
                  </div>
                }
              >
                <div className="space-y-6 p-6 pb-8">
                  <div className="text-center">
                    <h2 className="text-lg font-semibold text-zinc-800">
                      Metode Utama (SSO)
                    </h2>
                    <p className="mt-1 text-sm text-zinc-500">
                      Rekomendasi masuk dari perangkat utama Anda
                    </p>
                  </div>

                  <Button
                    size="lg"
                    className="h-14 w-full bg-zinc-900 font-semibold text-white shadow-lg shadow-zinc-200 transition-all hover:bg-zinc-800 active:scale-[0.98]"
                    isLoading={isLoading}
                    startContent={
                      !isLoading && <GoogleIcon className="h-5 w-5" />
                    }
                    onPress={handleGoogleLogin}
                  >
                    Lanjutkan dengan Google
                  </Button>
                </div>
              </Tab>

              <Tab
                key="email"
                title={
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    <span>Email & Password</span>
                  </div>
                }
              >
                <div className="space-y-4 p-6 pb-8">
                  <div className="mb-2 text-center">
                    <h2 className="text-lg font-semibold text-zinc-800">
                      Metode Alternatif
                    </h2>
                    <p className="mt-1 text-sm text-zinc-500">
                      Gunakan jika perangkat Anda tidak terhubung ke Google
                    </p>
                  </div>

                  <AnimatePresence mode="wait">
                    {loginStep === "initial" ? (
                      <motion.div
                        key="initial"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-4"
                      >
                        <Input
                          type="email"
                          label="Alamat Email"
                          placeholder="nama@toko.com"
                          value={email}
                          onValueChange={setEmail}
                          variant="bordered"
                          isDisabled={isLoading}
                          size="lg"
                        />

                        <Input
                          label="Kata Sandi"
                          placeholder="••••••••"
                          variant="bordered"
                          isDisabled={isLoading}
                          endContent={
                            <button
                              className="focus:outline-none"
                              type="button"
                              onClick={() => setIsVisible(!isVisible)}
                            >
                              {isVisible ? (
                                <EyeOffIcon className="text-xl text-zinc-400" />
                              ) : (
                                <EyeIcon className="text-xl text-zinc-400" />
                              )}
                            </button>
                          }
                          size="lg"
                          type={isVisible ? "text" : "password"}
                          value={password}
                          onValueChange={setPassword}
                        />

                        <Button
                          color="primary"
                          size="lg"
                          className="shadow-primary/20 h-12 w-full font-bold shadow-lg"
                          isLoading={isLoading}
                          onPress={handlePasswordLogin}
                          startContent={
                            !isLoading && <LogIn className="h-4 w-4" />
                          }
                        >
                          Masuk ke Dashboard
                        </Button>

                        <button
                          className="hover:text-primary w-full text-center text-xs font-medium text-zinc-400 hover:underline"
                          onClick={() =>
                            setMessage({
                              type: "success",
                              text: "Gunakan OTP untuk mereset password Anda.",
                            })
                          }
                        >
                          Lupa kata sandi?
                        </button>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="otp"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-4"
                      >
                        <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 text-center">
                          <p className="text-xs text-blue-600">
                            Kode 6-digit telah dikirim ke{" "}
                            <span className="font-bold underline">{email}</span>
                          </p>
                        </div>
                        <Input
                          type="text"
                          placeholder="000000"
                          maxLength={6}
                          value={otpCode}
                          onValueChange={setOtpCode}
                          variant="bordered"
                          classNames={{
                            inputWrapper:
                              "h-14 text-center border-zinc-200 focus-within:!border-primary bg-zinc-50/50",
                            input:
                              "text-2xl font-bold tracking-[0.5em] text-center",
                          }}
                          autoFocus
                          size="lg"
                        />
                        <Button
                          color="primary"
                          size="lg"
                          className="shadow-primary/20 h-12 w-full font-bold shadow-lg"
                          isLoading={isLoading}
                          onPress={handleVerifyOTP}
                        >
                          Verifikasi & Masuk
                        </Button>
                        <button
                          className="hover:text-primary w-full text-center text-xs font-medium text-zinc-400 transition-colors"
                          onClick={() => setLoginStep("initial")}
                        >
                          Gunakan Email Lain
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Tab>
            </Tabs>
          </CardBody>
        </Card>

        {/* Message */}
        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`mt-6 rounded-xl border p-4 text-sm font-medium shadow-sm ${
                message.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-6 w-6 items-center justify-center rounded-full ${
                    message.type === "success" ? "bg-emerald-200" : "bg-red-200"
                  }`}
                >
                  {message.type === "success" ? "✓" : "✕"}
                </div>
                {message.text}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="mt-8 text-center text-xs text-zinc-400">
          &copy; {new Date().getFullYear()} Bouquet Super App. All rights
          reserved.
        </p>
      </motion.div>
    </main>
  );
}
