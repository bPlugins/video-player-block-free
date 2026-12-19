// The shared bpl-tools code calls __(), _x(), _n() and _nx() without a text domain,
// so WordPress cannot translate those strings for this plugin. The build adds
// this plugin's text domain to each call (bpl-tools is untouched).
const parser = require("@babel/parser");
const traverse = require("@babel/traverse").default;

const DOMAIN = "video-player-block";
// Position of the text domain argument for each function.
const DOMAIN_INDEX = { __: 1, _x: 2, _n: 3, _nx: 4 };

module.exports = function textDomainLoader(source) {
  if (!/\b(__|_x|_n|_nx)\(/.test(source)) {
    return source;
  }
  const ast = parser.parse(source, {
    sourceType: "module",
    plugins: ["jsx"],
  });
  const edits = [];
  traverse(ast, {
    CallExpression({ node }) {
      const name = node.callee.type === "Identifier" ? node.callee.name : "";
      const index = DOMAIN_INDEX[name];
      if (index === undefined || node.arguments.length < index) {
        return;
      }
      const domain = node.arguments[index];
      if (!domain) {
        const last = node.arguments[index - 1];
        edits.push({ start: last.end, end: last.end, text: `, "${DOMAIN}"` });
      } else if (!(domain.type === "StringLiteral" && domain.value === DOMAIN)) {
        edits.push({ start: domain.start, end: domain.end, text: `"${DOMAIN}"` });
      }
    },
  });
  return edits
    .sort((a, b) => b.start - a.start)
    .reduce((code, e) => code.slice(0, e.start) + e.text + code.slice(e.end), source);
};
