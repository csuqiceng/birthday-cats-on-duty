/**
 * ============================================================================
 * 🐾 方案 E：《今天，猫替我值班》· 全站文案与素材总配置文件
 * ============================================================================
 * 页面里所有能看到的文字、对话、照片配文、按钮文案和片尾星空字幕都集中在这个文件里。
 * 直接修改引号内的文字后刷新网页即可生效！
 *
 * 【如何放入你亲口说的“生日快乐”语音】
 * 把录音文件放到同级 `media/` 目录（支持 `.m4a` / `.mp3` / `.wav`），
 * 然后填到下面 `birthdayCard.voiceMessage.audioSrc` 即可，例如："./media/birthday-voice.m4a"。
 */

window.CATS_ON_DUTY_CONFIG = {
  /* 浏览器标签页标题 */
  pageTitle: "今天，猫替我值班 · 致乖宝",

  /* ==========================================================================
     1. 开场：罗小黑叼来的值班纸条
     ========================================================================== */
  openingNote: {
    badge: "🐾 今日值班交接条",
    peekHint: "我叼来一张纸条，点我接过吧 ✉️",
    salutation: "乖宝：",
    lines: [
      "圆眼镜旅伴正在厨房忙，锅里正冒着烟，暂时走不开。",
      "他交代了，今天先由我替他值班招待你。",
      "这个房间里藏了 9 块记忆碎片——",
      "餐桌上的家门钥匙串、复古拍立得、新疆的馕和荧光棒，",
      "还有厨房红围裙、后面柜子上的东方明珠、玻璃老柜和墙上的两幅画，都可以点开哦。",
      "把 9 块碎片都收齐，就能拼出他最后留给你的那幅画。"
    ],
    signOff: "—— 今日值班领班 · 罗小黑",
    confirmBtn: "好，我来逛逛房间"
  },

  /* ==========================================================================
     2. 房间里的互动小彩蛋文案（厨房门 / 生日蛋糕 / 桌底荧光棒初露）
     ========================================================================== */
  kitchenDoor: {
    speaker: "厨房门后",
    lines: [
      "厨房里传来滋啦一声：「先别偷看，菜马上就好啦！」",
      "门缝里飘出一点热气，圆眼镜旅伴正系着红围裙在里头哼歌。",
      "罗小黑回头看了一眼厨房门：「他刚刚还偷问我，你找到几块碎片了。」"
    ]
  },

  /* 餐桌正中的粉色 29/30 树莓生日蛋糕（每次点击轮流说一句） */
  cakeEasterEgg: {
    lines: [
      { who: "black", text: "嘘，满圈都是 29，中间那个 30 我帮你假装没看见～ 乖宝生日快乐！" },
      { who: "grey", text: "奶油和树莓味好香，许个愿吧——今天你也是永远的 29 岁半。" },
      { who: "black", text: "偷偷数过了，一圈 29 围着一个 30，说明往后每天都还是明媚的二十几岁呀。" }
    ]
  },

  /* 第一次把藏在桌布底下的荧光棒点上餐桌时的提示语 */
  glowstickRevealLine: "咦！桌底地板上藏着东安湖那晚的荧光棒，再点一下听合唱吧～",

  /* ==========================================================================
     3. 房间里的 9 块记忆碎片（对应 3×3 拼图）
     ========================================================================== */
  tableItems: [
    {
      id: "parkKeys",
      shardIndex: 0,
      zone: "table",
      name: "家门钥匙串",
      subtitle: "家附近的公园 · 晚风与灯火阁楼",
      tag: "桌上实况 · 碎片 1",
      ambientMode: "warm",
      posterSrc: "",
      videoSrc: "./media/27-park-night-live.mp4",
      caption: "就在家附近的小公园，蓝调夜空和暖灯阁楼下，我们贴着脸笑得像刚恋爱那天。",
      storyNote: "不用跑很远，晚饭后揣着家门钥匙一起散步到附近的小公园。夜色刚暗下来，暖黄的阁楼亮着灯，抬头看天、低头看你，平凡的夜晚也发着光。",
      blackCatRemark: "罗小黑拨了拨钥匙上的绿叶吊坠：「这串钥匙天天陪你们去家附近的公园遛弯呢。」",
      defaultMuted: false
    },
    {
      id: "apron",
      shardIndex: 1,
      zone: "wall",
      name: "红围裙",
      subtitle: "成都 · 烟火小家",
      tag: "厨房实况 · 碎片 2",
      ambientMode: "warm",
      posterSrc: "./media/12-cooking-poster.jpg",
      videoSrc: "./media/12-cooking-live.mp4",
      caption: "走过很多远方，最心安的还是和你一起系上红围裙做晚饭。",
      storyNote: "一人一件红围裙，锅里咕嘟冒泡，桌上是热腾腾的菜。厨房里的这一刻，比任何大餐都让人踏实。",
      blackCatRemark: "罗小黑指了指厨房：「他现在里头系的就是这件，说今天这顿一定不翻车。」",
      defaultMuted: false
    },
    {
      id: "glowstick",
      shardIndex: 2,
      zone: "table",
      name: "荧光棒",
      subtitle: "东安湖 · 伍佰演唱会《再度重相逢》",
      tag: "现场原声 · 碎片 3",
      ambientMode: "concert",
      posterSrc: "./media/13-concert-glowstick.jpg",
      videoSrc: "./media/14-wubai-concert-web.mp4",
      bonusPhotoSrc: "./media/14-concert-selfie.jpg",
      bonusToggleLabel: "📷 看看场外合影",
      bonusBackLabel: "🎬 回到合唱现场",
      caption: "「所有花都为你开，所有景物也为了你安排……讲好了这一辈子，我们再度重相逢。」",
      storyNote: "那晚整个体育馆都在蓝色光海里一起大合唱。灯暗下来的时候，牵着你的手挥荧光棒，像把夏天唱进了永恒。",
      blackCatRemark: "罗小黑压低声音：「灯暗下来了——嘘，听东安湖那晚的合唱。」",
      defaultMuted: false
    },
    {
      id: "hutch",
      shardIndex: 3,
      zone: "wall",
      name: "胡桃木老柜",
      subtitle: "重庆洪崖洞 · 顺便翻出罗小黑大头贴",
      tag: "柜中珍藏 · 碎片 4",
      ambientMode: "warm",
      posterSrc: "./media/02-hongyadong-poster.jpg",
      videoSrc: "./media/02-hongyadong-live.mp4",
      bonusPhotoSrc: "./media/01-luoxiaohei.jpg",
      bonusToggleLabel: "🎞️ 翻出罗小黑大头贴",
      bonusBackLabel: "🎬 回到洪崖洞夜色",
      caption: "洪崖洞万家灯火再亮，镜头里也只装得下身边的你。",
      storyNote: "柜门后藏着山城晚风里的璀璨夜景，还夹着我们挤在小小的镜头里一起拍的罗小黑四格大头贴。",
      blackCatRemark: "罗小黑得意地晃了晃尾巴：「柜子里还收着你们拍的我的大头贴呢！」",
      defaultMuted: false
    },
    {
      id: "autumnFrame",
      shardIndex: 4,
      zone: "wall",
      name: "墙上的秋日画",
      subtitle: "大连 · 海边黄花丛与晚风",
      tag: "墙上藏画 · 碎片 5",
      ambientMode: "warm",
      posterSrc: "./media/05-dalian-flower-poster.jpg",
      videoSrc: "./media/05-dalian-flower-live.mp4",
      caption: "海风咸咸的，阳光暖暖的，黄花丛里笑得明媚的你把夏天酿成了电影。",
      storyNote: "墙上这幅画的颜色那么暖，就像在大连海边那片盛开的黄花丛里，你捏着一朵小花回头冲我笑的样子。",
      blackCatRemark: "罗小黑抬头看画：「这幅画后面掉出来的碎片，带着海风的味道。」",
      defaultMuted: false
    },
    {
      id: "sunsetFrame",
      shardIndex: 5,
      zone: "wall",
      name: "墙上的日落画",
      subtitle: "峨眉山 · 金顶云海第一缕光",
      tag: "墙上藏画 · 碎片 6",
      ambientMode: "warm",
      posterSrc: "./media/08-emei-sunrise-poster.jpg",
      videoSrc: "./media/08-emei-sunrise-live.mp4",
      caption: "翻山越岭等来的第一缕晨光，因为你在身旁才有了意义。",
      storyNote: "客厅最右边挂着橘色的晚霞，而记忆里最耀眼的天空，是我们在峨眉山顶裹着外套一起等太阳跳出云海的那一刻。",
      blackCatRemark: "罗小黑眯着眼：「这幅画里藏着你们看过最亮的一片天空。」",
      defaultMuted: false
    },
    {
      id: "naan",
      shardIndex: 6,
      zone: "table",
      name: "新疆的馕",
      subtitle: "新疆 · 喀什古城与西域旅拍",
      tag: "桌上实况 · 碎片 7",
      ambientMode: "warm",
      posterSrc: "./media/11-kashgar-portrait-poster.jpg",
      videoSrc: "./media/11-kashgar-portrait-live.mp4",
      bonusPhotoSrc: "./media/film-kashgar-door.jpg",
      bonusToggleLabel: "📷 看看喀什黄门合影",
      bonusBackLabel: "🎬 回到西域换装实况",
      caption: "馕香飘满古城巷口，镜头里穿民族裙的乖宝明媚得像新疆的太阳。",
      storyNote: "从一路啃着酥香的烤馕逛喀什古城，到一起换上民族服饰站在明黄木门前牵手笑，那一趟新疆的阳光至今还热乎乎的。",
      blackCatRemark: "罗小黑盯着烤馕咽了口唾沫：「香得我都想咬一口——这可是你们新疆带回来的记忆！」",
      defaultMuted: false
    },
    {
      id: "pearlTower",
      shardIndex: 7,
      zone: "wall",
      name: "东方明珠摆件",
      subtitle: "上海 · 东方明珠塔云端比心",
      tag: "柜台珍藏 · 碎片 8",
      ambientMode: "warm",
      posterSrc: "./media/21-oriental-pearl-poster.jpg",
      videoSrc: "./media/21-oriental-pearl-live.mp4",
      bonusPhotoSrc: "./media/09-shanghai-bund-poster.jpg",
      bonusToggleLabel: "📷 看看外滩夜色合影",
      bonusBackLabel: "🎬 回到明珠塔云端",
      caption: "站在高空云端对着镜头比心，江风吹过外滩的夜晚，灯火都在替我们闪亮。",
      storyNote: "白天一起登上东方明珠俯瞰整座城市，晚上又在外滩江边吹着风和它合影——只要牵着你的手，每座城市都值得反复回头看。",
      blackCatRemark: "罗小黑踮起脚尖：「这尊小东方明珠摆件，藏着你们在上海云端比心的那天哦！」",
      defaultMuted: false
    },
    {
      id: "polaroid",
      shardIndex: 8,
      zone: "table",
      name: "复古拍立得",
      subtitle: "拍立得 · 我们的 21 帧胶片卷",
      tag: "桌上胶片 · 碎片 9",
      ambientMode: "warm",
      blackCatRemark: "罗小黑轻拍拍立得：「这一卷 21 张胶片里，全是你们一路走过的光呀。」"
    }
  ],

  /* ==========================================================================
     4. 拍立得 35mm 胶片相册（21 张照片的编号与配文）
     ========================================================================== */
  filmGallery: {
    title: "拍立得 · 我们的胶片卷",
    closeRemark: "罗小黑轻拍拍立得：「这一卷胶片里，全是你们一路走过的光呀。」",
    photos: [
      { code: "01A", src: "./art/胶片/web/film-01.jpg", thumb: "./art/胶片/web/thumb-01.jpg", caption: "大连星海湾 · 捧花与海鸥的晴朗午后" },
      { code: "02A", src: "./art/胶片/web/film-02.jpg", thumb: "./art/胶片/web/thumb-02.jpg", caption: "夜色跨海大桥 · 牵手起舞的瞬间" },
      { code: "03A", src: "./art/胶片/web/film-03.jpg", thumb: "./art/胶片/web/thumb-03.jpg", caption: "星海湾夜景 · 向海风张开双臂" },
      { code: "04A", src: "./art/胶片/web/film-04.jpg", thumb: "./art/胶片/web/thumb-04.jpg", caption: "胶片大头贴 · 一起比个半边心" },
      { code: "05A", src: "./art/胶片/web/film-05.jpg", thumb: "./art/胶片/web/thumb-05.jpg", caption: "胶片大头贴 · 托下巴的俏皮合影" },
      { code: "06A", src: "./art/胶片/web/film-06.jpg", thumb: "./art/胶片/web/thumb-06.jpg", caption: "胶片大头贴 · 捏捏乖宝鼓鼓的脸颊" },
      { code: "07A", src: "./art/胶片/web/film-07.jpg", thumb: "./art/胶片/web/thumb-07.jpg", caption: "胶片大头贴 · 凑近偷看镜头里的你" },
      { code: "08A", src: "./art/胶片/web/film-08.jpg", thumb: "./art/胶片/web/thumb-08.jpg", caption: "鹅卵石海滩 · 迎着海风挥手" },
      { code: "09A", src: "./art/胶片/web/film-09.jpg", thumb: "./art/胶片/web/thumb-09.jpg", caption: "跨海大桥晴日 · 笑得发亮的自拍" },
      { code: "10A", src: "./art/胶片/web/film-10.jpg", thumb: "./art/胶片/web/thumb-10.jpg", caption: "复古有轨电车 · 窗边比耶的你" },
      { code: "11A", src: "./art/胶片/web/film-11.jpg", thumb: "./art/胶片/web/thumb-11.jpg", caption: "复古有轨电车 · 绿窗暖影里靠在一起" },
      { code: "12A", src: "./art/胶片/web/film-12.jpg", thumb: "./art/胶片/web/thumb-12.jpg", caption: "海岸砾石滩 · 一起搞怪摆拍" },
      { code: "13A", src: "./art/胶片/web/film-13.jpg", thumb: "./art/胶片/web/thumb-13.jpg", caption: "海风晴空下 · 贴脸微笑的我们" },
      { code: "14A", src: "./art/胶片/web/film-14.jpg", thumb: "./art/胶片/web/thumb-14.jpg", caption: "夜晚闪光灯 · 暗夜里最亮的笑容" },
      { code: "15A", src: "./art/胶片/web/film-15.jpg", thumb: "./art/胶片/web/thumb-15.jpg", caption: "夜风胶片 · 闪光灯下的温柔定格" },
      { code: "16A", src: "./art/胶片/web/film-16.jpg", thumb: "./art/胶片/web/thumb-16.jpg", caption: "深夜小店前 · 吃着甜筒的旅伴" },
      { code: "17A", src: "./art/胶片/web/film-17.jpg", thumb: "./art/胶片/web/thumb-17.jpg", caption: "暖光居酒屋 · 端起小茶杯竖大拇指" },
      { code: "18A", src: "./art/胶片/web/film-18.jpg", thumb: "./art/胶片/web/thumb-18.jpg", caption: "跨海大桥畔 · 挂着相机靠在栏杆边" },
      { code: "19A", src: "./art/胶片/web/film-19.jpg", thumb: "./art/胶片/web/thumb-19.jpg", caption: "盛夏黄花丛 · 举着一朵小花笑" },
      { code: "20A", src: "./art/胶片/web/film-20.jpg", thumb: "./art/胶片/web/thumb-20.jpg", caption: "大连海风里 · 头靠头的胶片自拍" },
      { code: "21A", src: "./art/胶片/web/film-21.jpg", thumb: "./art/胶片/web/thumb-21.jpg", caption: "望向跨海大桥 · 举起手机记录风景的背影" }
    ]
  },

  /* ==========================================================================
     5. 两只猫的日常互动台词
     ========================================================================== */
  cats: {
    black: {
      name: "罗小黑",
      idleLines: [
        "房间里藏了 9 块记忆碎片，到处点点看吧。",
        "弄乱了也没关系，反正今天算我值班。",
        "小灰猫爪子下压着好东西，集齐碎片它就会扒出来。"
      ],
      allDoneLines: [
        "9 块碎片全集齐啦！快看右边的小灰猫。",
        "值班完成，点开画卡听他亲口对你说吧。"
      ]
    },
    grey: {
      name: "小灰猫",
      guardingLines: [
        "喵……先集齐 9 块记忆碎片，我再把这张扒给你。",
        "再戳我一下，我就偷偷提前扒出来给你看～"
      ],
      pushCardLine: "集齐啦！给，他塞给我的画卡——点开拼完整吧。",
      afterCardLines: [
        "那幅拼起来的画里藏着他亲口录给你的话，点一下就能听见。",
        "再摸我一下，给你看我平时霸占碎花桌布的实况～"
      ],
      /* 集齐后再多次轻点小灰猫触发的彩蛋实况 */
      cameoVideo: {
        tag: "值班彩蛋",
        subtitle: "家里餐桌 · 碎花桌布上的小灰猫",
        posterSrc: "./media/26-cat-poster.jpg",
        videoSrc: "./media/26-cat-live.mp4",
        caption: "阳光落下来，小灰猫占着碎花桌布发呆——这就是我们每天最安心的小家。",
        storyNote: "平时总爱占着这张碎花桌布，今天为了替他看守最后那幅画的底卡，才勉强挪了一下爪子。",
        catRemark: "小灰猫撇了撇嘴：「拍够了没有，记得给加罐头。」",
        closeBtn: "回到画框前"
      }
    }
  },

  /* ==========================================================================
     6. 9 块拼图目标画 & 终幕生日画卡文案
     ========================================================================== */
  finalPainting: {
    imageSrc: "./media/puzzle-couple.jpg"
  },

  birthdayCard: {
    envelopeTitle: "给乖宝",
    kicker: "HAPPY BIRTHDAY · ONLY FOR YOU",
    headline: "乖宝，生日快乐。",
    subHeadline: "9 块记忆碎片，拼成了这幅装满我们声音的画。",
    paragraphs: [
      "家附近公园晚风里的暖灯阁楼、拍立得里整卷 35mm 胶片、喀什古城飘香的烤馕、上海东方明珠下的江风、一起系着红围裙做饭的傍晚、东安湖蓝光里唱完的《再度重相逢》，还有山城灯火、大连花海和峨眉山顶的日出——",
      "把这一年散落在房间每个角落的碎片拼在一起，就是我最想一直珍藏的画面。",
      "菜马上端上桌，点开这幅画里的声音，听我亲口说这一句："
    ],
    starryBtnText: "拼好啦 · 一起走到窗边看星空",
    replayAssemblyBtn: "↻ 再看碎片拼合",
    candlePrompt: "吹个小蜡烛许愿",
    candleBlownText: "愿望收到啦",

    /* 你亲口录制的生日语音设置 */
    voiceMessage: {
      audioSrc: "", // 放好录音后填这里，例如："./media/birthday-voice.m4a"
      label: "点这里，听这幅画里的声音",
      playingLabel: "画里的他正在对你说……"
    }
  },

  /* ==========================================================================
     7. 片尾 5 帧窗边看星空动画的字幕与终幕大字
     ========================================================================== */
  starryFinale: {
    backToCardBtn: "← 回到录音画",
    replayBtn: "↻ 重播 5 帧",
    finaleTitle: "乖宝，生日快乐。",
    shots: [
      {
        tag: "FRAME 01 / 05",
        caption: "拼完最后一帧，晚风轻轻推开了房间里的木窗。"
      },
      {
        tag: "FRAME 02 / 05",
        caption: "热菜还在桌上冒着气，罗小黑和小灰猫也悄悄跳上了窗台。"
      },
      {
        tag: "FRAME 03 / 05",
        caption: "流星划过银河的时候，我偷偷许了个和你有关的愿望。"
      },
      {
        tag: "FRAME 04 / 05",
        caption: "你靠在我肩头笑起来的那一秒，连月亮都变得更亮了。"
      },
      {
        tag: "FRAME 05 / 05 · 终幕",
        caption: "新的一岁，继续在我们的房间里，一起看遍所有星空和月亮。"
      }
    ]
  },

  /* ==========================================================================
     8. 弹窗通用按钮与进度提示文案
     ========================================================================== */
  uiTexts: {
    drawerCompleteTitle: "{total} / {total} 块记忆碎片已全部集齐！",
    drawerProgressTitle: "已收集 {count} / {total} 块记忆碎片",
    drawerAssembleBtn: "✨ 拼合这幅画，听他亲口说",
    drawerKeepLookingBtn: "继续逛房间找碎片",
    drawerBackToRoomBtn: "先回房间再逛逛",
    shardDropNewTitle: "掉落了记忆碎片 #{num}（收下后 {next}/{total}）",
    shardDropCollectedTitle: "记忆碎片 #{num} 已收入画框",
    collectShardBtn: "✨ 收下这块记忆碎片 ({next}/{total})",
    putBackBtn: "轻轻放回原处",
    filmCloseBtn: "收起胶片卷",
    videoSoundOn: "🔊 原声",
    videoSoundOff: "🔇 点开原声"
  },

  /* ==========================================================================
     9. 室内背景音乐设置（留空则默认播放舒缓钢琴版生日歌）
     ========================================================================== */
  music: {
    bgmUrl: "",
    defaultVolume: 0.42,
    duckedVolume: 0.08
  }
};
