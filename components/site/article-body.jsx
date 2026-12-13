import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { slugify } from "@/lib/content/parse";
const text = (n) => (typeof n === "string" ? n : Array.isArray(n) ? n.map(text).join("") : n?.props ? text(n.props.children) : "");
// HTML brut interdit (comportement par défaut) ; liens externes en noopener ; ancres stables pour le sommaire.
export function ArticleBody({ md }) {
  const heading = (Tag) => function H({ children }) { return <Tag id={slugify(text(children))}>{children}</Tag>; };
  return (
    <div className="zl-article">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: heading("h2"), h3: heading("h3"),
          a: ({ href, children }) => (href?.startsWith("http") ? <a href={href} rel="noopener noreferrer" target="_blank">{children}</a> : <a href={href}>{children}</a>),
          table: ({ children }) => <div className="zl-table-wrap" tabIndex={0} role="region" aria-label="Tableau"><table>{children}</table></div>
        }}
      >{md}</ReactMarkdown>
    </div>
  );
}
