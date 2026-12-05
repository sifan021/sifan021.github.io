import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource/caveat/600.css'
import '@fontsource/caveat/700.css'
import '@fontsource/press-start-2p/400.css'
import '@fontsource/zcool-kuaile/400.css'
import App from './App.jsx'
import './index.css'

// GitHub Pages 深链接回退：404.html 把原始路径存下来并跳回根路径，
// 这里在 React 接管路由前恢复地址栏，保持六个页面可直接访问。
const redirectPath = sessionStorage.getItem('__redirect_path')
if (redirectPath) {
  sessionStorage.removeItem('__redirect_path')
  window.history.replaceState(null, '', redirectPath)
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
