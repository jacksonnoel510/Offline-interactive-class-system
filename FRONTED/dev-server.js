#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const BUILD_DIR = 'build';
const DEPLOY_DIR = 'libs';
const LIBJITSIMEET_DIR = 'node_modules/lib-jitsi-meet';
const OLM_DIR = 'node_modules/@matrix-org/olm';
const TF_WASM_DIR = 'node_modules/@tensorflow/tfjs-backend-wasm/dist/';
const RNNOISE_WASM_DIR = 'node_modules/@jitsi/rnnoise-wasm/dist';
const EXCALIDRAW_DIR = 'node_modules/@jitsi/excalidraw/dist/excalidraw-assets';
const EXCALIDRAW_DIR_DEV = 'node_modules/@jitsi/excalidraw/dist/excalidraw-assets-dev';
const TFLITE_WASM = 'react/features/stream-effects/virtual-background/vendor/tflite';
const MEET_MODELS_DIR = 'react/features/stream-effects/virtual-background/vendor/models';
const FACE_MODELS_DIR = 'node_modules/@vladmandic/human-models/models';
const STYLES_BUNDLE = 'css/all.bundle.css';
const STYLES_DESTINATION = 'css/all.css';
const STYLES_MAIN = 'css/main.scss';

// Helper functions
function copyFile(src, dest) {
    try {
        const dir = path.dirname(dest);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        fs.copyFileSync(src, dest);
        console.log(`✓ Copied: ${src}`);
    } catch (err) {
        if (!err.message.includes('ENOENT')) {
            console.error(`✗ Error copying ${src}:`, err.message);
        }
    }
}

function copyFilesInDir(dir, dest, ext) {
    try {
        if (!fs.existsSync(dir)) {
            console.warn(`⚠ Directory not found: ${dir}`);
            return;
        }
        
        if (!fs.existsSync(dest)) {
            fs.mkdirSync(dest, { recursive: true });
        }
        
        const files = fs.readdirSync(dir);
        const matching = files.filter(f => !ext || f.endsWith(ext));
        
        if (matching.length === 0) {
            console.warn(`⚠ No files matching ${ext || '*'} in: ${dir}`);
            return;
        }
        
        matching.forEach(file => {
            const srcFile = path.join(dir, file);
            if (fs.statSync(srcFile).isFile()) {
                const destFile = path.join(dest, file);
                fs.copyFileSync(srcFile, destFile);
                console.log(`✓ Copied: ${file}`);
            }
        });
    } catch (err) {
        console.error(`✗ Error copying files from ${dir}:`, err.message);
    }
}

function copyDir(src, dest) {
    try {
        if (!fs.existsSync(src)) {
            console.warn(`⚠ Directory not found: ${src}`);
            return;
        }
        
        if (!fs.existsSync(dest)) {
            fs.mkdirSync(dest, { recursive: true });
        }
        
        const copy = (src, dest) => {
            const files = fs.readdirSync(src);
            files.forEach(file => {
                const srcPath = path.join(src, file);
                const destPath = path.join(dest, file);
                const stat = fs.statSync(srcPath);
                
                if (stat.isDirectory()) {
                    if (!fs.existsSync(destPath)) {
                        fs.mkdirSync(destPath, { recursive: true });
                    }
                    copy(srcPath, destPath);
                } else {
                    fs.copyFileSync(srcPath, destPath);
                }
            });
        };
        
        copy(src, dest);
        console.log(`✓ Copied directory: ${src}`);
    } catch (err) {
        console.error(`✗ Error copying directory ${src}:`, err.message);
    }
}

function removeDir(dir) {
    try {
        if (fs.existsSync(dir)) {
            fs.rmSync(dir, { recursive: true, force: true });
            console.log(`✓ Removed: ${dir}`);
        }
    } catch (err) {
        console.error(`✗ Error removing ${dir}:`, err.message);
    }
}

function ensureDir(dir) {
    try {
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
            console.log(`✓ Created directory: ${dir}`);
        }
    } catch (err) {
        console.error(`✗ Error creating ${dir}:`, err.message);
    }
}

function runCommand(cmd, args, desc) {
    console.log(`⏳ ${desc}...`);
    const result = spawnSync(cmd, args, { 
        stdio: 'inherit',
        shell: process.platform === 'win32'
    });
    
    if (result.error) {
        console.error(`✗ Error: ${desc} failed:`, result.error.message);
        return false;
    }
    
    if (result.status !== 0) {
        console.error(`✗ ${desc} failed with status ${result.status}`);
        return false;
    }
    
    console.log(`✓ ${desc} completed`);
    return true;
}

