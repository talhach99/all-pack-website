// Turns px sizes into rem when the CSS is built, so one font size on <html> scales the whole website (globals.css, "Computer size").
// Hairlines (2 px and less), media queries and url() values stay as written.
const re = /(?<![\w#.-])(-?\d*\.?\d+)px\b/g;
module.exports = () => ({
  postcssPlugin: 'px-to-rem',
  OnceExit(root) {
    root.walkDecls(d => {
      if (!d.value.includes('px') || d.value.includes('url(') || d.parent?.name === 'font-face') return;
      d.value = d.value.replace(re, (m, n) => (Math.abs(n) <= 2 ? m : `${+(n / 16).toFixed(5)}rem`));
    });
  },
});
module.exports.postcss = true;
