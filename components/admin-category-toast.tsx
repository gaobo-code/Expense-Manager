"use client";

import { useAdminLanguage } from "@/components/admin-language-provider";
import { AdminToast } from "@/components/admin-toast";

const copy = {
  zh: { title: "操作失败", message: "请检查中英文名称后重试。", close: "关闭通知" },
  en: { title: "Operation failed", message: "Check both names and try again.", close: "Close notification" },
} as const;

export function AdminCategoryToast() {
  const { language } = useAdminLanguage();
  const current = copy[language];
  return <AdminToast title={current.title} message={current.message} closeLabel={current.close} isError cleanupPath="/admin/categories" />;
}
