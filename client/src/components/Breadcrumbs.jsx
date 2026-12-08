import { Link } from 'react-router';

/**
 * Visible breadcrumb trail. The last item is the current page (no link).
 * The same trail is emitted as BreadcrumbList JSON-LD by each route's meta.
 *
 * @param {{ trail: {name: string, path: string | null}[], className?: string }} props
 */
const Breadcrumbs = ({ trail, className = '' }) => (
  <nav aria-label="Breadcrumb" className={className}>
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[#6f5240]">
      {trail.map((item, i) => {
        const last = i === trail.length - 1;
        return (
          <li key={item.name} className="flex items-center gap-x-2 min-w-0">
            {last || !item.path ? (
              <span className="font-semibold text-[#4a1610] truncate max-w-[60vw]" aria-current="page">{item.name}</span>
            ) : (
              <>
                <Link to={item.path} className="hover:text-[#4a1610] hover:underline underline-offset-4 transition-colors">{item.name}</Link>
                <span aria-hidden="true">/</span>
              </>
            )}
          </li>
        );
      })}
    </ol>
  </nav>
);

export default Breadcrumbs;
