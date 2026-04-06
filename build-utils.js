#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const command = process.argv[2];
const args = process.argv.slice(3);

function copyFile(src, dest) {
    try {
        // Ensure destination directory exists
        const dir = path.dirname(dest);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        fs.copyFileSync(src, dest);
        console.log(`Copied: ${src} -> ${dest}`);
    } catch (err) {
        console.error(`Error copying ${src} to ${dest}:`, err.message);
        // Don't throw - continue with next file
    }
}

function copyFiles(sources, dest) {
    for (const src of sources) {
        if (fs.existsSync(src)) {
            copyFile(src, path.join(dest, path.basename(src)));
        }
    }
}

function copyDir(src, dest) {
    try {
        if (!fs.existsSync(dest)) {
            fs.mkdirSync(dest, { recursive: true });
        }
        
        const files = fs.readdirSync(src);
        files.forEach(file => {
            const srcPath = path.join(src, file);
            const destPath = path.join(dest, file);
            
            if (fs.statSync(srcPath).isDirectory()) {
                copyDir(srcPath, destPath);
            } else {
                fs.copyFileSync(srcPath, destPath);
            }
        });
        console.log(`Copied directory: ${src} -> ${dest}`);
    } catch (err) {
        console.error(`Error copying directory ${src}:`, err.message);
    }
}

function removeDir(dir) {
    try {
        if (fs.existsSync(dir)) {
            fs.rmSync(dir, { recursive: true, force: true });
            console.log(`Removed: ${dir}`);
        }
    } catch (err) {
        console.error(`Error removing ${dir}:`, err.message);
    }
}

function ensureDir(dir) {
    try {
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
            console.log(`Created directory: ${dir}`);
        }
    } catch (err) {
        console.error(`Error creating ${dir}:`, err.message);
    }
}

switch (command) {
    case 'copy-files':
        copyFiles(args.slice(0, -1), args[args.length - 1]);
        break;
    case 'copy-dir':
        copyDir(args[0], args[1]);
        break;
    case 'remove-dir':
        removeDir(args[0]);
        break;
    case 'ensure-dir':
        ensureDir(args[0]);
        break;
    default:
        console.error(`Unknown command: ${command}`);
        process.exit(1);
}
