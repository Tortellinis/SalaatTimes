const fs = require('fs');
const path = require('path');

const srcDir = __dirname;
const destDir = path.join(__dirname, 'dist');

const itemsToCopy = [
    'css',
    'html',
    'images',
    'js',
    'index.html',
    'manifest.json',
    'sw.js'
];

function copyRecursiveSync(src, dest) {
    const exists = fs.existsSync(src);
    const stats = exists && fs.statSync(src);
    const isDirectory = exists && stats.isDirectory();
    if (isDirectory) {
        if (!fs.existsSync(dest)) {
            fs.mkdirSync(dest, { recursive: true });
        }
        fs.readdirSync(src).forEach(function(childItemName) {
            copyRecursiveSync(path.join(src, childItemName), path.join(dest, childItemName));
        });
    } else if (exists) {
        fs.copyFileSync(src, dest);
    }
}

if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
}

itemsToCopy.forEach(item => {
    const srcPath = path.join(srcDir, item);
    const destPath = path.join(destDir, item);
    copyRecursiveSync(srcPath, destPath);
});

try {
    require('esbuild').buildSync({
        entryPoints: [path.join(srcDir, 'plugins.js')],
        bundle: true,
        outfile: path.join(destDir, 'js', 'capacitor-plugins.js'),
        minify: true
    });
    console.log('Capacitor plugins bundled successfully.');
} catch (e) {
    console.error('Failed to bundle capacitor plugins:', e);
}

console.log('Build completed. Web assets copied to dist/');
