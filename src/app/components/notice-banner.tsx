import type { Notice } from "@/app/lib/resort-types";

type NoticeBannerProps = {
    notice: Notice;
    className?: string;
};

const noticeToneClasses: Record<Notice["tone"], string> = {
    success: "ui-notice-success",
    error: "ui-notice-error",
    info: "ui-notice-info",
};

export function NoticeBanner({ notice, className = "" }: NoticeBannerProps) {
    return (
        <div
            className={`${className} rounded-2xl border px-4 py-3 text-sm ${noticeToneClasses[notice.tone]}`.trim()}
        >
            {notice.message}
        </div>
    );
}
