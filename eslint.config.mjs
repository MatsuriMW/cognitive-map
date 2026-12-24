import js from "@eslint/js";

const BASE_RESTRICTED = [
    {
        selector: "AssignmentExpression[left.type='MemberExpression'][left.property.name=/^(innerHTML|outerHTML)$/]",
        message: "Avoid raw innerHTML/outerHTML assignment; use Obsidian DOM helpers instead.",
    },
    {
        selector: "CallExpression[callee.property.name='insertAdjacentHTML']",
        message: "Avoid raw insertAdjacentHTML(); use Obsidian DOM helpers instead.",
    },
    {
        selector: "Literal[value=/(^|[\\\\/])\\.obsidian([\\\\/]|$)/]",
        message: "Never hardcode '.obsidian' paths; use vault configDir or manifest.dir.",
    },
    {
        selector: "TemplateElement[value.raw=/(^|[\\\\/])\\.obsidian([\\\\/]|$)/]",
        message: "Never hardcode '.obsidian' in template literals; use vault configDir or manifest.dir.",
    },
    {
        selector: "Property[key.name='undo'] > ArrowFunctionExpression[body.type='Literal'][body.value=false], Property[key.name='undo'] > :matches(ArrowFunctionExpression, FunctionExpression) > BlockStatement[body.length=1] > ReturnStatement[argument.type='Literal'][argument.value=false]",
        message: "Never ship a fake no-op undo returning literal false; implement real state restoration or omit undo.",
    },
    {
        selector: "CallExpression[callee.type='MemberExpression']:matches([callee.property.name='split'], [callee.property.value='split']) > Literal.arguments:first-child:matches([value=/^\\n$/], [regex.pattern=/^\\\\n$/])",
        message: "Avoid bare .split('\\n') or .split(/\\n/); use splitLines() from src/core/utils.js for Windows CRLF safety.",
    },
];

const SCOPED_RESTRICTED = [
    {
        allow: ["src/host/bridges.js"],
        selector: "MemberExpression[object.property.name='plugins'][property.name='plugins'], MemberExpression[object.property.name='plugins'][property.value='plugins'], VariableDeclarator[id.type='ObjectPattern']:matches([init.property.name='plugins'], [init.expression.property.name='plugins']) Property[key.name='plugins']",
        message: "Probe external plugins only through src/host/bridges.js.",
    },
    {
        allow: ["src/host/alpha-log.js"],
        selector: "Literal[value=/_(?:dismissed|promoted|helped|retired)\\.md\\b/], TemplateElement[value.raw=/_(?:dismissed|promoted|helped|retired)\\.md\\b/]",
        message: "Access Cognitive Delta lifecycle logs (_dismissed/_promoted/_helped/_retired.md) only through src/host/alpha-log.js.",
    },
    {
        allow: ["src/core/item-ref.js"],
        selector: "CallExpression[callee.name='trimSlashes'] MemberExpression[property.name='inboxFolder']",
        message: "Read normalized inboxFolder via getInboxDir(plugin) from src/core/item-ref.js.",
    },
    {
        allow: ["src/core/item-ref.js"],
        selector: "TemplateLiteral:has(MemberExpression[property.name='path']) > TemplateElement[value.raw=/^#L/]",
        message: "Build 1-based source locators via itemSrcRef(item) from src/core/item-ref.js (prevents 0-based #L off-by-one bugs).",
    },
    {
        allow: ["src/host/vault-edit.js", "src/main.js"],
        selector: "AssignmentExpression[left.type='MemberExpression'][left.property.name='cache']:matches([left.object.name='poolService'], [left.object.property.name='poolService'])",
        message: "Invalidate pool cache via invalidateVaultCaches() or plugin.notify('pool') instead of mutating poolService.cache directly.",
    },
    {
        allow: ["src/ui/audio-fx.js", "src/ui/fx.js", "src/ui/sound-controller.js"],
        selector: "Identifier[name='AudioFX']",
        message: "Play sound cues via playSoundCue() / stopPendingSounds() in src/ui/sound-controller.js instead of referencing AudioFX directly.",
    },
];

const RESTRICTED_RULES_ALL = [
    ...BASE_RESTRICTED,
    ...SCOPED_RESTRICTED.map(({ selector, message }) => ({ selector, message })),
];

const SCOPED_OVERRIDES = [...new Set(SCOPED_RESTRICTED.flatMap((s) => s.allow))].map((file) => ({
    files: [file],
    rules: {
        "no-restricted-syntax": [
            "error",
            ...BASE_RESTRICTED,
            ...SCOPED_RESTRICTED.filter((s) => !s.allow.includes(file)).map(({ selector, message }) => ({ selector, message })),
        ],
    },
}));

const BROWSER_OBSIDIAN_GLOBALS = {
    window: "readonly",
    document: "readonly",
    HTMLElement: "readonly",
    NodeFilter: "readonly",
    ResizeObserver: "readonly",
    Blob: "readonly",
    URL: "readonly",
    Worker: "readonly",
    requestAnimationFrame: "readonly",
    cancelAnimationFrame: "readonly",
    getComputedStyle: "readonly",
    performance: "readonly",
    setTimeout: "readonly",
    clearTimeout: "readonly",
    console: "readonly",
    createFragment: "readonly",
};

const NODE_GLOBALS = {
    process: "readonly",
    console: "readonly",
    Buffer: "readonly",
    URL: "readonly",
    URLSearchParams: "readonly",
    setTimeout: "readonly",
    clearTimeout: "readonly",
    fetch: "readonly",
    globalThis: "readonly",
    Intl: "readonly",
};

export default [
    {
        ignores: ["node_modules/**", "main.js", "styles.css", "docs/**"],
    },
    js.configs.recommended,
    {
        files: ["src/**/*.js"],
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "module",
            globals: BROWSER_OBSIDIAN_GLOBALS,
        },
        rules: {
            "no-undef": "error",
            "no-unused-vars": ["error", {
                argsIgnorePattern: "^_",
                varsIgnorePattern: "^_",
                caughtErrorsIgnorePattern: "^_",
            }],
            "no-var": "error",
            "prefer-const": ["error", { destructuring: "all" }],
            "eqeqeq": ["error", "always", { null: "ignore" }],
            "no-empty": ["error", { allowEmptyCatch: true }],
            "no-console": ["error", { allow: ["warn", "error"] }],
            "no-unused-expressions": "error",
            "no-restricted-syntax": ["error", ...RESTRICTED_RULES_ALL],
        },
    },
    ...SCOPED_OVERRIDES,
    {
        files: ["src/core/**/*.js", "src/i18n/**/*.js"],
        rules: {
            "no-restricted-globals": [
                "error",
                "window",
                "document",
                "HTMLElement",
                "NodeFilter",
                "ResizeObserver",
                "Worker",
                "requestAnimationFrame",
                "getComputedStyle",
                "createFragment",
            ],
        },
    },
    {
        files: ["test/**/*.mjs", "scripts/**/*.mjs", "esbuild.config.mjs", "eslint.config.mjs"],
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "module",
            globals: NODE_GLOBALS,
        },
        rules: {
            "no-undef": "error",
            "no-unused-vars": ["error", {
                argsIgnorePattern: "^_",
                varsIgnorePattern: "^_",
                caughtErrorsIgnorePattern: "^_",
            }],
            "no-var": "error",
            "prefer-const": ["error", { destructuring: "all" }],
        },
    },
];
