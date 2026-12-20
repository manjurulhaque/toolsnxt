# Page templates

Templates compose landmarks and content slots. App Router page modules retain route and metadata ownership. The root shell supplies header and footer. Each rendered page provides one primary main landmark, one page H1, and a useful target for the shell’s skip link.

| Template | Initial consumer and responsibility |
| --- | --- |
| HomePageTemplate | `/`. Own the main landmark and page heading, followed by the interactive directory and supporting content. |
| ToolDirectoryTemplate | The directory on `/`. Compose search and filter controls, saved tools, and category or results content. |
| CategoryPageTemplate | The grouped category sections on `/`. Render a named category, tool count, and tool collection. |
| ToolPageTemplate | Percentage Calculator. Compose breadcrumb, tool title, description, workspace, related tools, instructions, reference content, and FAQ when available. |
| SearchPageTemplate | The filtered results on `/`. Render a named result section, reset, and populated or empty content. |
| ContentPageTemplate | About. Compose page heading, optional introductory details, article sections, in-page navigation, and a supporting footer. |
| LegalPageTemplate | Privacy, Terms, Cookies, Disclaimer, and Contact. Reuse the article layout with publication dates, document highlights, section links, and legal navigation. |
| ErrorPageTemplate | `/offline`. Compose a recovery heading, description, actions, and optional recovery resources. Framework error and not-found pages can use the template when approved. |
| AccountPageTemplate and AdminPageTemplate | Defer until an approved feature supplies a consumer. |

## Tool page slots

The tool page begins with a breadcrumb where useful, the category and title, a concise description, and the workspace. Inputs, settings, actions, feedback, and results stay close to each other. Follow the workspace with related tools, instructions, reference content, and FAQs where they serve the task.

The workspace slot supports single-column calculators, separate input and result panels, and wide editors and previews. Templates may omit optional slots. Preserve custom layout where a tool benefits from it. Keep JSON-LD and metadata server-side, preserve the offline page’s indexing rules, and compare headings, canonicals, social metadata, and sitemap links before and after each template batch.

## Tool page pilot

[ToolPageTemplate](../../src/templates/tool-page-template.tsx) renders the primary main landmark, breadcrumbs, page H1, description, and a labeled workspace. The route can supply an icon, a header action, and an existing container width for the workspace. Related tools, instructions, reference content, and FAQ follow in that order when supplied. The root shell supplies the header, footer, and skip link.

[Percentage Calculator](../../src/app/percentage-calculator/page.tsx) retains its route, metadata, structured data, and article content. It passes the interactive calculator into the workspace and uses the existing related-tool registry. Its article keeps the existing headings and nests the benefits, limits, tips, and mistakes under their shared section heading. The educational disclaimer is a peer section. The complete tool page inherits the site theme, including the supporting area, breadcrumbs and related tools. All 58 tool pages share the homepage's semantic background role. Tool interface surfaces use the theme palette; output previews may retain a functional background.

The [production browser tests](../../tests/app/percentage-calculator.spec.ts) exercise calculator behavior, the skip target, breadcrumbs, heading order, FAQ, related links, keyboard navigation, and reflow. The [tool theme tests](../../tests/app/tool-theme.spec.ts) verify the homepage background, body background, workspace theme, and stored/system preference across the published registry.

## Content page pilot

[ContentPageTemplate](../../src/templates/content-page-template.tsx) renders one main landmark, one page H1, and a labeled article. A page supplies its intro, optional breadcrumbs and details, and sections with stable IDs, headings, and content. Pages with multiple sections get an ordered contents navigation from the same data. It appears above the article on narrow screens and beside it on desktop. Fragment links focus their target so keyboard navigation continues from the selected section.

The content template uses the shared site theme and semantic background, foreground, and type roles. Its content typography scope also applies to the recovery template, retaining the MDS heading hierarchy and monospace treatment for code and keyboard examples in either theme.

[About](../../src/app/about/page.tsx) supplies the existing publication dates, highlights, six article sections, and shared contact and legal links. Its App Router page still owns metadata and structured data. The repeated desktop legal navigation is represented by a single labeled navigation in the article footer at every width.

The [production browser tests](../../tests/app/about.spec.ts) exercise metadata, fragment links, contact navigation, headings, skip-link focus, and reflow.

## Legal page batch

[LegalPageTemplate](../../src/templates/legal-page-template.tsx) uses the shared content template for the heading, article, and responsive contents navigation. It adds publication details, document highlights, and a footer with contact links and the current document identified in the legal navigation. Each route supplies its own publication dates, document text, section IDs, metadata, and structured data.

