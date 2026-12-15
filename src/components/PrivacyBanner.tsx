const PRIVACY_NOTICE =
  '本工具是纯客户端方案：图片只在你本机浏览器内用 Canvas 处理，不会上传到任何服务器，也不经过网络传输，完全不用担心隐私泄露。';

/** 顶部隐私说明条，常驻页面最显眼的位置 */
export function PrivacyBanner() {
  return (
    <section className="privacy-banner" role="note" aria-label="隐私说明">
      <span className="privacy-banner-icon" aria-hidden="true">
        🔒
      </span>
      <div className="privacy-banner-body">
        <span className="privacy-banner-tag">纯本地处理</span>
        <p>{PRIVACY_NOTICE}</p>
      </div>
    </section>
  );
}
