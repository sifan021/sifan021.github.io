import { chromium } from 'playwright-core'

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const results = []

function check(name, ok, extra = '') {
  results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`)
}

try {
  await page.goto(process.env.SMOKE_BASE_URL || 'http://127.0.0.1:5173/', { waitUntil: 'networkidle' })

  check('首页加载', (await page.locator('.home-folder').count()) === 5)
  check('标题栏文字', (await page.locator('.title-bar-text').innerText()).includes('Portfolio.exe'))

  // 首页文件夹点击进入
  await page.locator('.home-folder').nth(0).click()
  check('首页文件夹跳转About', page.url().endsWith('/about'))

  // About 菜单切换（个性签名单独页已删除，改为兴趣爱好）
  check('个性签名菜单已删除', (await page.getByRole('button', { name: '个性签名' }).count()) === 0)
  await page.getByRole('button', { name: '兴趣爱好' }).click()
  check('About菜单切换', (await page.locator('.hobby-list').count()) === 1)
  await page.getByRole('button', { name: '基本资料' }).click()
  check('About返回基本资料', (await page.locator('.info-list').count()) === 1)

  // 两团稿纸都在电脑外部：一团在左下、一团在右侧；悬停展开，移出重新团起
  check('纸张组件左右各一个', (await page.locator('.paper-crumple').count()) === 2)
  await page.waitForFunction(() => [...document.querySelectorAll('.paper-crumple')].every((el) => el.dataset.status === 'ready'))
  check('两个纸张都已就绪', true)
  const paperPositions = await page.evaluate(() => {
    const c = document.querySelector('.about-computer').getBoundingClientRect()
    const lh = document.querySelector('.paper-left .paper-crumple-hit').getBoundingClientRect()
    const rh = document.querySelector('.paper-right .paper-crumple-hit').getBoundingClientRect()
    return {
      leftOutside: lh.right < c.left && lh.top > c.top + c.height * 0.5,
      rightOutside: rh.left > c.right && rh.top > c.top + c.height * 0.25,
    }
  })
  check('一团稿纸在电脑外部左下', paperPositions.leftOutside)
  check('一团稿纸在电脑外部右侧', paperPositions.rightOutside)
  const hitWidths = () => page.evaluate(() => [...document.querySelectorAll('.paper-crumple-hit')].map((el) => el.getBoundingClientRect().width))
  const paperContainerWidth = await page.evaluate(() => document.querySelector('.about-paper').getBoundingClientRect().width)
  const ballLimit = paperContainerWidth * 0.5
  const initialWidths = await hitWidths()
  check('两张稿纸初始都是纸团', initialWidths.every((w) => w < ballLimit), initialWidths.map(Math.round).join('/'))
  await page.locator('.paper-left .paper-crumple-hit').hover()
  await page.waitForTimeout(800)
  const hoveredWidths = await hitWidths()
  check('鼠标移入稿纸展开', hoveredWidths[0] > initialWidths[0] * 2 && hoveredWidths[1] < ballLimit, hoveredWidths.map(Math.round).join('/'))
  await page.mouse.move(0, 0)
  await page.waitForTimeout(800)
  const restoredWidths = await hitWidths()
  check('鼠标移出稿纸重新团起', restoredWidths.every((w) => w < ballLimit), restoredWidths.map(Math.round).join('/'))

  // 导航 Video + 弹窗播放
  await page.locator('.nav-item[href="/video"]').click()
  check('导航Video', page.url().endsWith('/video'))
  await page.locator('.video-card').first().waitFor()
  const vc = await page.locator('.video-card').count()
  const sr = await page.locator('.series-row').count()
  check('四个系列行', sr === 4, `count=${sr}`)
  check('视频总数12个', vc === 12, `count=${vc}`)
  const lastSeriesTitle = await page.locator('.series-row').last().locator('h3').innerText()
  check('B站混剪已改为混剪', lastSeriesTitle === '混剪', lastSeriesTitle)
  const editTitles = await page.locator('.series-row').last().locator('.video-card h4').allInnerTexts()
  check('混剪重新编号01-04', editTitles.join('/') === '混剪 01/混剪 02/混剪 03/混剪 04', editTitles.join('/'))
  check('混剪组2x2网格', (await page.locator('.series-row').last().locator('.series-videos.grid-2x2').count()) === 1)
  const mvTitles = await page.locator('.series-row').first().locator('.video-card h4').allInnerTexts()
  check('AI动画MV真实曲名', mvTitles.join('/') === '粉刷匠/丢手绢/小毛驴', mvTitles.join('/'))
  const varietyTitles = await page.locator('.series-row').nth(1).locator('.video-card h4').allInnerTexts()
  check('音乐微综艺真实标题', varietyTitles.join('/') === '书包与工牌的Melody 预告片/书包与工牌的Melody 正片', varietyTitles.join('/'))
  const dyPortraitCards = await page.locator('.series-row').nth(2).locator('.video-card.portrait').count()
  check('抖音卡片竖屏', dyPortraitCards === 3, `count=${dyPortraitCards}`)
  await page.locator('.video-card').first().click()
  check('视频弹窗打开', (await page.locator('.video-modal').count()) === 1)
  const modalInViewport = await page.evaluate(() => {
    const r = document.querySelector('.video-modal').getBoundingClientRect()
    return r.top >= 0 && r.bottom <= window.innerHeight
  })
  check('弹窗完整位于视口内', modalInViewport)
  const realVideoSrc = await page.locator('.video-modal video').getAttribute('src')
  check('AI动画MV播放真实视频', !!realVideoSrc && realVideoSrc.includes('mv-fen-shua-jiang.mp4'), realVideoSrc || '')
  await page.locator('.stage-play').click()
  check('视频进入播放状态', (await page.locator('.video-stage.playing').count()) === 1)
  await page.locator('.video-modal .win-close').click()
  check('视频弹窗关闭', (await page.locator('.video-modal').count()) === 0)
  await page.locator('.video-card').nth(3).click()
  const varietySrc = await page.locator('.video-modal video').getAttribute('src')
  check('微综艺播放真实视频', !!varietySrc && varietySrc.includes('variety-melody-trailer.mp4'), varietySrc || '')
  await page.locator('.video-modal .win-close').click()
  await page.locator('.video-card').nth(5).click()
  const dySrc = await page.locator('.video-modal video').getAttribute('src')
  check('抖音短视频播放真实视频', !!dySrc && dySrc.includes('douyin-1.mp4'), dySrc || '')
  check('抖音弹窗竖屏', (await page.locator('.video-modal-portrait .video-stage.portrait').count()) === 1)
  await page.locator('.video-modal .win-close').click()
  await page.locator('.video-card').nth(8).click()
  const editSrc = await page.locator('.video-modal video').getAttribute('src')
  check('混剪播放真实视频', !!editSrc && editSrc.includes('edit-2.mp4'), editSrc || '')
  await page.locator('.video-modal .win-close').click()

  // 导航 Music + 播放控制
  await page.locator('.nav-item[href="/music"]').click()
  check('导航Music', page.url().endsWith('/music'))
  await page.locator('.lyric-line').first().waitFor()
  const cases = await page.locator('.album-case').count()
  check('五个专辑盒', cases === 5, `count=${cases}`)
  check('封面已全部填入', (await page.locator('.cover-empty').count()) === 0 && (await page.locator('.music-page img').count()) >= 6)
  const lc = await page.locator('.lyric-line').count()
  const ac = await page.locator('.lyric-line.active').count()
  check('字幕行数', lc >= 2, `count=${lc}`)
  check('当前字幕高亮', ac === 1, `count=${ac}`)
  await page.locator('.player-btn.main').click()
  await page.waitForTimeout(1200)
  const time = await page.locator('audio').evaluate((el) => el.currentTime)
  check('音频播放推进', time > 0, `currentTime=${time.toFixed(2)}`)
  check('唱片旋转', (await page.locator('.vinyl.spinning').count()) === 1)
  const beforeTrack = await page.locator('.track-name').innerText()
  await page.getByRole('button', { name: '下一首' }).click()
  const afterTrack = await page.locator('.track-name').innerText()
  check('上一首下一首切歌', beforeTrack !== afterTrack, `${beforeTrack} -> ${afterTrack}`)

  let total = 0
  for (let i = 0; i < 5; i++) {
    await page.locator('.album-case').nth(i).click()
    total += await page.locator('.track-item').count()
  }
  check('曲目总数31首', total === 31, `count=${total}`)

  await page.locator('.album-case').nth(3).click()
  await page.waitForTimeout(300)
  check('点击专辑盒切换系列', (await page.locator('.track-shelf-title').innerText()).includes('韩语抒情'))
  check('专辑盒激活状态', (await page.locator('.album-case.active').count()) === 1)
  check('专辑盒切换音频源', (await page.locator('audio').getAttribute('src')).includes('track-30'))
  check('韩语专辑只有1首', (await page.locator('.track-item').count()) === 1)

  await page.locator('.album-case').nth(0).click()
  await page.locator('.track-item').nth(4).click()
  await page.waitForTimeout(300)
  check('点选具体曲目', (await page.locator('.track-name').innerText()).includes('王老先生'))
  check('字幕跟随歌曲切换', (await page.locator('.lyric-line').first().innerText()).includes('王老先生'), `first=${await page.locator('.lyric-line').first().innerText()}`)
  check('底部字幕条跟随', (await page.locator('.now-lyric').innerText()).includes('王老先生'))

  // 导航 New Media + 手机切换（无 B站）
  await page.locator('.nav-item[href="/new-media"]').click()
  check('导航NewMedia', page.url().endsWith('/new-media'))
  await page.locator('.phone-tab').first().waitFor()
  const tabCount = await page.locator('.phone-tab').count()
  check('三个平台无B站', tabCount === 3, `count=${tabCount}`)
  check('微博5张照片位', (await page.locator('.photo-slide').count()) === 5)
  await page.waitForFunction(
    () => [...document.querySelectorAll('.photo-slide img')].every((i) => i.complete && i.naturalWidth > 0),
    null,
    { timeout: 15000 },
  )
  const loadedPhotos = await page.locator('.photo-slide img').evaluateAll((imgs) => imgs.filter((i) => i.complete && i.naturalWidth > 0).length)
  check('微博照片已填入', loadedPhotos === 5, `loaded=${loadedPhotos}`)
  check('底部数据已移除', (await page.locator('.post-stats').count()) === 0)
  check('手机账号栏已删除', (await page.locator('.post-header').count()) === 0)
  const coreText = await page.locator('.strategy-core').innerText()
  check('微博核心思路已替换', coreText.includes('以对标研究为基础') && coreText.includes('以用户兴趣为切入点'), coreText)
  check('微博运营步骤五项', (await page.locator('.strategy-step').count()) === 5)
  await page.mouse.move(0, 0)
  await page.waitForTimeout(250)
  const arrowHidden = await page.locator('.photo-arrow.next').evaluate((el) => getComputedStyle(el).opacity === '0')
  check('箭头默认隐藏', arrowHidden)
  await page.locator('.phone-screen').hover()
  await page.waitForTimeout(250)
  const arrowShown = await page.locator('.photo-arrow.next').evaluate((el) => getComputedStyle(el).opacity === '1')
  check('悬停屏幕显示箭头', arrowShown)
  const bubbleOutside = await page.evaluate(() => {
    const b = document.querySelector('.post-bubble').getBoundingClientRect()
    const s = document.querySelector('.phone-screen').getBoundingClientRect()
    return b.left >= s.right - 4 && getComputedStyle(document.querySelector('.post-bubble')).opacity === '1'
  })
  check('标题气泡在屏幕外且常显', bubbleOutside)
  const hintSmall = await page.locator('.scroll-hint').evaluate((el) => {
    const r = el.getBoundingClientRect()
    return r.width <= 20 && r.height <= 26
  })
  check('下滑提示小巧', hintSmall)
  const firstPhoto = await page.locator('.photo-slide.active img').getAttribute('src')
  await page.locator('.photo-arrow.next').click()
  await page.waitForTimeout(200)
  const nextPhoto = await page.locator('.photo-slide.active img').getAttribute('src')
  check('右箭头切换照片', firstPhoto !== nextPhoto, `${firstPhoto} -> ${nextPhoto}`)
  const before = await page.locator('.post-bubble h3').innerText()
  const stepsBefore = await page.locator('.strategy-step h3').first().innerText()
  await page.locator('.phone-tab').nth(1).click()
  await page.locator('.photo-slide').first().waitFor()
  const after = await page.locator('.post-bubble h3').innerText()
  const stepsAfter = await page.locator('.strategy-step h3').first().innerText()
  check('手机作品切换', before !== after, `${before} -> ${after}`)
  check('运营思路随平台切换', stepsBefore !== stepsAfter, `${stepsBefore} -> ${stepsAfter}`)
  check('小红书1张照片位', (await page.locator('.photo-slide').count()) === 1)
  await page.waitForFunction(() => { const i = document.querySelector('.photo-slide.active img'); return i && i.complete && i.naturalWidth > 0 })
  const xhsSrc = await page.locator('.photo-slide.active img').getAttribute('src')
  check('小红书照片已填入', !!xhsSrc && xhsSrc.includes('xhs-post-1.jpg'), xhsSrc || '')
  const xhsCore = await page.locator('.strategy-core').innerText()
  check('小红书内容主张已替换', xhsCore.includes('有网感的内容表达') && xhsCore.includes('高效率的信息传达'), xhsCore)
  const xhsTitles = await page.locator('.strategy-step h3').allInnerTexts()
  check('小红书运营步骤四项', xhsTitles.length === 4 && xhsTitles[0].includes('热点借势') && xhsTitles[3].includes('运营理念'), xhsTitles.join('/'))
  const xhsFits = await page.evaluate(() => {
    const s = document.querySelector('.photo-stage')
    return s.scrollHeight === s.clientHeight
  })
  check('小红书图片完整放入屏幕', xhsFits)
  check('单张无箭头', (await page.locator('.photo-arrow').count()) === 0)
  await page.locator('.phone-tab').nth(2).click()
  await page.locator('.photo-slide').first().waitFor()
  check('抖音2张照片位', (await page.locator('.photo-slide').count()) === 2)
  await page.waitForFunction(() => [...document.querySelectorAll('.photo-slide img')].every((i) => i.complete && i.naturalWidth > 0))
  const dyPhotos = await page.locator('.photo-slide img').evaluateAll((imgs) => imgs.map((i) => i.getAttribute('src')))
  check('抖音照片已填入', dyPhotos.length === 2 && dyPhotos[0].includes('douyin-post-1.jpg') && dyPhotos[1].includes('douyin-post-2.jpg'), dyPhotos.join('/'))
  const dyCore = await page.locator('.strategy-core').innerText()
  check('抖音内容主张已替换', dyCore.includes('身份差异化') && dyCore.includes('视听优化'), dyCore)
  const dyTitles = await page.locator('.strategy-step h3').allInnerTexts()
  check('抖音运营步骤五项', dyTitles.length === 5 && dyTitles[0].includes('垂直定位') && dyTitles[4].includes('运营理念'), dyTitles.join('/'))
  const dyScrollable = await page.evaluate(() => {
    const s = document.querySelector('.photo-stage')
    return s.scrollHeight > s.clientHeight
  })
  check('抖音长图可下滑', dyScrollable)

  // 导航 Projects + 详情弹窗
  await page.locator('.nav-item[href="/projects"]').click()
  check('导航Projects', page.url().endsWith('/projects'))
  await page.locator('.project-card').first().waitFor()
  const pc = await page.locator('.project-card').count()
  check('项目卡片数量', pc === 4, `count=${pc}`)
  await page.locator('.project-card').first().click()
  check('游戏弹窗打开', (await page.locator('.game-modal').count()) === 1)
  check('游戏iframe路径', (await page.locator('.game-frame').getAttribute('src')) === '/games/mosquito.html')
  await page.locator('.game-detail-btn').click()
  check('游戏弹窗可切回项目档案', (await page.locator('.project-modal').count()) === 1)
  check('蚊子详情有标题', (await page.getByText('LISTEN & SWAT｜原创休闲游戏策划').count()) > 0)
  check('蚊子详情有项目简介', (await page.getByText('项目简介').count()) > 0)
  check('蚊子详情有核心玩法设计', (await page.getByText('核心玩法设计').count()) > 0)
  check('蚊子详情有创意亮点', (await page.getByText('创意亮点').count()) > 0)
  check('蚊子详情玩法条目', (await page.locator('.project-modal .project-detail-section ul li').count()) === 5)
  await page.locator('.project-modal .win-close').click()
  check('项目弹窗关闭', (await page.locator('.project-modal').count()) === 0)

  await page.locator('.project-card').nth(1).click()
  check('项目详情弹窗', (await page.locator('.project-modal').count()) === 1)
  check('详情含项目背景', (await page.getByText('项目背景').count()) > 0)
  await page.locator('.project-modal .win-close').click()
  check('项目弹窗关闭', (await page.locator('.project-modal').count()) === 0)

  await page.locator('.project-card').nth(2).click()
  check('麦咭项目只展示全文', (await page.locator('.project-full-text').count()) === 1 && (await page.getByText('项目背景').count()) === 0)
  await page.locator('.project-modal .win-close').click()
  check('项目弹窗关闭', (await page.locator('.project-modal').count()) === 0)

  await page.locator('.project-card').nth(3).click()
  check('校园项目展示全文', (await page.locator('.project-full-text').count()) === 1)
  check('校园项目两张照片', (await page.locator('.project-photos img').count()) === 2)
  await page.locator('.project-modal .win-close').click()
  check('项目弹窗关闭', (await page.locator('.project-modal').count()) === 0)

  // 留言板：打字机投递箱、云端投递、访客隔离、后台入口
  await page.locator('.nav-item[href="/guestbook"]').click()
  check('导航Guestbook', page.url().endsWith('/guestbook'))
  await page.locator('.guestbook-page').waitFor()
  check('打字机存在', (await page.locator('.typewriter-machine').count()) === 1)
  check('卷纸存在', (await page.locator('.paper-sheet').count()) === 1)
  check('键盘按键存在', (await page.locator('.type-key').count()) === 26)
  check('音效开关存在', (await page.locator('.sound-toggle').count()) === 1)
  check('留言墙已删除', (await page.locator('.wall-side').count()) === 0)
  check('欢迎语存在', (await page.locator('.paper-welcome').innerText()).includes('老师您好'))
  check('打字机提示存在', (await page.locator('.guestbook-tip').count()) === 1)
  check('站长后台入口存在', (await page.locator('.admin-entry').count()) === 1)
  const visitorId = await page.evaluate(() => localStorage.getItem('chaosifan-visitor-id'))
  check('访客标识已生成', !!visitorId && /^[A-Za-z0-9_-]{8,64}$/.test(visitorId))
  // 打字触发卷纸动画与音效开关切换
  await page.locator('#guestbook-text').fill('这是一条自动化测试留言')
  const hasFeedClass = await page.locator('.paper-sheet').evaluate((el) => el.classList.contains('paper-feed'))
  check('打字触发卷纸动画', hasFeedClass)
  await page.locator('.sound-toggle').click()
  check('音效可切换', (await page.locator('.sound-toggle').innerText()).includes('音效关'))
  await page.locator('.type-submit').click()
  await page.waitForFunction(() => document.body.innerText.includes('投递成功'), { timeout: 15000 })
  check('投递成功提示', true)
  // 云端隔离：本访客能读到，其他访客标识读不到
  const isolation = await page.evaluate(async (vid) => {
    const base = 'https://sifan-guestbook-api.chaojunsheng.workers.dev'
    const mine = await (await fetch(`${base}/api/messages?visitorId=${vid}`)).json()
    const other = await (await fetch(`${base}/api/messages?visitorId=visitorOther9999`)).json()
    return {
      mineHas: (mine.messages || []).some((m) => m.content === '这是一条自动化测试留言'),
      otherEmpty: (other.messages || []).length === 0,
      myId: (mine.messages || []).find((m) => m.content === '这是一条自动化测试留言')?.id,
    }
  }, visitorId)
  check('云端：本人可读到留言', isolation.mineHas)
  check('云端：其他访客看不到留言', isolation.otherEmpty)
  // 清理测试留言（访客按 visitorId 删自己的）
  await page.evaluate(async ({ vid, id }) => {
    const base = 'https://sifan-guestbook-api.chaojunsheng.workers.dev'
    await fetch(`${base}/api/messages/${id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visitorId: vid }),
    })
  }, { vid: visitorId, id: isolation.myId })
  // 后台：错误密码被拒（正确密码只存 Cloudflare secret，不写进代码）
  await page.locator('.admin-entry').click()
  await page.locator('.admin-panel').waitFor()
  await page.locator('.admin-input').fill('wrong-password')
  await page.locator('.admin-login-btn').click()
  await page.waitForFunction(() => document.body.innerText.includes('密码错误'))
  check('后台错误密码被拒绝', (await page.locator('.admin-input').count()) === 1)
  await page.locator('.admin-panel .win-btn').click()

  // 窗口按钮
  await page.locator('.title-bar-buttons .win-btn').first().click()
  check('最小化按钮', (await page.getByRole('button', { name: '恢复窗口' }).count()) === 1)
  await page.getByRole('button', { name: '恢复窗口' }).click()
  check('恢复窗口', (await page.locator('.page-area').count()) === 1)

  // 移动端适配
  await page.setViewportSize({ width: 375, height: 812 })
  await page.waitForTimeout(300)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  check('移动端无横向溢出', overflow <= 2, `overflow=${overflow}`)
} catch (error) {
  results.push(`FAIL  测试异常 — ${error.message}`)
} finally {
  console.log(results.join('\n'))
  await browser.close()
}
