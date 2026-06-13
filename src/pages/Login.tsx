import { LocalLoginPanel } from "@/components/auth/LocalLoginPanel";

const login_config = {
  title: 'AI信息管理平台',
  desc: '智能流笔记 - 你只管记录,我负责管理',
  privacyPolicyUrl: import.meta.env.VITE_PRIVACY_POLICY_URL,
  userPolicyUrl: import.meta.env.VITE_USER_POLICY_URL,
  showPolicy: import.meta.env.VITE_SHOW_POLICY,
  policyPrefix: import.meta.env.VITE_POLICY_PREFIX,
};

export default function Login() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      {/* Decorative background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-secondary/30 blur-3xl" />
      </div>
      <div className="relative w-full max-w-md px-4">
        <LocalLoginPanel {...login_config} />
      </div>
    </div>
  );
}
