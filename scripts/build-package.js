const { copyFileSync, writeFileSync, existsSync } = require('fs');

// package.json + docs must live in the publish root (./build) for npm to pick them up
copyFileSync('package.json', 'build/package.json');
if (existsSync('README.md')) copyFileSync('README.md', 'build/README.md');
if (existsSync('LICENSE')) copyFileSync('LICENSE', 'build/LICENSE');

// mark each output dir with its module system so Node interprets .js files correctly
writeFileSync('build/esm/package.json', JSON.stringify({ type: 'module' }, null, 2));
writeFileSync('build/cjs/package.json', JSON.stringify({ type: 'commonjs' }, null, 2));
