import { useState } from 'react'
import { StarIcon } from '../components/Icons.jsx'
import { maijiFullText } from './maiji-full-text.js'
import { campusFullText } from './campus-full-text.js'
import './PersonalProjects.css'

const projects = [
  {
    no: '01',
    title: '听声拍蚊子游戏',
    subtitle: '游戏策划 / 交互设计 / 宣传海报',
    cover: '/assets/project-1.png',
    playable: '/games/mosquito.html',
    tagline: 'LISTEN & SWAT｜原创休闲游戏策划',
    meta: [
      { label: '项目类型', value: '休闲益智 / 声音互动 / 闯关游戏' },
      { label: '游戏平台', value: '手机端 / Web' },
      { label: '核心玩法', value: '听声定位 · 寻找蚊子 · 点击拍打' },
    ],
    backgroundTitle: '项目简介',
    background: '《听声拍蚊子》是一款以夜间灭蚊为主题的互动休闲游戏。玩家扮演一位深夜被蚊子骚扰的睡眠者，通过声音判断蚊子的位置，并在限定时间内找到并拍死所有蚊子，守护自己的睡眠。\n游戏以日常生活中的灭蚊经历为灵感，将声音定位、限时挑战和趣味反馈结合起来，打造轻松、有趣且具有一定挑战性的游戏体验。',
    ideaTitle: '核心玩法设计',
    idea: [
      '听声定位：利用蚊子声音引导玩家判断其所在位置。',
      '限时挑战：每关设定固定蚊子数量，玩家需要在规定时间内完成消灭任务。',
      '难度递增：随着关卡推进，蚊子数量逐渐增加，提升游戏挑战性。',
      '辅助道具：每关提供2次开灯机会，短暂照亮卧室并显示存活蚊子的位置，但蚊子仍有概率飞走。',
      '趣味反馈：设置吸血蚊机制，击杀吸血蚊会出现血迹特效；挑战失败则触发人物被蚊子咬醒、满身红包的趣味结局。',
    ],
    resultTitle: '创意亮点',
    result: '以真实生活场景为切入点，将普通的灭蚊行为转化为游戏任务。通过夜晚与开灯两种视觉状态、声音引导、限时机制及夸张的胜负反馈，增强游戏的沉浸感、趣味性与重复挑战动力。',
  },
  {
    no: '02',
    title: 'GS25品牌PR策划',
    subtitle: '品牌PR策划 · 品牌差异化 / 服务创新',
    cover: '/assets/project-2.png',
    background: '以韩国便利店市场中 GS25 与 CU 的竞争同质化为切入点，关注 GS25 现有数字化服务中“商品保管与群组共享”的延展可能。项目围绕 20 代大学生及单人消费群体，提出“1+1 优惠共享服务”，尝试把传统的个人促销消费转化为更灵活的共享型消费体验。',
    idea: [
      '核心洞察：“想享受 1+1 的优惠，但其实只需要一份。”消费者需要的不是更多商品，而是更灵活、更符合实际需求的优惠方式。',
      '核心创意：“一起分享，让便利更进一步（함께 나누는 편리함）”——让每一份优惠，都找到需要它的人。',
      '服务机制：依托 우리동네GS APP，消费者 A 购买 1+1 商品后登记一件至共享专区；消费者 B 支付 1,000 韩元并到店领取，完成后 A 获得 1,000 韩元 APP 积分。',
      '品牌定位：必要的自己购买，优惠的共同分享。将既有 APP 功能转化为更容易被感知的共享消费体验。',
    ],
    process: [
      '对比 GS25 与 CU 在商品与促销、数字化服务、商品保管等方面的异同，锁定差异化机会。',
      '梳理 20 代大学生、单人消费群体与注重优惠的年轻消费者的真实消费困扰。',
      '设计“发布共享 → 独立支付 → 到店领取并结算”的 1+1 优惠共享三步流程与示例消费结果。',
      '规划三阶段传播策略：认知建立、服务推广、口碑扩散，并匹配 Instagram、TikTok/Reels、小红书、우리동네GS APP、大学校园社群与线下门店渠道。',
      '建立品牌认知、用户参与、服务转化、使用效果、品牌价值五类建议评估指标。',
    ],
    result: '输出一份结构完整的品牌 PR 策划方案，包含竞品分析、消费者洞察、服务创意、传播策略与效果评估。1+1 优惠共享、支付托管与积分结算均为创意机制示例，并非 GS25 已上线功能，实际落地仍需验证系统、财务、库存与消费者权益等条件。让优惠不再受限于一个人的消费需求。',
  },
  {
    no: '03',
    title: '麦咭嗨唱会推广方案',
    subtitle: '线上方案＋线下方案',
    cover: '/assets/project-3.png',
    fullText: maijiFullText,
  },
  {
    no: '04',
    title: '校园活动策划与执行',
    subtitle: '校园活动 / 团队协作 / 现场执行',
    cover: '/assets/project-4.png',
    fullText: campusFullText,
    photos: ['/assets/campus-event-1.jpg', '/assets/campus-event-2.jpg'],
  },
]

