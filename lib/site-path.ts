// GitHub Pages serves the site from /portfolio-website, so plain links and images need the prefix.
export const sitePath = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
export const projectPath = (id: string) => sitePath(`/works/?project=${encodeURIComponent(id)}`);