// Main execution
async function main() {
    console.log('🚀 Setting up development environment...\n');
    
    // Deploy initialization
    console.log('📁 Initializing deploy directory...');
    removeDir(DEPLOY_DIR);
    ensureDir(DEPLOY_DIR);
    
    // Deploy CSS
    console.log('\n📝 Building CSS...');
    const sassCmd = process.platform === 'win32'
        ? '.\\node_modules\\.bin\\sass.cmd'
        : './node_modules/.bin/sass';
    
    if (!runCommand(sassCmd, [STYLES_MAIN, STYLES_BUNDLE], 'SASS compilation')) {
        console.warn('⚠ SASS compilation failed, continuing...');
    }
    
    // Minify CSS with cleancss if available
    if (fs.existsSync(STYLES_BUNDLE)) {
        const cleancssCmd = process.platform === 'win32'
            ? '.\\node_modules\\.bin\\cleancss.cmd'
            : './node_modules/.bin/cleancss';
        
        if (fs.existsSync(cleancssCmd) || fs.existsSync(cleancssCmd.replace('.cmd', ''))) {
            const cleancssArgs = ['--skip-rebase', STYLES_BUNDLE, '-o', STYLES_DESTINATION];
            if (runCommand(cleancssCmd, cleancssArgs, 'CSS minification')) {
                // Clean up bundle after minification
                try {
                    fs.unlinkSync(STYLES_BUNDLE);
                    console.log(`✓ CSS minified and optimized`);
                } catch (e) {
                    console.warn(`⚠ Could not delete bundle file: ${e.message}`);
                }
            }
        } else {
            // Fallback: just copy the compiled CSS if cleancss is not available
            try {
                fs.copyFileSync(STYLES_BUNDLE, STYLES_DESTINATION);
                fs.unlinkSync(STYLES_BUNDLE);
                console.log(`✓ CSS compiled (cleancss not available, using as-is)`);
            } catch (e) {
                console.error(`✗ Error processing CSS: ${e.message}`);
            }
        }
    } else {
        console.warn('⚠ CSS compilation did not produce output');
    }
    
    // Deploy rnnoise binary
    console.log('\n📦 Deploying rnnoise...');
    copyFilesInDir(RNNOISE_WASM_DIR, DEPLOY_DIR, '.wasm');
    
    // Deploy TFLITE
    console.log('\n📦 Deploying TFLITE...');
    copyFilesInDir(TFLITE_WASM, DEPLOY_DIR, '.wasm');
    
    // Deploy meet models
    console.log('\n📦 Deploying meet models...');
    copyFilesInDir(MEET_MODELS_DIR, DEPLOY_DIR, '.tflite');
    
    // Deploy lib-jitsi-meet
    console.log('\n📦 Deploying lib-jitsi-meet...');
    copyFilesInDir(path.join(LIBJITSIMEET_DIR, 'dist/umd'), DEPLOY_DIR, null);
    
    // Deploy OLM
    console.log('\n📦 Deploying OLM...');
    copyFile(path.join(OLM_DIR, 'olm.wasm'), path.join(DEPLOY_DIR, 'olm.wasm'));
    
    // Deploy TensorFlow WASM
    console.log('\n📦 Deploying TensorFlow WASM...');
    copyFilesInDir(TF_WASM_DIR, DEPLOY_DIR, '.wasm');
    
    // Deploy Excalidraw dev
    console.log('\n📦 Deploying Excalidraw...');
    copyDir(EXCALIDRAW_DIR_DEV, path.join(DEPLOY_DIR, path.basename(EXCALIDRAW_DIR_DEV)));
    
    // Deploy face landmarks models
    console.log('\n📦 Deploying face landmarks models...');
    copyFile(path.join(FACE_MODELS_DIR, 'blazeface-front.bin'), path.join(DEPLOY_DIR, 'blazeface-front.bin'));
    copyFile(path.join(FACE_MODELS_DIR, 'blazeface-front.json'), path.join(DEPLOY_DIR, 'blazeface-front.json'));
    copyFile(path.join(FACE_MODELS_DIR, 'emotion.bin'), path.join(DEPLOY_DIR, 'emotion.bin'));
    copyFile(path.join(FACE_MODELS_DIR, 'emotion.json'), path.join(DEPLOY_DIR, 'emotion.json'));
    
    console.log('\n✅ Setup complete!\n');
    console.log('🎯 Starting webpack dev server...\n');
    
    // Start webpack dev server
    const webpackCmd = process.platform === 'win32' 
        ? '.\\node_modules\\.bin\\webpack.cmd'
        : './node_modules/.bin/webpack';
    
    // Get proxy target from environment or use default (point to local Docker backend)
    const proxyTarget = process.env.WEBPACK_DEV_SERVER_PROXY_TARGET || 'http://localhost:5280';
    
    const args = ['serve', '--mode', 'development', '--progress', '--host', '127.0.0.1', '--port', '8080'];
    
    const env = Object.assign({}, process.env, {
        'NODE_OPTIONS': '--max-old-space-size=8192',
        'WEBPACK_DEV_SERVER_HOST': '127.0.0.1',
        'WEBPACK_DEV_SERVER_PORT': '8080',
        'WEBPACK_DEV_SERVER_PROXY_TARGET': proxyTarget
    });
    
    const server = spawnSync(webpackCmd, args, { 
        stdio: 'inherit',
        shell: process.platform === 'win32',
        env: env
    });
    
    process.exit(server.status || 0);
}

main().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});