Privacy, Terms, Cookies, Disclaimer, and Contact retain their existing section IDs. The mobile contents navigation provides the same sections as the desktop sidebar. Privacy and Cookies share the [application-owned storage inventory](../../src/lib/legal-storage.ts) and keep their native tables in labeled, keyboard-scrollable regions. Document highlights, policy panels, code and keyboard samples, links, notice colors, and the legal footer use the inherited MDS site palette.

The six legal-navigation pages, including About, use the maintained ISO last-modified date in [site configuration](../../src/lib/site.ts). Publication details display the exact date in a semantic `time` element, and the same date supplies the page's structured data and sitemap entry. Update the maintained date when these documents are revised. The original effective date remains separately visible.

The [production browser tests](../../tests/app/legal-pages.spec.ts) cover all five documents, including dates, fragment focus, responsive layout, native table headers, keyboard scrolling, and support links.

## Recovery page pilot

[ErrorPageTemplate](../../src/templates/error-page-template.tsx) supplies one main landmark and one H1. A route provides the recovery message, optional icon and actions, and any resources that help users continue. Recovery actions precede supporting links in keyboard order. The recovery page follows the selected site theme, including the primary and retry actions and all cached-tool cards. The [theme browser tests](../../tests/app/tool-theme.spec.ts) verify all seven secondary routes against the homepage for explicit light, dark, and system preferences.

The [offline route](../../src/app/offline/page.tsx) retains its indexing rules and the same 12 tool destinations in registry order. The directory and tool links request complete documents so the service worker can serve cached pages directly. Retry reloads the current browser URL. For an uncached navigation, the service worker still serves the offline document with a 503 at the requested URL.

The [production browser tests](../../tests/app/offline.spec.ts) cover metadata, cached tool order, keyboard navigation, mobile reflow, and service-worker recovery. They exercise an uncached request, a retry after reconnecting, and a cached tool launch without a connection.

## Homepage template pilot

[HomePageTemplate](../../src/templates/home-page-template.tsx) renders the homepage main landmark, introduction, and optional introduction details. The interactive tool directory follows the introduction. Platform guidance, FAQs, and popular links follow the directory. The App Router page owns the copy, metadata, structured data, and registry inputs.

The [existing directory](../../src/components/tool-search-directory.tsx) is a named landmark and remains a client component. It owns query and category state, display preferences, favorites, and visits. The pilot keeps the existing section order and content.

The [production browser tests](../../tests/app/homepage.spec.ts) exercise homepage content order, search, category filtering, favorites and history, the skip link, and narrow-width reflow.

## Discovery template batch

[ToolDirectoryTemplate](../../src/templates/tool-directory-template.tsx) composes the named directory, its controls, saved-tool content, and the grouped catalog or filtered results. [CategoryPageTemplate](../../src/templates/category-page-template.tsx) supplies the category heading and count around the existing tool grid. [SearchPageTemplate](../../src/templates/search-page-template.tsx) supplies a named results section, reset controls, and an empty state with optional suggested queries.

The [homepage directory](../../src/components/tool-search-directory.tsx) supplies the existing registry order, search results, favorites, and recent visits. A live status announces match counts. Clearing, resetting, or choosing a suggested query returns focus to the search field. This batch validates all three templates in the homepage directory and preserves its existing route and metadata. Dedicated discovery routes remain a later phase decision.

## Homepage redesign

The [homepage](../../src/app/page.tsx) uses the shared template and the site theme. The hero leads to the directory search and category filters. Popular tools sit next to the hero on desktop and stack below it on mobile. Featured tools and recently added tools appear above the categorized catalog in the directory's default view. Active searches and filters show their results in that space. The global search dialog and footer come from the shared shell.

Popular and Featured split the existing curated registry links in their original order. Recently added shows six releases from December 10, 2026, ordered by their introducing commits. The registry list can be updated as tools are released. Recently Visited continues to reflect local browser history.

## Directory and category migration

The primary navigation links directly to the [homepage directory](../../src/components/tool-search-directory.tsx). Its category index links to all 15 [category sections](../../src/templates/category-page-template.tsx) using their existing heading IDs. Each category heading receives keyboard focus when its fragment link is activated. The directory and the global search dialog share [category filters and suggested queries](../../src/components/tool-discovery-controls.tsx). Selecting a suggested query searches all categories and returns focus to the search field.

The registry supplies the category order, tool counts, and tool links. Dedicated directory, category, and search routes remain subject to approval. The registry currently has no populated subcategories.
