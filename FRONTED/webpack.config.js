/* global __dirname */

const CircularDependencyPlugin = require("circular-dependency-plugin");
const fs = require("fs");
const { join, resolve } = require("path");
const process = require("process");
const webpack = require("webpack");
const { BundleAnalyzerPlugin } = require("webpack-bundle-analyzer");

/**
 * The URL of the Jitsi Meet deployment to be proxy to in the context of
 * development with webpack-dev-server.
 */
const devServerProxyTarget = process.env.WEBPACK_DEV_SERVER_PROXY_TARGET || "http://localhost:5280";

/**
 * Build a Performance configuration object for the given size.
 * See: https://webpack.js.org/configuration/performance/
 *
 * @param {Object} options - options for the bundles configuration.
 * @param {boolean} options.analyzeBundle - whether the bundle needs to be analyzed for size.
 * @param {boolean} options.isProduction - whether this is a production build or not.
 * @param {number} size - the size limit to apply.
 * @returns {Object} a performance hints object.
 */
function getPerformanceHints(options, size) {
    const { analyzeBundle, isProduction } = options;

    return {
        hints: isProduction && !analyzeBundle ? "error" : false,
        maxAssetSize: size,
        maxEntrypointSize: size,
    };
}

/**
 * Build a BundleAnalyzerPlugin plugin instance for the given bundle name.
 *
 * @param {boolean} analyzeBundle - whether the bundle needs to be analyzed for size.
 * @param {string} name - the name of the bundle.
 * @returns {Array} a configured list of plugins.
 */
function getBundleAnalyzerPlugin(analyzeBundle, name) {
    if (!analyzeBundle) {
        return [];
    }

    return [
        new BundleAnalyzerPlugin({
            analyzerMode: "disabled",
            generateStatsFile: true,
            statsFilename: `${name}-stats.json`,
        }),
    ];
}

/**
 * Determines whether a specific (HTTP) request is to bypass the proxy of
 * webpack-dev-server (i.e. is to be handled by the proxy target) and, if not,
 * which local file is to be served in response to the request.
 *
 * @param {Object} request - The (HTTP) request received by the proxy.
 * @returns {string|undefined} If the request is to be served by the proxy
 * target, undefined; otherwise, the path to the local file to be served.
 */
/**
 * Determines whether a specific (HTTP) request is to bypass the proxy
 */
/**
 * Determines whether a specific (HTTP) request is to bypass the proxy
 */
