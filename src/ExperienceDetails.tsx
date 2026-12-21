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
    </>
  );
}
