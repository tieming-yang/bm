"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { readAR, type AR } from "./data";
import { QueryKey } from "@/utils/query-keys";
import Loading from "../../loading";
import { useMultiTranslation } from "@/hooks/use-translation";
import ARViewer from "./components/ar-viewer";
import { getR2URL } from "../../../utils/get-r2-path";
import { requestARCamera, type PendingCameraRequest } from "@/lib/ar/camera";
import { preloadAREngine } from "@/lib/ar/session";
import { resolveARCollectionSelection } from "@/lib/ar/collections";
import { Card, CardContent } from "@/components/ui/card";
import { ContentState } from "@/components/ui/content-state";
import CollectionPicker from "./components/collection-picker";

type ExperienceStep = {
  number: string;
  title: string;
  description: string;
};

type ActiveViewerSession = {
  readonly id: number;
  readonly cameraRequest: PendingCameraRequest;
  readonly collection: AR;
};

export default function ClientARPage() {
  const { t } = useMultiTranslation(["ar", "bible-character"]);
  const experienceSteps =
    (t("ar.page.experience.steps", { returnObjects: true }) as ExperienceStep[]) ?? [];

  const [viewerSession, setViewerSession] = useState<ActiveViewerSession | null>(null);
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null);
  const startButtonRef = useRef<HTMLButtonElement>(null);
  const restoreStartFocus = useRef(false);
  const {
    data: arData,
    isLoading: isARDataLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: QueryKey.ar,
    queryFn: readAR,
  });

  const selectedCollection = resolveARCollectionSelection(arData ?? [], selectedCollectionId);
  const hasARCollection = selectedCollection !== null;
  useEffect(() => {
    if (!arData || viewerSession) return;
    const nextId = selectedCollection?.id ?? null;
    if (selectedCollectionId !== nextId) setSelectedCollectionId(nextId);
  }, [arData, selectedCollection?.id, selectedCollectionId, viewerSession]);

  useEffect(() => {
    if (!hasARCollection) return;
    void preloadAREngine().catch(() => {
      // Errors surface explicitly if loading still fails when the viewer starts.
    });
  }, [hasARCollection]);

  useEffect(() => () => viewerSession?.cameraRequest.cancel(), [viewerSession]);

  useEffect(() => {
    if (viewerSession || !restoreStartFocus.current) return;
    startButtonRef.current?.focus();
    restoreStartFocus.current = false;
  }, [viewerSession]);

  if (viewerSession) {
    return (
      <ARViewer
        key={viewerSession.id}
        arData={viewerSession.collection}
        targetURL={getR2URL(viewerSession.collection.targetsPath)}
        initialCameraRequest={viewerSession.cameraRequest}
        onExit={() => {
          viewerSession.cameraRequest.cancel();
          restoreStartFocus.current = true;
          setViewerSession(null);
        }}
      />
    );
  }

  if (isARDataLoading) return <Loading />;
  if (isError) {
    return (
      <ContentState
        kind="error"
        title={t("ar.page.loadError")}
        onRetry={() => {
          void refetch();
        }}
      />
    );
  }
  if (!arData?.length) {
    return <ContentState kind="empty" title={t("ar.page.empty")} />;
  }

  return (
    <div className="container relative flex flex-col px-4 pt-16 pb-[calc(var(--navigation-height)+2rem)] mx-auto min-h-svh gap-10">
      <section>
        <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-balance md:text-5xl">
          {t("ar.page.title")}
        </h1>
        <div className="py-10 text-center">
          <p className="italic text-md md:text-2xl text-primary-foreground-gradient">
            {t("ar.page.intro")}
          </p>
        </div>
      </section>

      <CollectionPicker
        collections={arData}
        selectedCollection={selectedCollection}
        onSelect={setSelectedCollectionId}
        startButtonRef={startButtonRef}
        onStart={() => {
          if (!selectedCollection) return;
          const cameraRequest = requestARCamera();
          setViewerSession((current) => ({
            id: (current?.id ?? 0) + 1,
            cameraRequest,
            collection: selectedCollection,
          }));
        }}
      />

        <section className="p-8 border shadow-xl rounded-3xl border-primary/15 bg-linear-to-r from-background/90 via-primary/5 to-background/70 shadow-primary/10 backdrop-blur">
          <div className="space-y-8">
            <div className="space-y-3">
              <p className="text-sm uppercase tracking-[0.4em] text-primary/70">
                {t("ar.page.experience.badge")}
              </p>
              <h2 className="text-3xl font-semibold text-balance">
                {t("ar.page.experience.title")}
              </h2>
              <p className="max-w-2xl text-muted-foreground">
                {t("ar.page.experience.description")}
              </p>
            </div>

            <ol className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
              {experienceSteps.map((step) => (
                <li key={step.number} className="list-none">
                  <Card className="h-full border-primary/15 bg-background/90 shadow-sm shadow-primary/10">
                    <CardContent className="flex flex-col h-full p-5 gap-4">
                      <div className="inline-flex items-center justify-center text-sm font-semibold h-11 w-11 rounded-2xl bg-primary/10 text-primary">
                        {step.number}
                      </div>
                      <div className="space-y-2">
                        <h3 className="text-lg font-semibold">{step.title}</h3>
                        <p className="text-sm leading-6 text-muted-foreground">
                          {step.description}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ol>
          </div>
        </section>
    </div>
  );
}