function devServerProxyBypass({ path }) {
    let tpath = path;

    console.log("🔍 Request path:", tpath);

    if (tpath === "/http-bind") {
        console.log("🔄 Proxying BOSH request to backend");
        return undefined;
    }

    // Handle room paths - serve index.html for any path that looks like a room
    // Room paths are typically single segments without extensions
    if (
        tpath !== "/" &&
        !tpath.includes(".") &&
        !tpath.startsWith("/css/") &&
        !tpath.startsWith("/libs/") &&
        !tpath.startsWith("/static/") &&
        !tpath.startsWith("/images/") &&
        !tpath.startsWith("/sounds/") &&
        !tpath.startsWith("/fonts/") &&
        tpath !== "/config.js" &&
        tpath !== "/interface_config.js" &&
        tpath !== "/pwa-worker.js" && // ADD THIS
        tpath !== "/manifest.json"
    ) {
        // ADD THIS

        console.log("🏠 Room path detected, serving index.html");
        return "/index.html";
    }

    // CRITICAL: Serve these files locally, don't proxy them
    if (tpath === "/" || tpath === "/index.html") {
        console.log("📄 Serving local index.html");
        return "/index.html";
    }

    // Serve config files and service worker locally
    if (
        tpath === "/config.js" ||
        tpath === "/interface_config.js" ||
        tpath === "/pwa-worker.js" || // ADD THIS
        tpath === "/manifest.json"
    ) {
        // ADD THIS
        console.log("📄 Serving local file:", tpath);
        return tpath;
    }

    if (tpath.startsWith("/v1/_cdn/")) {
        tpath = tpath.replace(/\/v1\/_cdn\/[^/]+\//, "/");
    }

    // Serve local static assets
    if (
        tpath.startsWith("/css/") ||
        tpath.startsWith("/doc/") ||
        tpath.startsWith("/fonts/") ||
        tpath.startsWith("/images/") ||
        tpath.startsWith("/lang/") ||
        tpath.startsWith("/sounds/") ||
        tpath.startsWith("/static/") ||
        tpath.endsWith(".wasm")
    ) {
        console.log("📦 Serving static asset:", tpath);
        return tpath;
    }

    if (tpath.startsWith("/libs/")) {
        if (tpath.endsWith(".min.js") && !fs.existsSync(join(process.cwd(), tpath))) {
            const newPath = tpath.replace(".min.js", ".js");
            console.log("📚 Serving non-minified lib:", newPath);
            return newPath;
        }
        console.log("📚 Serving lib:", tpath);
        return tpath;
    }

    // For XMPP/API paths, let the proxy handle themF
    console.log("🔄 Proxying to backend:", tpath);
    return undefined;
}
/**
 * The base Webpack configuration to bundle the JavaScript artifacts of
 * jitsi-meet such as app.bundle.js and external_api.js.
 *
 * @param {Object} options - options for the bundles configuration.
 * @param {boolean} options.detectCircularDeps - whether to detect circular dependencies or not.
 * @param {boolean} options.isProduction - whether this is a production build or not.
 * @returns {Object} the base config object.
 */
function getConfig(options = {}) {
    const { detectCircularDeps, isProduction } = options;

    return {
        devtool: isProduction ? "source-map" : "eval-source-map",
        mode: isProduction ? "production" : "development",
        module: {
            rules: [
                {
                    // Transpile ES2015 (aka ES6) to ES5. Accept the JSX syntax by React
                    // as well.

                    loader: "babel-loader",
                    options: {
                        // Avoid loading babel.config.js, since we only use it for React Native.
                        configFile: false,

                        presets: [
                            [
                                require.resolve("@babel/preset-env"),

                                // Tell babel to avoid compiling imports into CommonJS
                                // so that webpack may do tree shaking.
                                {
                                    modules: false,

                                    // Specify our target browsers so no transpiling is
                                    // done unnecessarily. For browsers not specified
                                    // here, the ES2015+ profile will be used.
                                    targets: {
                                        chrome: 80,
                                        electron: 10,
                                        firefox: 68,
                                        safari: 14,
                                    },

                                    // Consider stage 3 proposals which are implemented by some browsers already.
                                    shippedProposals: true,

                                    // Detect usage of modern JavaScript features and automatically polyfill them
                                    // with core-js.
                                    useBuiltIns: "usage",

                                    // core-js version to use, must be in sync with the version in package.json.
                                    corejs: "3.40",
                                },
                            ],
                            require.resolve("@babel/preset-react"),
                        ],
                    },
                    test: /\.(j|t)sx?$/,
                    exclude: /node_modules/,
                },
                {
                    // Allow CSS to be imported into JavaScript.

                    test: /\.css$/,
                    use: ["style-loader", "css-loader"],
                },
                {
                    // Import SVG as raw text when using ?raw query parameter.
                    test: /\.svg$/,
                    resourceQuery: /raw/,
                    type: "asset/source",
                },
                {
                    // Import SVG as React component (default).
                    test: /\.svg$/,
                    resourceQuery: { not: [/raw/] },
                    use: [
                        {
                            loader: "@svgr/webpack",
                            options: {
                                dimensions: false,
                                expandProps: "start",
                            },
                        },
                    ],
                },
                {
                    test: /\.tsx?$/,
                    exclude: /node_modules/,
                    loader: "ts-loader",
                    options: {
                        configFile: "tsconfig.web.json",
                        transpileOnly: !isProduction, // Skip type checking for dev builds.,
                    },
                },
            ],
        },
        node: {
            // Allow the use of the real filename of the module being executed. By
            // default Webpack does not leak path-related information and provides a
            // value that is a mock (/index.js).
            __filename: true,
        },
        optimization: {
            concatenateModules: isProduction,
            minimize: isProduction,
        },
        output: {
            filename: `[name]${isProduction ? ".min" : ""}.js`,
            path: `${__dirname}/build`,
            publicPath: "/libs/",
            sourceMapFilename: "[file].map",
        },
        plugins: [
            detectCircularDeps &&
                new CircularDependencyPlugin({
                    allowAsyncCycles: false,
                    exclude: /node_modules/,
                    failOnError: false,
                }),
        ].filter(Boolean),
        resolve: {
            alias: {
                "focus-visible": "focus-visible/dist/focus-visible.min.js",
                "@giphy/js-analytics": resolve(__dirname, "giphy-analytics-stub.js"),
            },
            aliasFields: ["browser"],
            extensions: [
                ".web.js",
                ".web.ts",
                ".web.tsx",

                // Typescript:
                ".tsx",
                ".ts",

                // Webpack defaults:
                ".js",
                ".json",
            ],
            fallback: {
                // Provide some empty Node modules (required by AtlasKit, olm).
                crypto: false,
                fs: false,
                path: false,
                process: false,
            },
        },
    };
}

/**
 * Helper function to build the dev server config. It's necessary to split it in
 * Webpack 5 because only one devServer entry is supported, so we attach it to
 * the main bundle.
 *

 * @returns {Object} the dev server configuration.
 */
function getDevServerConfig() {
    return {
        client: {
            overlay: {
                errors: true,
                warnings: false,
            },
        },
        host: "172.17.20.127",
        hot: true,
        port: 3000,
        allowedHosts: "all",
        proxy: [
            {
                context: ["/"],
                bypass: devServerProxyBypass,
                secure: false,
                target: devServerProxyTarget,
                headers: {
                    Host: new URL(devServerProxyTarget).host,
                },
                onProxyReq: (proxyReq, req, res) => {
                    // Log when any request is proxied
                    console.log(`🔄 Proxying: ${req.method} ${req.url}`);

                    // Specifically handle BOSH requests
                    if (req.url === "/http-bind" || req.url.startsWith("/http-bind?")) {
                        console.log("📦 BOSH Request detected!");

                        // Collect the request body
                        let body = [];
                        req.on("data", (chunk) => {
                            body.push(chunk);
                        }).on("end", () => {
                            body = Buffer.concat(body).toString();
                            if (body) {
                                console.log("📦 BOSH Body:", body.substring(0, 200)); // First 200 chars
                            } else {
                                console.log("📦 BOSH Body: (empty)");
                            }
                        });
                    }
                },

                onError: (err, req, res) => {
                    console.error("❌ Proxy error:", err);
                },
                onProxyRes: (proxyRes, req, res) => {
                    if (req.url === "/http-bind" || req.url.startsWith("/http-bind?")) {
                        console.log(`📦 BOSH Response status: ${proxyRes.message}`);
                        console.log(`📦 BOSH Response status: ${proxyRes.statusCode}`);
                    }
                },
            },
        ],

        server: process.env.CODESPACES ? "http" : "https",
        static: {
            directory: process.cwd(),
            watch: {
                ignored: (file) => file.endsWith(".log"),
            },
            // Explicitly serve interface_config.js
            serveIndex: true,
            staticOptions: {
                extensions: ["js", "html", "css"],
            },
        },
    };
}

module.exports = (_env, argv) => {
    const analyzeBundle = Boolean(process.env.ANALYZE_BUNDLE);
    const mode = typeof argv.mode === "undefined" ? "production" : argv.mode;
    const isProduction = mode === "production";
    const configOptions = {
        detectCircularDeps: Boolean(process.env.DETECT_CIRCULAR_DEPS),
        isProduction,
    };
    const config = getConfig(configOptions);
    const perfHintOptions = {
        analyzeBundle,
        isProduction,
    };

    return [
        {
            ...config,
            entry: {
                "app.bundle": "./app.js",
            },
            devServer: getDevServerConfig(),
            plugins: [
                ...config.plugins,
                ...getBundleAnalyzerPlugin(analyzeBundle, "app"),
                new webpack.DefinePlugin({
                    __DEV__: !isProduction,
                }),
                new webpack.IgnorePlugin({
                    resourceRegExp: /^canvas$/,
                    contextRegExp: /resemblejs$/,
                }),
                new webpack.IgnorePlugin({
                    resourceRegExp: /^\.\/locale$/,
                    contextRegExp: /moment$/,
                }),
                new webpack.ProvidePlugin({
                    process: "process/browser",
                }),
            ],

            performance: getPerformanceHints(perfHintOptions, 5 * 1024 * 1024),
        },
        {
            ...config,
            entry: {
                alwaysontop: "./react/features/always-on-top/index.tsx",
            },
            plugins: [...config.plugins, ...getBundleAnalyzerPlugin(analyzeBundle, "alwaysontop")],
            performance: getPerformanceHints(perfHintOptions, 800 * 1024),
        },
        {
            ...config,
            entry: {
                close3: "./static/close3.js",
            },
            plugins: [...config.plugins, ...getBundleAnalyzerPlugin(analyzeBundle, "close3")],
            performance: getPerformanceHints(perfHintOptions, 128 * 1024),
        },

        {
            ...config,
            entry: {
                external_api: "./modules/API/external/index.js",
            },
            output: { ...config.output, library: "JitsiMeetExternalAPI", libraryTarget: "umd" },
            plugins: [...config.plugins, ...getBundleAnalyzerPlugin(analyzeBundle, "external_api")],
            performance: getPerformanceHints(perfHintOptions, 95 * 1024),
        },
        {
            ...config,
            entry: {
                "face-landmarks-worker": "./react/features/face-landmarks/faceLandmarksWorker.ts",
            },
            plugins: [...config.plugins, ...getBundleAnalyzerPlugin(analyzeBundle, "face-landmarks-worker")],
            performance: getPerformanceHints(perfHintOptions, 1024 * 1024 * 2),
        },
        {
            ...config /**
             * The NoiseSuppressorWorklet is loaded in an audio worklet which doesn't have the same
             * context as a normal window, (e.g. self/window is not defined).
             * While running a production build webpack's boilerplate code doesn't introduce any
             * audio worklet "unfriendly" code however when running the dev server, hot module replacement
             * and live reload add javascript code that can't be ran by the worklet, so we explicitly ignore
             * those parts with the null-loader.
             * The dev server also expects a `self` global object that's not available in the `AudioWorkletGlobalScope`,
             * so we replace it.
             */,
            entry: {
                "noise-suppressor-worklet":
                    "./react/features/stream-effects/noise-suppression/NoiseSuppressorWorklet.ts",
            },

            module: {
                rules: [
                    ...config.module.rules,
                    {
                        test: resolve(__dirname, "node_modules/webpack-dev-server/client"),
                        loader: "null-loader",
                    },
                ],
            },
            plugins: [],
            performance: getPerformanceHints(perfHintOptions, 1024 * 1024 * 2),

            output: {
                ...config.output,

                globalObject: "AudioWorkletGlobalScope",
            },
        },

        {
            ...config,
            entry: {
                "screenshot-capture-worker": "./react/features/screenshot-capture/worker.ts",
            },
            plugins: [...config.plugins, ...getBundleAnalyzerPlugin(analyzeBundle, "screenshot-capture-worker")],
            performance: getPerformanceHints(perfHintOptions, 30 * 1024),
        },
    ];
};
