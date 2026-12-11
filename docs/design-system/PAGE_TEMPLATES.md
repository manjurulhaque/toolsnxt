# Page templates

Templates compose landmarks and content slots. App Router page modules retain route and metadata ownership. The root shell supplies header and footer. Each rendered page provides one primary main landmark, one page H1, and a useful target for the shell’s skip link.

| Template | Initial consumer and responsibility |
| --- | --- |
| HomePageTemplate | `/`. Place site introduction, search, tool discovery, and platform content in a clear order. |
| ToolDirectoryTemplate | The directory on `/`. Compose search, categories, cards or rows, favorites, recents, and empty results. |
| CategoryPageTemplate | Existing category sections provide the initial validation content. Add a category route only after approval. |
| ToolPageTemplate | Percentage Calculator. Compose breadcrumb, tool title, description, workspace, related tools, instructions, reference content, and FAQ when available. |
| SearchPageTemplate | Start with the homepage’s search results as the content reference. A dedicated route needs approval. The search dialog retains its overlay behavior. |
| ContentPageTemplate | About or Contact. Support page heading, article sections, and applicable navigation or actions. |
| LegalPageTemplate | Privacy, Terms, Cookies, and Disclaimer. Reuse the existing legal layout and preserve content, dates, and metadata. |
| ErrorPageTemplate | Start with the offline page as a recovery-content reference. Validate framework error and not-found pages when their implementation is approved. |
| AccountPageTemplate and AdminPageTemplate | Defer until an approved feature supplies a consumer. |

## Tool page slots

The tool page begins with a breadcrumb where useful, the category and title, a concise description, and the workspace. Inputs, settings, actions, feedback, and results stay close to each other. Follow the workspace with related tools, instructions, reference content, and FAQs where they serve the task.

The workspace slot supports single-column calculators, separate input and result panels, and wide editors and previews. Templates may omit optional slots. Preserve custom layout where a tool benefits from it. Keep JSON-LD and metadata server-side, preserve the offline page’s indexing rules, and compare headings, canonicals, social metadata, and sitemap links before and after each template batch.

## Tool page pilot

[ToolPageTemplate](../../src/templates/tool-page-template.tsx) renders the primary main landmark, breadcrumbs, page H1, description, and a labeled workspace. The route can supply an icon, a header action, and an existing container width for the workspace. Related tools, instructions, reference content, and FAQ follow in that order when supplied. The root shell supplies the header, footer, and skip link.

[Percentage Calculator](../../src/app/percentage-calculator/page.tsx) retains its route, metadata, structured data, and article content. It passes the interactive calculator into the workspace and uses the existing related-tool registry. Its article keeps the existing headings and nests the benefits, limits, tips, and mistakes under their shared section heading. The educational disclaimer is a peer section. The supporting area uses the light MDS palette for text and links in existing article panels.

The [production browser tests](../../tests/app/percentage-calculator.spec.ts) exercise calculator behavior, the skip target, breadcrumbs, heading order, FAQ, related links, keyboard navigation, and reflow.
