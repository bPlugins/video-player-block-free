// The bpl-tools Pricing and Feature Comparison pages ask api.bplugins.com for the
// plans. wp.org does not allow that call from wp-admin, so the build gives them
// the plans saved in src/admin/utils/product.js instead. The build stops if
// the call is not found, so a bpl-tools update can never bring it back quietly.
const path = require("path");

const PRODUCT = JSON.stringify(path.resolve(__dirname, "../src/admin/utils/product.js"));
const API_CALL = /fetch\(\s*`https:\/\/api\.bplugins\.com\/wp-json\/bpl\/v1\/products\/\$\{\w+\}`[^)]*\)/;

module.exports = function localProductLoader(source) {
  if (!API_CALL.test(source)) {
    throw new Error(`local-product-loader: no product API call found in ${this.resourcePath}`);
  }
  return source.replace(API_CALL, `Promise.resolve({ ok: true, json: () => require(${PRODUCT}).default() })`);
};
