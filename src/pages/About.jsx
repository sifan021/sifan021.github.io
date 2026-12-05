import { useState } from 'react'
import { PixelHeart, StarIcon } from '../components/Icons.jsx'
import FaultyTerminal from '../components/FaultyTerminal.jsx'
import PaperCrumple from '../components/PaperCrumple.jsx'
import './About.css'

const menuItems = [
  { key: 'basic', label: '基本资料', icon: 'doc' },
  { key: 'hobbies', label: '兴趣爱好', icon: 'heart' },
  { key: 'contact', label: '联系方式', icon: 'mail' },
]

function MenuGlyph({ type }) {
  if (type === 'doc') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 3 H15 L19 7 V21 H5 Z" fill="#fffaf2" stroke="#334e91" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M15 3 V7 H19" fill="none" stroke="#334e91" strokeWidth="1.8" />
        <path d="M8 12 H16 M8 16 H14" stroke="#334e91" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    )
  }
  if (type === 'pen') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 19 L5 15 L16 4 L20 8 L9 19 Z" fill="#fffaf2" stroke="#334e91" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M14 6 L18 10" stroke="#334e91" strokeWidth="1.8" />
        <path d="M4 19 L8 18" stroke="#d97883" strokeWidth="2" strokeLinecap="round" />
      </svg>
    )
  }
  if (type === 'heart') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 21 L3 12 Q0 9 3 6 Q6 3 9 6 L12 9 L15 6 Q18 3 21 6 Q24 9 21 12 Z" fill="#e77f8e" stroke="#b85c70" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="6" width="18" height="13" rx="2" fill="#fffaf2" stroke="#334e91" strokeWidth="1.8" />
      <path d="M3 8 L12 14 L21 8" fill="none" stroke="#334e91" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  )
}

function BasicInfo() {
  return (
    <>
      <div className="section-title">
        <span className="section-dot">✦</span>
        <span>基本资料</span>
        <span className="section-decor">🌸</span>
        <StarIcon className="section-star" color="#f6d979" />
      </div>

      <dl className="info-list">
        <div className="info-row">
          <dt>姓名：</dt>
          <dd>晁思凡（Chao Sifan）</dd>
        </div>
        <div className="info-row">
          <dt>性别：</dt>
          <dd>女</dd>
        </div>
        <div className="info-row">
          <dt>学校：</dt>
          <dd>韩国东国大学（在读）</dd>
        </div>
        <div className="info-row">
          <dt>专业：</dt>
          <dd>媒体传播（Media Communication）</dd>
        </div>
        <div className="info-row">
          <dt>状态：</dt>
          <dd className="status-row">
            <img src="/assets/pixel-avatar.png" alt="" />
            <span>在读中…</span>
          </dd>
        </div>
      </dl>

      <div className="dashed-line" />

      <div className="signature-block">
        <div className="signature-label">个性签名：</div>
        <div className="signature-text">
          用内容、音乐和影像讲有趣的故事 <span>♪</span>
          <PixelHeart className="signature-heart" />
        </div>
      </div>
    </>
  )
}

function HobbiesInfo() {
  return (
    <>
      <div className="section-title">
        <span className="section-dot">✦</span>
        <span>兴趣爱好</span>
        <span className="section-decor">💗</span>
      </div>
      <ul className="hobby-list">
        <li>♫ 听歌与音乐创作</li>
        <li>✂ 剪辑视频与影像记录</li>
        <li>✿ 拍照与收集可爱小物</li>
        <li>✧ 尝试新的 AI 创作工具</li>
      </ul>
    </>
  )
}

function ContactInfo() {
  return (
    <>
      <div className="section-title">
        <span className="section-dot">✦</span>
        <span>联系方式</span>
        <span className="section-decor">✉</span>
      </div>
      <dl className="info-list contact-list">
        <div className="info-row">
          <dt>邮箱：</dt>
          <dd>13598823547@139.com</dd>
        </div>
        <div className="info-row">
          <dt>电话：</dt>
          <dd>13598823547</dd>
        </div>
        <div className="info-row">
          <dt>微信：</dt>
          <dd>sifanfacaibaofu</dd>
        </div>
      </dl>
    </>
  )
}

