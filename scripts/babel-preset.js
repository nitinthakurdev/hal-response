const BABEL_ENV = process.env.BABEL_ENV;
const isCommonJS = BABEL_ENV !== undefined && BABEL_ENV === 'cjs';
const isESM = BABEL_ENV !== undefined && BABEL_ENV === 'esm';

module.exports = () => ({
    presets: [
        ['@babel/preset-typescript'],
        [
            '@babel/env',
            {
                modules: isCommonJS ? 'commonjs' : false,
                targets: {
                    esmodules: isESM ? true : undefined,
                    chrome: 70,
                },
            },
        ],
    ],
    assumptions: {
        setPublicClassFields: true,
        privateFieldsAsProperties: true,
        constantSuper: true,
        noDocumentAll: true,
        noNewArrows: true,
    },
});
