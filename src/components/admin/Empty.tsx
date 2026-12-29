import { Icon, type IconName } from "@/components/Icon";

/** What a list says when there is nothing in it. */
export function Empty({ icon, title, children }: { icon: IconName; title: string; children?: React.ReactNode }) {
  return (
    <div className="empty">
      <Icon name={icon} size={34} />
      <strong>{title}</strong>
      {children ? <p>{children}</p> : null}
    </div>
  );
}
