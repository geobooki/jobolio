import type { Item } from "./model";
export function ExperienceDetails({
  item,
  en,
  change,
}: {
  item: Item;
  en: boolean;
  change: (x: Item) => void;
}) {
  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        <label>
          {en ? "Company, school or organization" : "회사 · 학교 · 단체명"}
          <input
            value={item.organization ?? ""}
            onChange={(e) => change({ ...item, organization: e.target.value })}
          />
        </label>
        <label>
          {en ? "Role or responsibilities" : "직책 · 담당 업무"}
          <input
            value={item.position ?? ""}
            onChange={(e) => change({ ...item, position: e.target.value })}
          />
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label>
          {en ? "Start month" : "시작월"}
          <input
            type="month"
            pattern="[0-9]{4}-(0[1-9]|1[0-2])"
            placeholder="YYYY-MM"
            required={!!item.end || item.ongoing}
            value={item.start ?? ""}
            onChange={(e) => change({ ...item, start: e.target.value })}
          />
        </label>
        <label>
          {en ? "End month" : "종료월"}
          <input
            type="month"
            pattern="[0-9]{4}-(0[1-9]|1[0-2])"
            placeholder="YYYY-MM"
            disabled={item.ongoing}
            min={item.start || undefined}
            required={!!item.start && !item.ongoing}
            value={item.end ?? ""}
            onChange={(e) => change({ ...item, end: e.target.value })}
          />
        </label>
      </div>
      <label className="flex gap-2 items-center">
        <input
          type="checkbox"
          checked={!!item.ongoing}
          onChange={(e) =>
            change({ ...item, ongoing: e.target.checked, end: "" })
          }
        />
        {en ? "Currently active" : "현재 진행 중"}
      </label>
      {item.start && item.end && item.start > item.end && (
        <p role="alert">
          {en
            ? "End month must be on or after the start month."
            : "종료월은 시작월과 같거나 그 이후여야 해요."}
        </p>
      )}
    </>
  );
}
