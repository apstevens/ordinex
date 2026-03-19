import { Link } from "react-router-dom";

type Props = {
  items: { label: string; path?: string }[];
};

export default function Breadcrumbs({ items }: Props) {
  return (
    <div style={{ marginBottom: 20, fontSize: 14 }}>
      {items.map((item, index) => (
        <span key={index}>
          {item.path ? <Link to={item.path}>{item.label}</Link> : item.label}
          {index < items.length - 1 && " / "}
        </span>
      ))}
    </div>
  );
}
