import { useState, useRef } from 'react'
import { BroadcastIcon, StarIcon } from '../components/Icons.jsx'
import './NewMedia.css'

// photos 数组里的 null 是照片空位；用户添加照片时把 null 换成图片路径即可
// steps 会随手机屏幕上的平台切换而切换，每个平台一套运营思路
const platforms = [
  {
    id: 'weibo',
    tab: '微博',
    account: '橘子娱乐',
    title: '部分热贴盘点',
    body: '热门舞台与话题整理，跟进粉丝讨论焦点。',
    core: '以对标研究为基础，以热点为驱动，以用户兴趣为切入点。',
    photos: [
      '/assets/weibo-post-1.jpg',
      '/assets/weibo-post-2.jpg',
      '/assets/weibo-post-3.jpg',
      '/assets/weibo-post-4.jpg',
      '/assets/weibo-post-5.jpg',
    ],
    stats: [
      { icon: '♥', value: '3.2万' },
      { icon: '💬', value: '1175' },
      { icon: '★', value: '8426' },
    ],
    steps: [
      { no: '01', title: '对标研究', desc: '运营前观察同领域优质娱乐账号，研究其选题方向、文案风格、内容形式及互动方式，了解平台内容生态，寻找适合账号的表达方式。' },
      { no: '02', title: '热点挖掘', desc: '持续搜集韩娱资讯，结合热点时效性、艺人关注度及用户讨论情况筛选选题，不局限于事件本身，尝试从造型、舞台表现、粉丝讨论及舆论反应等角度进行二次挖掘。' },
      { no: '03', title: '内容表达', desc: '坚持简短、直接、有网感的文案风格，减少冗余信息，突出核心内容。根据不同事件调整语言表达，增强内容的活人感与社交属性。' },
      { no: '04', title: '传播运营', desc: '结合热点内容策划微博话题，参与热搜运营，完成图片及视频素材整理、编辑与发布，并关注内容传播表现。' },
      { no: '05', title: '数据复盘', desc: '统计微博内容数据，观察不同选题及表达方式的传播效果，为后续选题和内容优化提供参考。' },
    ],
  },
  {
    id: 'xhs',
    tab: '小红书',
    account: 'ChaoSifan',
    title: '校园活动宣传',
    body: '图文与短视频结合，围绕兴趣话题输出内容。',
    coreLabel: '内容主张：',
    core: '有网感的内容表达 × 高效率的信息传达',
    photos: ['/assets/xhs-post-1.jpg'],
    stats: null,
    steps: [
      { no: '01', title: '热点借势：提升内容吸引力', desc: '关注当下网络热点、流行梗及年轻群体的表达习惯，将热门话题与校园活动场景相结合，对活动宣传文案进行创意改编。通过年轻化、趣味化的内容表达，增强官方账号的亲和力与内容吸引力。' },
      { no: '02', title: '信息优化：降低用户阅读成本', desc: '针对活动通知、报名信息等功能性内容，采用醒目、简洁、直达主题的表达方式。优先呈现活动时间、地点、参与对象及报名方式，通过清晰的视觉层级，让用户快速获取关键信息。' },
      { no: '03', title: '内容适配：根据传播目的调整表达', desc: '区分创意宣传内容与功能性通知内容：前者注重网感、趣味性和情绪共鸣，后者注重准确性、清晰度和信息效率。根据不同内容的传播目的，选择合适的文案风格和视觉呈现方式。' },
      { no: '04', title: '运营理念', desc: '不让官方账号失去亲和力，也不让重要信息淹没在复杂表达中。' },
    ],
  },
  {
    id: 'douyin',
    tab: '抖音',
    account: 'ChaoSifan',
    title: '韩国留学内容分享',
    body: '以第一视角记录生活片段与创作过程。',
    coreLabel: '内容主张：',
    core: '身份差异化 × 热点延续 × 视听优化',
    photos: ['/assets/douyin-post-1.jpg', '/assets/douyin-post-2.jpg'],
    stats: null,
    steps: [
      { no: '01', title: '垂直定位：利用身份优势打造差异化内容', desc: '结合自身韩国留学生身份，聚焦韩留赛道，围绕韩国校园生活、留学体验、中韩文化差异等方向挖掘选题，以真实经历和独特视角建立内容辨识度。' },
      { no: '02', title: '热点延续：从单条热门内容挖掘系列选题', desc: '关注视频发布后的播放及互动反馈。当某一选题获得较好的传播表现时，及时分析用户关注点，快速策划相关内容，通过不同角度的补充和延伸发布后续视频，承接已有的用户兴趣，延续选题热度。' },
      { no: '03', title: '视听优化：通过音效与特效增强观看体验', desc: '重视视频的音效设计、特效运用与剪辑节奏，根据内容情绪和叙事需要调整视听表达，通过音画配合、镜头切换和趣味效果增强内容的生动性，减少观看过程中的枯燥感。' },
      { no: '04', title: '内容迭代：根据用户反馈调整创作方向', desc: '结合视频播放、互动和评论反馈，分析用户感兴趣的内容元素，持续优化选题方向、内容结构和剪辑方式，逐步形成具有个人特色的垂直内容风格。' },
      { no: '05', title: '运营理念', desc: '以真实身份建立内容差异，以热点反馈驱动连续创作，以视听设计提升内容体验。' },
    ],
  },
]

