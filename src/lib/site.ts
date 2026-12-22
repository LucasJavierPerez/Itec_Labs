/** True in the static build (GitHub Pages), where server functions do not exist */
export const IS_STATIC_SITE = import.meta.env.VITE_STATIC_SITE === "true";

/** URL of a file in `public/`, which may be served from a subfolder */
export const publicUrl = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
