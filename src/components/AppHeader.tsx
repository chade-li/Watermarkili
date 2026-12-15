/** 顶部品牌栏 */
export function AppHeader() {
  return (
    <header className="app-header">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">
          水
        </span>
        <div className="brand-text">
          <h1>
            水印灵
            <span className="brand-en">Watermarkili</span>
          </h1>
          <p>轻灵小巧的图片加水印工具</p>
        </div>
      </div>
      <div className="header-badges">
        <span className="badge badge-local">纯本地处理</span>
        <span className="badge">v0.1.0</span>
      </div>
    </header>
  );
}