export default function NewMedia() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [photoIndex, setPhotoIndex] = useState(0)
  const stageRef = useRef(null)
  const platform = platforms[activeIndex]
  const photoCount = platform.photos.length

  const resetScroll = () => {
    if (stageRef.current) stageRef.current.scrollTop = 0
  }

  const switchPlatform = (index) => {
    setActiveIndex(index)
    setPhotoIndex(0)
    resetScroll()
  }

  const showPhoto = (delta) => {
    setPhotoIndex((current) => (current + delta + photoCount) % photoCount)
    resetScroll()
  }

  return (
    <div className="newmedia-page">
      <div className="page-heading">
        <BroadcastIcon className="page-heading-icon" />
        <h1>新媒体作品<span className="en">/ New Media Works</span></h1>
        <StarIcon className="star" color="#f6d979" />
      </div>

      <div className="newmedia-layout">
        <section className="strategy-side">
          <div className="strategy-title">我的运营思路</div>
          <div className="strategy-platform">
            当前平台：<strong>{platform.tab}</strong> · {platform.account}
          </div>
          {platform.core && (
            <div className="strategy-core">
              <strong>{platform.coreLabel || '核心思路：'}</strong>{platform.core}
            </div>
          )}
          <div className="strategy-steps" key={platform.id}>
            {platform.steps.map((step) => (
              <div className="strategy-step" key={step.no}>
                <span className="step-check">☑</span>
                <div>
                  <h3>
                    <span className="step-no">{step.no}</span>
                    {step.title}
                  </h3>
                  <p>{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="phone-side">
          <div className="social-badge badge-xhs" aria-hidden="true">小红书</div>
          <div className="social-badge badge-douyin" aria-hidden="true">♪</div>

          <div className="post-bubble" key={platform.id}>
            <h3>{platform.title}</h3>
            <p>{platform.body}</p>
          </div>

          <div className="retro-phone">
            <div className="phone-speaker" aria-hidden="true" />
            <div className="phone-screen" key={platform.id}>
              <div className="phone-statusbar">
                <span>9:41</span>
                <span>▮▮▮ ▰</span>
              </div>
              <div className="photo-carousel" key={platform.id}>
                <div className="photo-stage" data-platform={platform.id} ref={stageRef}>
                  {platform.photos.map((src, index) => (
                    <div
                      className={`photo-slide ${index === photoIndex ? 'active' : ''}`}
                      key={`${platform.id}-${index}`}
                      aria-hidden={index !== photoIndex}
                    >
                      {src
                        ? <img src={src} alt={`${platform.tab}照片${index + 1}`} />
                        : <span className="photo-empty">照片<br /><small>{index + 1} / {photoCount}</small></span>}
                    </div>
                  ))}
                </div>
                {photoCount > 1 && (
                  <>
                    <button className="photo-arrow prev" onClick={() => showPhoto(-1)} aria-label="上一张照片">‹</button>
                    <button className="photo-arrow next" onClick={() => showPhoto(1)} aria-label="下一张照片">›</button>
                  </>
                )}
                <div className="photo-dots" aria-hidden="true">
                  {platform.photos.map((_, index) => (
                    <span key={index} className={index === photoIndex ? 'active' : ''} />
                  ))}
                </div>
                <div className="scroll-hint" aria-hidden="true">↓</div>
              </div>

              <div className="phone-navbar" aria-hidden="true">
                <span>⌂</span><span>⊕</span><span>▤</span><span>♡</span>
              </div>
            </div>
            <button className="phone-home" title="主屏幕" aria-label="主屏幕" />
          </div>

          <div className="phone-tabs">
            {platforms.map((item, index) => (
              <button
                key={item.id}
                className={`phone-tab ${activeIndex === index ? 'active' : ''}`}
                onClick={() => switchPlatform(index)}
              >
                {item.tab}
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
