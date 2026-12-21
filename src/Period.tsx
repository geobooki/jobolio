import { useRef, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
} from "lucide-react";
import type { Item } from "./model";
const monthId = (year: number, index: number) =>
  year + "-" + String(index + 1).padStart(2, "0");
function display(date: string | undefined, en: boolean) {
  if (!date) return en ? "Select month" : "월 선택";
  const [year, m] = date.split("-").map(Number);
  return en
    ? new Date(year, m - 1).toLocaleString("en-US", {
        month: "short",
        year: "numeric",
      })
    : year + "년 " + m + "월";
}
export function duration(start: string, end: string, en: boolean) {
  if (!start || !end || end < start) return "";
  const num = (s: string) => +s.slice(0, 4) * 12 + +s.slice(5);
  const total = num(end) - num(start) + 1;
  const y = Math.floor(total / 12),
    m = total % 12;
  return [y ? y + (en ? " yr" : "년") : "", m ? m + (en ? " mo" : "개월") : ""]
    .filter(Boolean)
    .join(" ");
}
export function Period({
  item,
  en,
  change,
}: {
  item: Item;
  en: boolean;
  change: (v: Item) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const now = new Date(),
    thisYear = now.getFullYear(),
    today = monthId(thisYear, now.getMonth());
  const [year, Y] = useState(thisYear),
    [side, S] = useState(0),
    [from, A] = useState(""),
    [to, B] = useState(""),
    [ongoing, O] = useState(false);
  const t = (ko: string, eng: string) => (en ? eng : ko);
  const labels = [t("시작월", "Start month"), t("종료월", "End month")];
  function open(i: number) {
    A(item.start || "");
    B(item.end || "");
    O(!!item.ongoing);
    step(i, item.start || "", item.end || "");
    dialog.current?.showModal();
  }
  function step(i: number, start = from, end = to) {
    S(i);
    Y(Number(((i ? end : start) || start || end || today).slice(0, 4)));
  }
  function pick(date: string) {
    if (!side) {
      A(date);
      if (to && date > to) B("");
      if (ongoing && date > today) O(false);
      if (!ongoing || date > today) S(1);
    } else {
      B(date);
      O(false);
      if (!from) S(0);
    }
  }
  const last = ongoing ? today : to;
  const valid = from && last && from <= last;
  function commit(start: string, end: string, current: boolean) {
    change({ ...item, start, end, ongoing: current });
    dialog.current?.close();
  }
  function fields(inside: boolean) {
    const start = inside ? from : item.start,
      end = inside ? to : item.end,
      current = inside ? ongoing : item.ongoing;
    return (
      <div className="period-fields">
        {labels.map((name, i) => (
          <button
            type="button"
            key={i}
            aria-label={name}
            aria-haspopup={inside ? undefined : "dialog"}
            aria-pressed={inside ? side === i : undefined}
            onClick={() => (inside ? step(i) : open(i))}
          >
            <CalendarDays />
            <span>
              <small>{name}</small>
              {i && current
                ? t("현재", "Present")
                : display(i ? end : start, en)}
            </span>
          </button>
        ))}
      </div>
    );
  }
  return (
    <section className="period">
      <div className="bar">
        <b>{t("활동 기간", "Activity dates")}</b>
        <span>
          {duration(
            item.start || "",
            item.ongoing ? today : item.end || "",
            en,
          )}
        </span>
      </div>
      {fields(false)}
      <dialog
        ref={dialog}
        aria-label={t("활동 기간 선택", "Choose dates")}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className="month-panel">
          <div className="bar">
            <h3>{t("활동 기간 선택", "Choose dates")}</h3>
            <button
              type="button"
              aria-label={t("닫기", "Close")}
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          {fields(true)}
          <div className="year-row">
            <button
              type="button"
              disabled={year <= 1900}
              aria-label={t("이전 연도", "Previous year")}
              onClick={() => Y(year - 1)}
            >
              <ChevronLeft />
            </button>
            <select
              aria-label={t("연도", "Year")}
              value={year}
              onChange={(e) => Y(Number(e.target.value))}
            >
              {Array.from(
                { length: Math.max(thisYear + 10, year) - 1899 },
                (_, i) => 1900 + i,
              )
                .reverse()
                .map((y) => (
                  <option key={y} value={y}>
                    {en ? y : y + "년"}
                  </option>
                ))}
            </select>
            <button
              type="button"
              disabled={year >= thisYear + 10}
              aria-label={t("다음 연도", "Next year")}
              onClick={() => Y(year + 1)}
            >
              <ChevronRight />
            </button>
          </div>
          <div className="month-grid">
            {Array.from({ length: 12 }, (_, i) => {
              const date = monthId(year, i),
                active = date === from || date === last;
              return (
                <button
                  type="button"
                  key={i}
                  aria-label={display(date, en)}
                  aria-pressed={active}
                  disabled={!!side && !!from && date < from}
                  className={
                    active
                      ? "edge"
                      : from && last && date > from && date < last
                        ? "inside"
                        : ""
                  }
                  onClick={() => pick(date)}
                >
                  {en
                    ? new Date(year, i).toLocaleString("en-US", {
                        month: "short",
                      })
                    : i + 1 + "월"}
                  {date === today && <i />}
                </button>
              );
            })}
          </div>
          <div className="bar">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={ongoing}
                disabled={from > today}
                onChange={(e) => {
                  O(e.target.checked);
                  B("");
                  if (!e.target.checked) step(1, from, "");
                  else if (!from) S(0);
                }}
              />
              {t("현재 진행 중", "Currently active")}
            </label>
            <button
              type="button"
              disabled={!!side && from > today}
              onClick={() => {
                Y(thisYear);
                pick(today);
              }}
            >
              {t("이번 달", "This month")}
            </button>
          </div>
          <div aria-live="polite" className="duration">
            {valid
              ? t("총 ", "Total ") + duration(from, last, en)
              : labels[side] + t("을 선택해 주세요", " · choose a month")}
          </div>
          <div className="bar">
            <button type="button" onClick={() => commit("", "", false)}>
              {t("기간 삭제", "Clear dates")}
            </button>
            <button
              type="button"
              className="primary"
              disabled={!valid}
              onClick={() => commit(from, to, ongoing)}
            >
              <Check />
              {t("기간 적용", "Apply dates")}
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
