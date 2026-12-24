# blog.shipo.sh

The Shipo blog: Astro, Markdown, French at `/` and English at `/en/`.

Write an article: `content/fr/<address>.md` (and `content/en/<address>.md`), with `title`, `description`, `date`, `scene` (a painting of `src/assets/scenes`) and `twin` (the other language's file name).

    pnpm install
    pnpm dev      # http://localhost:4321
    pnpm build    # stops on a broken link or a missing twin
