// Lo que revisa el hook commit-msg (.husky/commit-msg): el encabezado va como tipo(alcance): mensaje,
// con el tipo en minúsculas (feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert).
// Los merges no se revisan.
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Los mensajes van en español y pueden empezar con un nombre propio o un archivo.
    'subject-case': [0],
    'header-max-length': [2, 'always', 100],
  },
}
