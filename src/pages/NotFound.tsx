import { Link } from "react-router-dom";
import PageMeta from "@/components/common/PageMeta";

export default function NotFound() {
  return (
    <>
      <PageMeta title="页面未找到 — AI信息管理平台" description="" />
      <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-background">
        <div className="mx-auto w-full max-w-md text-center">
          <h1 className="mb-4 text-8xl font-bold text-primary/20">
            404
          </h1>

          <p className="mt-6 mb-8 text-base text-muted-foreground">
            页面可能已被删除或不存在，请检查网址是否正确。
          </p>

          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors shadow-md"
          >
            返回首页
          </Link>
        </div>
        <p className="absolute text-sm text-center text-muted-foreground/50 bottom-6 left-1/2 -translate-x-1/2">
          &copy; {new Date().getFullYear()} AI信息管理平台
        </p>
      </div>
    </>
  );
}
