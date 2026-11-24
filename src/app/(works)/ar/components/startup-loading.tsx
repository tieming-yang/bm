"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CameraIcon, CheckIcon, ScanLineIcon, UserRoundIcon } from "lucide-react";
import useTranslation from "@/hooks/use-translation";
import type { ARSessionStatus } from "@/lib/ar/session";

type StartupLoadingProps = {
  status: Extract<ARSessionStatus, "startingCamera" | "startingEngine">;
};

export default function StartupLoading({ status }: StartupLoadingProps) {
  const { t } = useTranslation("ar");
  const reducedMotion = useReducedMotion();
  const preparingRecognition = status === "startingEngine";

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex min-h-0 flex-col items-center justify-center gap-6 bg-linear-to-b from-black/80 via-black/55 to-black/75 px-5 pt-[calc(1rem+env(safe-area-inset-top,0px))] pb-[calc(6rem+env(safe-area-inset-bottom,0px))] text-center [@media(max-height:480px)]:gap-3">
      <div aria-hidden="true" className="relative aspect-square w-[min(14rem,32dvh)] shrink-0">
        <div className="absolute inset-4 rounded-full bg-primary/15 blur-2xl" />
        <div className="absolute inset-0 rounded-3xl border border-secondary/15 bg-white/[0.015]" />
        <div className="absolute -top-px -left-px h-7 w-7 rounded-tl-3xl border-t-2 border-l-2 border-secondary" />
        <div className="absolute -top-px -right-px h-7 w-7 rounded-tr-3xl border-t-2 border-r-2 border-secondary" />
        <div className="absolute -bottom-px -left-px h-7 w-7 rounded-bl-3xl border-b-2 border-l-2 border-secondary" />
        <div className="absolute -bottom-px -right-px h-7 w-7 rounded-br-3xl border-b-2 border-r-2 border-secondary" />

        <motion.div
          initial={false}
          animate={reducedMotion ? { y: 0, rotate: 0 } : { y: [2, -4, 2], rotate: [-4, -1, -4] }}
          transition={reducedMotion ? { duration: 0 } : { duration: 3, ease: "easeInOut", repeat: Infinity }}
          className="absolute inset-x-[20%] inset-y-[12%] flex flex-col items-center justify-center gap-3 rounded-2xl border border-primary/35 bg-linear-to-br from-primary/20 via-[#131313] to-secondary/10 shadow-[0_12px_30px_rgba(0,0,0,0.35)]"
        >
          <div className="flex h-[45%] aspect-square items-center justify-center rounded-full border border-primary/25 bg-primary/10">
            <UserRoundIcon className="h-3/5 w-3/5 text-primary" strokeWidth={1.25} />
          </div>
          <div className="h-1 w-1/2 rounded-full bg-secondary/50" />
          <div className="h-1 w-1/3 rounded-full bg-primary/30" />
        </motion.div>

        <div className="absolute inset-3 overflow-hidden rounded-2xl">
          <motion.div
            initial={false}
            animate={reducedMotion ? { y: "48%", opacity: 0.7 } : { y: ["8%", "85%", "8%"], opacity: [0.35, 0.9, 0.35] }}
            transition={reducedMotion ? { duration: 0 } : { duration: 2.8, ease: "easeInOut", repeat: Infinity }}
            className="absolute inset-0"
          >
            <div className="h-px bg-linear-to-r from-transparent via-primary to-transparent shadow-[0_0_12px_2px_rgba(152,166,138,0.5)]" />
          </motion.div>
        </div>
      </div>

      <div className="max-w-xs space-y-2" role="status" aria-live="polite" aria-atomic="true">
        <h2 className="text-xl font-semibold text-white sm:text-2xl">{t(`ar.viewer.status.${status}`)}</h2>
        <p className="text-sm leading-relaxed text-white/65">
          {t(`ar.viewer.startup.${preparingRecognition ? "recognitionHint" : "cameraHint"}`)}
        </p>
      </div>

      <div aria-hidden="true" className="flex flex-wrap items-center justify-center gap-3 text-xs [@media(max-height:360px)]:hidden">
        <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 ${preparingRecognition ? "border-primary/25 text-primary" : "border-secondary/30 bg-secondary/10 text-secondary"}`}>
          {preparingRecognition ? <CheckIcon className="h-3.5 w-3.5" /> : <CameraIcon className="h-3.5 w-3.5" />}
          {t("ar.viewer.startup.cameraStep")}
        </span>
        <span className="h-px w-4 bg-white/20" />
        <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 ${preparingRecognition ? "border-secondary/30 bg-secondary/10 text-secondary" : "border-white/10 text-white/40"}`}>
          <ScanLineIcon className="h-3.5 w-3.5" />
          {t("ar.viewer.startup.recognitionStep")}
        </span>
      </div>
    </div>
  );
}
