/** The kinds of picture the app can draw. Anything else in a chapter file is left out. */
export const KINDS = ['mafs_plot', 'sign_chart', 'mapping_diagram', 'rewrite', 'ladder', 'result_grid', 'tree', 'arrow_diagram', 'figure'];
export const canDraw = (v) => KINDS.includes(v?.component);
