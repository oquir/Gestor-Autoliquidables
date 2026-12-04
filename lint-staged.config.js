// Lo que corre el hook pre-commit (.husky/pre-commit): solo sobre los archivos del commit, porque el
// lint completo del monorepo tarda más de dos minutos. Lo que ESLint o Prettier arreglan solos
// vuelve al commit; un error que no se arregla solo lo detiene.
export default {
  '*.{ts,tsx,js,jsx,mjs,cjs}': ['eslint --fix --no-warn-ignored', 'prettier --write'],
  '*.{json,css,md,yaml,yml,html}': 'prettier --write --ignore-unknown',
}
