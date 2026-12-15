import type { MouseEvent } from 'react';
import { BUILD_YEAR } from 'virtual:build-info';
import { open_external_link } from '../lib/external_link';

/** 项目官网地址 */
const SITE_URL = 'https://watermarkili.lichade.cc';

/** 拦截默认跳转，统一交给 open_external_link 处理 */
function handle_link_click(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault();
  void open_external_link(SITE_URL);
}

/** 底部版权栏 */
export function AppFooter() {
  return (
    <footer className="app-footer">
      <p>
        Copyright © {BUILD_YEAR}{' '}
        <a
          className="app-footer-link"
          href={SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handle_link_click}
        >
          水印灵
        </a>{' '}
        <a
          className="app-footer-link"
          href={SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handle_link_click}
        >
          Watermarkili
        </a>{' '}
        All Rights Reserved.
      </p>
    </footer>
  );
}
