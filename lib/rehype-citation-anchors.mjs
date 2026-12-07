// A directly linked bibliography entry can take readers back to the first
// place the text cites it, including in the static, script-free article.
export default function rehypeCitationAnchors() {
  return (tree) => {
    const seen = new Set();
    function visit(node) {
      if (node.name === 'Cite') {
        const id = node.attributes.find(attribute => attribute.name === 'id')?.value;
        if (typeof id === 'string' && !seen.has(id)) {
          seen.add(id);
          node.attributes.push({ type: 'mdxJsxAttribute', name: 'firstInText', value: null });
        }
      }
      node.children?.forEach(visit);
    }
    visit(tree);
  };
}
