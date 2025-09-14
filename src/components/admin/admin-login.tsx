import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useRtl } from "@/lib/i18n-context";
import { useTranslations } from "next-intl";

interface AdminLoginProps {
  onLogin: (username: string, password: string) => void;
  isLoading?: boolean;
}

export function AdminLogin({ onLogin, isLoading = false }: AdminLoginProps) {
  const t = useTranslations("admin.login");
  const { isRtl } = useRtl();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() && password.trim()) {
      onLogin(username.trim(), password.trim());
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto" dir={isRtl ? "rtl" : "ltr"}>
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="username">{t("username")}</Label>
            <Input
              id="username"
              type="text"
              placeholder={t("usernamePlaceholder")}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isLoading}
              dir={isRtl ? "rtl" : "ltr"}
              className="mt-2"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">{t("password")}</Label>
            <Input
              id="password"
              type="password"
              placeholder={t("passwordPlaceholder")}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
              dir={isRtl ? "rtl" : "ltr"}
              className="mt-2"
            />
          </div>
          <Button
            type="submit"
            className="w-full cursor-pointer"
            disabled={!username.trim() || !password.trim() || isLoading}
          >
            {isLoading ? t("loggingIn") : t("loginButton")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
