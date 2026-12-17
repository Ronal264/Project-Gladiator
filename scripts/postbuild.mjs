// GitHub Pages has no server rewrite rules. A 404.html copy of index.html
// lets deep links such as /Project-Gladiator/merge-pdf load the app.
import { copyFileSync, writeFileSync } from 'node:fs'

copyFileSync('dist/index.html', 'dist/404.html')
writeFileSync('dist/.nojekyll', '')
