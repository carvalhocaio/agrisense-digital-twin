import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { AgriTranslations } from "@/i18n/translations";

interface GuideDialogProps {
  t: AgriTranslations;
}

export function GuideDialog({ t }: GuideDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          {t.guideBtn}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>{t.guideTitle}</DialogTitle>
        <DialogDescription>{t.guideDesc}</DialogDescription>

        <div className="mt-4 space-y-3 text-xs leading-relaxed">
          <section className="border border-(--border) bg-(--surface) p-3">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-(--accent)">
              {t.guideGoalTitle}
            </h3>
            <p className="mt-1 text-(--text)">{t.guideGoalBody}</p>
          </section>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <section className="border border-(--border) bg-(--surface) p-3">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-(--matcha)">
                {t.guideRealTitle}
              </h3>
              <ul className="mt-1.5 space-y-1.5 text-(--dim)">
                {t.guideRealItems.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            </section>

            <section className="border border-(--border) bg-(--surface) p-3">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-(--water)">
                {t.guideTwinTitle}
              </h3>
              <ul className="mt-1.5 space-y-1.5 text-(--dim)">
                {t.guideTwinItems.map((item) => (
                  <li key={item}>· {item}</li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        <div className="mt-4 flex justify-end border-t border-dashed border-(--border) pt-3">
          <DialogClose asChild>
            <Button variant="accent" size="sm">
              {t.guideClose}
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
