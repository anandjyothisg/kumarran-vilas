// React Router 7 framework mode, used purely as a static-site generator:
// `ssr: false` means there is no server at runtime; `prerender` renders each
// listed page to real HTML at build time, and the browser then hydrates it.
import { pages } from './src/data/pages.js';

export default {
  appDirectory: 'src',
  ssr: false,
  // '/404' is the page served (with a real 404 status) for every unknown URL;
  // scripts/postbuild.mjs moves it to 404.html.
  prerender: [...pages.map((p) => p.path), '/404'],
};
