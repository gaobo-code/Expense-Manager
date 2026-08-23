"use client";

import { useAdminLanguage } from "@/components/admin-language-provider";
import { AdminToast } from "@/components/admin-toast";

type NoticeToastKind = "image-error" | "error" | "created" | "updated";

const copy = {
  zh: {
    "image-error": { title: "图片上传失败", message: "缩略图格式不支持或超过 2MB，请重新选择。" },
    error: { title: "操作失败", message: "请检查输入内容后重试。" },
    created: { title: "添加成功", message: "提示已添加。" },
    updated: { title: "修改成功", message: "提示已修改。" },
    close: "关闭通知",
  },
  en: {
    "image-error": { title: "Image upload failed", message: "The image format is unsupported or the file exceeds 2 MB." },
    error: { title: "Operation failed", message: "Check the content and try again." },
    created: { title: "Added successfully", message: "Notice added." },
    updated: { title: "Updated successfully", message: "Notice updated." },
    close: "Close notification",
  },
} as const;

export function AdminNoticeToast({ kind }: { kind: NoticeToastKind }) {
  const { language } = useAdminLanguage();
  const isError = kind === "image-error" || kind === "error";
  const current = copy[language];
  return <AdminToast title={current[kind].title} message={current[kind].message} closeLabel={current.close} isError={isError} cleanupPath="/admin/notices" />;
}
