const fs = require('node:fs')
const path = require('node:path')
const root = path.join(__dirname, '..')
function icon(name) {
  return fs.readFileSync(path.join(root, 'assets', name + '.svg'), 'utf8')
}
require('esbuild').buildSync({
  entryPoints: [path.join(__dirname, 'studio.js')],
  outfile: path.join(root, 'assets', 'studio.js'),
  bundle: true, minify: true, format: 'iife', target: 'es2020',
  define: {
    LOGOS: JSON.stringify([
      icon('java').replaceAll('#0074BD','#62bcff'),
      icon('spring').replace('#77bc1f','#80f452'),
      icon('amazonwebservices').replace('#252f3e','#ffffff'),
      icon('docker')
    ])
  }
})
