import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import { useSettings } from "@/contexts/SettingsContext";

const Login = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [isRecoveryMode, setIsRecoveryMode] = useState(() =>
    window.location.hash.includes("type=recovery")
  );
  const [confirmPassword, setConfirmPassword] = useState("");
  const { signIn, signUp, requestPasswordReset, updatePassword } = useAuth();
  const navigate = useNavigate();
  const { t } = useSettings();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (isRecoveryMode) {
      if (password !== confirmPassword) {
        toast.error(t("auth.passwordsDoNotMatch"));
        setIsLoading(false);
        return;
      }

      const { error } = await updatePassword(password);
      if (error) {
        toast.error(error.message);
      } else {
        toast.success(t("auth.passwordUpdated"));
        setIsRecoveryMode(false);
        setPassword("");
        setConfirmPassword("");
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    } else if (isForgotPassword) {
      const { error } = await requestPasswordReset(email);
      if (error) {
        toast.error(error.message);
      } else {
        toast.success(t("auth.resetEmailSent"));
      }
    } else if (isSignUp) {
      const { error } = await signUp(email, password, fullName);
      if (error) {
        toast.error(error.message);
      } else {
        toast.success(t("auth.confirmEmail"));
      }
    } else {
      const { error } = await signIn(email, password);
      if (error) {
        toast.error(error.message);
      } else {
        toast.success(t("auth.welcomeBack"));
        navigate("/dashboard");
      }
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-16 min-h-screen flex">
        {/* Left panel */}
        <div className="hidden lg:flex flex-1 bg-primary relative overflow-hidden items-center justify-center p-12">
          <div className="absolute inset-0 opacity-20">
            <img
              src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=1000&fit=crop"
              alt=""
              className="w-full h-full object-cover"
            />
          </div>
          <div className="relative z-10 max-w-md">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <p className="text-primary-foreground/60 text-sm font-medium mb-4 tracking-wider uppercase">CheeseCake</p>
              <h1 className="font-heading text-4xl font-bold text-primary-foreground leading-tight mb-4">
                Your Personal
                <br />
                <span className="text-teal">Digital Concierge.</span>
              </h1>
              <p className="text-primary-foreground/60 leading-relaxed">
                Experience the future of travel planning with AI-powered itineraries, smart hotel recommendations, and real-time budget tracking.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.7 }}
              className="mt-10 w-48 h-80 bg-foreground/20 rounded-3xl border-2 border-primary-foreground/10 overflow-hidden mx-auto"
            >
              <img
                src="https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=300&h=500&fit=crop"
                alt="App preview"
                className="w-full h-full object-cover"
              />
            </motion.div>
          </div>
        </div>

        {/* Right panel */}
        <div className="flex-1 flex items-center justify-center p-8">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-sm"
          >
            <h2 className="font-heading text-2xl font-bold text-foreground mb-2">
              {isRecoveryMode
                ? t("auth.setNewPassword")
                : isForgotPassword
                  ? t("auth.forgotPasswordTitle")
                  : isSignUp
                    ? t("auth.createAccount")
                    : t("auth.loginTitle")}
            </h2>
            <p className="text-muted-foreground text-sm mb-8">
              {isRecoveryMode
                ? t("auth.setNewPasswordSubtitle")
                : isForgotPassword
                  ? t("auth.forgotPasswordSubtitle")
                  : isSignUp
                    ? t("auth.signupSubtitle")
                    : t("auth.loginSubtitle")}
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              {isSignUp && !isForgotPassword && !isRecoveryMode && (
                <div className="space-y-2">
                  <Label htmlFor="fullName" className="text-sm font-medium text-foreground">{t("auth.fullName")}</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="fullName"
                      type="text"
                      placeholder={t("auth.fullNamePlaceholder")}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="pl-10 h-11 rounded-xl bg-muted/50 border-border"
                      required
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium text-foreground">{t("auth.email")}</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder={t("auth.emailPlaceholder")}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 h-11 rounded-xl bg-muted/50 border-border"
                    required
                    disabled={isRecoveryMode}
                  />
                </div>
              </div>

              {!isForgotPassword && (
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium text-foreground">{t("auth.password")}</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder={t("auth.passwordPlaceholder")}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10 h-11 rounded-xl bg-muted/50 border-border"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <Eye className="w-4 h-4 text-muted-foreground" />
                    )}
                  </button>
                </div>
              </div>
              )}

              {isRecoveryMode && (
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-sm font-medium text-foreground">{t("auth.confirmPassword")}</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="confirmPassword"
                      type={showPassword ? "text" : "password"}
                      placeholder={t("auth.confirmPasswordPlaceholder")}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="pl-10 h-11 rounded-xl bg-muted/50 border-border"
                      required
                      minLength={6}
                    />
                  </div>
                </div>
              )}

              {!isSignUp && !isForgotPassword && !isRecoveryMode && (
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                    <input type="checkbox" className="rounded border-border" />
                    {t("auth.rememberMe")}
                  </label>
                  <button
                    type="button"
                    className="text-sm text-teal hover:underline"
                    onClick={() => {
                      setIsForgotPassword(true);
                      setPassword("");
                    }}
                  >
                    {t("auth.forgotPassword")}
                  </button>
                </div>
              )}

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-primary text-primary-foreground h-11 rounded-xl text-sm font-medium"
              >
                {isLoading
                  ? t("common.pleaseWait")
                  : isRecoveryMode
                    ? t("auth.updatePassword")
                    : isForgotPassword
                      ? t("auth.sendResetLink")
                      : isSignUp
                        ? t("nav.signup")
                        : t("auth.signIn")}
              </Button>
            </form>

            {!isRecoveryMode && (
              <p className="text-center text-sm text-muted-foreground mt-8">
                {isForgotPassword ? t("auth.rememberedPassword") : isSignUp ? t("auth.alreadyHaveAccount") : t("auth.noAccount")}{" "}
                <button
                  onClick={() => {
                    if (isForgotPassword) {
                      setIsForgotPassword(false);
                      return;
                    }
                    setIsSignUp(!isSignUp);
                  }}
                  className="text-teal font-medium hover:underline"
                >
                  {isForgotPassword ? t("auth.backToSignIn") : isSignUp ? t("auth.signIn") : t("nav.signup")}
                </button>
              </p>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Login;
