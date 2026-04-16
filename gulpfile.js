const { src, dest, parallel } = require('gulp');

function copyIconsToIcons() {
	return src('icons/**/*.svg').pipe(dest('dist/icons/'));
}

function copyIconsToNodes() {
	return src('nodes/**/*.svg').pipe(dest('dist/nodes/'));
}

exports['build:icons'] = parallel(copyIconsToIcons, copyIconsToNodes);
