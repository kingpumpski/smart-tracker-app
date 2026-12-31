import { AuthForm } from "./auth-form";

export const instant = false;

export default async function AuthPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const { mode } = await searchParams;
  return <AuthForm initialMode={mode === "register" ? "register" : "login"} />;
}