const content = {
  basic: BasicInfo,
  hobbies: HobbiesInfo,
  contact: ContactInfo,
}

export default function About() {
  const [active, setActive] = useState('basic')
  const ActiveContent = content[active]

  return (
    <div className="about-page">
      <FaultyTerminal
        className="about-terminal-bg"
        scale={1}
        gridMul={[2, 1]}
        tint="#334e91"
        glyphs="blocks"
        glow={0.5}
        mouseReact
        clickEffect="degauss"
        brightness={1}
      />
      <div className="about-computer">
        <img src="/assets/crt-about.png" alt="米粉色复古 CRT 电脑" />

        <div className="about-screen">
          <div className="retro-window profile-window">
            <div className="window-title-bar">
              <div className="profile-title-left">
                <img src="/assets/pixel-avatar.png" alt="" />
                <span>个人资料</span>
              </div>
              <div className="title-bar-buttons">
                <button className="win-btn" title="最小化" aria-label="最小化">−</button>
                <button className="win-btn" title="最大化" aria-label="最大化">□</button>
                <button className="win-btn win-close" title="关闭" aria-label="关闭">×</button>
              </div>
            </div>

            <div className="profile-body">
              <aside className="profile-sidebar">
                <div className="avatar-box">
                  <img src="/assets/profile-me.jpg" alt="我的照片" />
                  <PixelHeart className="avatar-heart" />
                </div>
                <nav className="profile-menu">
                  {menuItems.map((item) => (
                    <button
                      key={item.key}
                      className={`profile-menu-item ${active === item.key ? 'active' : ''}`}
                      onClick={() => setActive(item.key)}
                    >
                      <MenuGlyph type={item.icon} />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </nav>
              </aside>

              <section className="profile-content">
                <ActiveContent />
              </section>
            </div>
          </div>
        </div>

        <div className="about-paper paper-left">
          <PaperCrumple
            src="/assets/about-paper-left.webp"
            alt="手写艺术札记：鼠标移入展开"
            width={320}
            height={420}
            sceneHeight={430}
            releaseBehavior="restore"
            crumpleAmount={0.92}
            crumpleDuration={0.55}
            releaseDuration={0.4}
            foldCount={6}
            foldSharpness={0.6}
            wrinkleDepth={0.65}
            creaseStrength={0.18}
            paperColor="#f4f0e8"
            paperTexture={0.08}
            draggable={false}
            returnToOrigin
            imageFit="contain"
            roughness={0.92}
            lightIntensity={1.8}
            lightAngle={-35}
            shadow
            shadowOpacity={0.16}
            dragRotation={10}
            dragRadius={180}
            rotation={0}
            seed={7}
            detail={64}
            disabled={false}
            hoverToUnfold
          />
        </div>

        <div className="about-paper paper-right">
          <PaperCrumple
            src="/assets/about-paper-right.webp"
            alt="手写心灵札记：鼠标移入展开"
            width={320}
            height={420}
            sceneHeight={430}
            releaseBehavior="restore"
            crumpleAmount={0.92}
            crumpleDuration={0.55}
            releaseDuration={0.4}
            foldCount={6}
            foldSharpness={0.6}
            wrinkleDepth={0.65}
            creaseStrength={0.18}
            paperColor="#f4f0e8"
            paperTexture={0.08}
            draggable={false}
            returnToOrigin
            imageFit="contain"
            roughness={0.92}
            lightIntensity={1.8}
            lightAngle={-35}
            shadow
            shadowOpacity={0.16}
            dragRotation={10}
            dragRadius={180}
            rotation={0}
            seed={21}
            detail={64}
            disabled={false}
            hoverToUnfold
          />
        </div>
      </div>
    </div>
  )
}
