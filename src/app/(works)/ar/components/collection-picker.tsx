"use client";

import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { useId, type Ref } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import useTranslation from "@/hooks/use-translation";
import { cn } from "@/lib/utils";
import type { AR } from "../data";

type CollectionPickerProps = {
  collections: AR[];
  selectedCollection: AR | null;
  onSelect: (collectionId: string) => void;
  onStart: () => void;
  startButtonRef: Ref<HTMLButtonElement>;
};

export default function CollectionPicker({
  collections,
  selectedCollection,
  onSelect,
  onStart,
  startButtonRef,
}: CollectionPickerProps) {
  const { t, currentLanguage } = useTranslation("ar");
  const pickerId = useId();
  const isChinese = currentLanguage.startsWith("zh");

  const collectionTitle = (collection: AR) => {
    const number = /^collection-(\d+)$/i.exec(collection.title)?.[1];
    return number
      ? t("ar.page.collections.numberedTitle", { number: isChinese ? Number(number) : number.padStart(2, "0") })
      : collection.title;
  };
  const characterName = (item: AR["items"][number]) => isChinese ? item.titleZh || item.title : item.title;

  return (
    <section aria-labelledby={`${pickerId}-heading`} className="space-y-6">
      <div className="space-y-2">
        <h2 id={`${pickerId}-heading`} className="text-2xl font-semibold text-balance md:text-3xl">
          {t("ar.page.collections.title")}
        </h2>
        <p id={`${pickerId}-description`} className="text-sm text-muted-foreground md:text-base">
          {t("ar.page.collections.description")}
        </p>
      </div>

      <RadioGroup
        value={selectedCollection?.id ?? ""}
        onValueChange={onSelect}
        aria-labelledby={`${pickerId}-heading`}
        aria-describedby={`${pickerId}-description`}
        className="grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        {collections.map((collection, index) => {
          const selected = collection.id === selectedCollection?.id;
          const disabled = collection.items.length === 0;
          const radioId = `${pickerId}-${collection.id}`;
          const number = /^collection-(\d+)$/i.exec(collection.title)?.[1] ?? String(index + 1);
          const preview = collection.items.slice(0, 4).map(characterName).join(" · ");
          const remainingCount = collection.items.length - 4;

          return (
            <Card
              key={collection.id}
              className={cn(
                "relative rounded-3xl border-2 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-4 has-[:focus-visible]:ring-offset-background",
                selected ? "border-primary bg-primary/10" : "border-border bg-card",
                disabled ? "opacity-50" : "hover:border-primary/60",
              )}
            >
              <RadioGroupItem
                id={radioId}
                value={collection.id}
                disabled={disabled}
                aria-labelledby={`${radioId}-title ${radioId}-count`}
                aria-describedby={`${radioId}-preview`}
                className="sr-only"
              />
              <label htmlFor={radioId} className={cn("flex h-full flex-col gap-5 p-6", disabled ? "cursor-not-allowed" : "cursor-pointer")}>
                <div aria-hidden="true" className="flex items-start justify-between gap-4">
                  <span className={cn("font-display text-4xl leading-none", selected ? "text-primary" : "text-primary/50")}>
                    {number.padStart(2, "0")}
                  </span>
                  <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full border", selected ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/50")}>
                    {selected && <CheckIcon className="h-4 w-4" />}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span id={`${radioId}-title`} className="min-w-0 break-words text-xl font-semibold">
                    {collectionTitle(collection)}
                  </span>
                  <span id={`${radioId}-count`} className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                    {t("ar.page.collections.characterCount", { count: collection.items.length })}
                  </span>
                </div>
                <p id={`${radioId}-preview`} className="text-sm leading-6 text-muted-foreground wrap-anywhere">
                  {disabled ? t("ar.page.collections.unavailable") : preview}
                  {remainingCount > 0 && <> · {t("ar.page.collections.more", { count: remainingCount })}</>}
                </p>
              </label>
            </Card>
          );
        })}
      </RadioGroup>

      {selectedCollection && (
        <details key={selectedCollection.id} className="group rounded-3xl border border-border bg-card">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-3xl px-6 py-4 text-sm font-medium [&::-webkit-details-marker]:hidden">
            <span>{t("ar.page.collections.viewCharacters", { count: selectedCollection.items.length })}</span>
            <ChevronDownIcon aria-hidden="true" className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
          </summary>
          <ul aria-label={collectionTitle(selectedCollection)} className="flex flex-wrap gap-2 px-6 pb-6">
            {selectedCollection.items.map((item) => (
              <li key={item.modelId} className="max-w-full rounded-full border border-border bg-background/60 px-3 py-1.5 text-sm wrap-anywhere">
                {characterName(item)}
              </li>
            ))}
          </ul>
        </details>
      )}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <p role="status" className="text-sm text-muted-foreground">
          {selectedCollection
            ? t("ar.page.collections.selected", { collection: collectionTitle(selectedCollection) })
            : t("ar.page.collections.noneAvailable")}
        </p>
        <Button ref={startButtonRef} type="button" size="lg" className="w-full md:w-auto" disabled={!selectedCollection} onClick={onStart}>
          {t("ar.page.start")}
        </Button>
      </div>
    </section>
  );
}
