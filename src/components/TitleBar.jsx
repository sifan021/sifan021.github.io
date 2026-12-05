import { FolderIcon } from './Icons.jsx'

export default function TitleBar({ onMinimize, onMaximize, onClose }) {
  return (
    <div className="title-bar">
      <div className="title-bar-left">
        <FolderIcon className="title-bar-icon" color="#f7e2a8" />
        <span className="title-bar-text">ChaoSifan's Portfolio.exe</span>
      </div>
      <div className="title-bar-buttons">
        <button className="win-btn" onClick={onMinimize} title="最小化" aria-label="最小化">
          −
        </button>
        <button className="win-btn" onClick={onMaximize} title="最大化" aria-label="最大化">
          □
        </button>
        <button className="win-btn win-close" onClick={onClose} title="关闭" aria-label="关闭">
          ×
        </button>
      </div>
    </div>
  )
}