function GameModal({ project, onClose, onDetail }) {
  return (
    <div className="modal-backdrop game-backdrop" onClick={onClose}>
      <div className="modal-window game-modal" onClick={(e) => e.stopPropagation()}>
        <div className="window-title-bar">
          <span>
            {project.title}.exe · 点右上角「项目详情」看策划
          </span>
          <div className="game-title-actions">
            <button className="win-btn game-detail-btn" onClick={onDetail} aria-label="查看项目详情">
              项目详情
            </button>
            <button className="win-btn win-close" onClick={onClose} aria-label="关闭">
              ×
            </button>
          </div>
        </div>
        <div className="game-frame-wrap">
          <iframe
            className="game-frame"
            src={project.playable}
            title={project.title}
            allow="autoplay; fullscreen"
          />
        </div>
      </div>
    </div>
  )
}

function ProjectModal({ project, onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-window project-modal" onClick={(e) => e.stopPropagation()}>
        <div className="window-title-bar">
          <span>
            项目档案 {project.no}：{project.title}
          </span>
          <button className="win-btn win-close" onClick={onClose} aria-label="关闭">
            ×
          </button>
        </div>
        <div className="modal-body project-modal-body">
          <div className="project-modal-head">
            <img src={project.cover} alt={project.title} />
            <div>
              <h2>{project.title}</h2>
              <p>{project.subtitle}</p>
            </div>
          </div>

          {project.tagline && (
            <div className="project-detail-section project-tagline">
              <strong>{project.tagline}</strong>
            </div>
          )}
          {project.meta?.length > 0 && (
            <div className="project-detail-section project-meta">
              {project.meta.map((item) => (
                <p key={item.label}><strong>{item.label}：</strong>{item.value}</p>
              ))}
            </div>
          )}
          {project.background && (
            <div className="project-detail-section">
              <h3>◈ {project.backgroundTitle || '项目背景'}</h3>
              {project.background.split('\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          )}
          {project.idea?.length > 0 && (
            <div className="project-detail-section">
              <h3>◈ {project.ideaTitle || '策划思路'}</h3>
              <ul>
                {project.idea.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
          {project.process?.length > 0 && (
            <div className="project-detail-section">
              <h3>◈ 执行过程</h3>
              <ol>
                {project.process.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            </div>
          )}
          {project.result && (
            <div className="project-detail-section">
              <h3>◈ {project.resultTitle || '成果'}</h3>
              <p>{project.result}</p>
            </div>
          )}
          {project.fullText && (
            <div className="project-detail-section">
              <div className="project-full-text">{project.fullText}</div>
            </div>
          )}
          {project.photos?.length > 0 && (
            <div className="project-detail-section">
              <div className="project-photos">
                {project.photos.map((photo) => (
                  <img key={photo} src={photo} alt="活动现场照片" />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function PersonalProjects() {
  const [active, setActive] = useState(null)
  const [playing, setPlaying] = useState(null)

  const openProject = (project) => {
    if (project.playable) setPlaying(project)
    else setActive(project)
  }

  return (
    <div className="projects-page">
      <div className="page-heading">
        <StarIcon className="page-heading-icon" color="#f6d979" />
        <h1>个人项目<span className="en">/ Personal Projects</span></h1>
        <StarIcon className="star" color="#f6d979" />
      </div>

      <div className="project-grid">
        {projects.map((project) => (
          <button key={project.no} className="project-card" onClick={() => openProject(project)}>
            <span className="project-no">{project.no}</span>
            <div className="project-cover">
              <img src={project.cover} alt={project.title} />
            </div>
            <h3>{project.title}</h3>
            <p>{project.subtitle}</p>
            <span className="project-more">{project.playable ? '点击直接玩 →' : '点击查看详情 →'}</span>
          </button>
        ))}
      </div>

      <div className="project-cd-decor" aria-hidden="true" />

      {active && <ProjectModal project={active} onClose={() => setActive(null)} />}
      {playing && (
        <GameModal
          project={playing}
          onClose={() => setPlaying(null)}
          onDetail={() => {
            setPlaying(null)
            setActive(playing)
          }}
        />
      )}
    </div>
  )
}
