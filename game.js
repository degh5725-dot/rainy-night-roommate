/* 雨夜合租 · 互动剧情与游戏逻辑 */
(() => {
  'use strict';

  const SAVE_KEY = 'rain-night-roommate-save-v2';
  const STAT_KEYS = ['heart', 'trust', 'desire'];
  const STAT_LABELS = { heart: '心动', trust: '信任', desire: '欲念' };
  const DEFAULT_STATS = { heart: 35, trust: 40, desire: 20 };
  const START_NODE = 'intro';

  const ACT_META = {
    1: { pill: '第一幕 · 雨夜', art: 'ACT I · 雨夜', time: '22:41' },
    2: { pill: '第二幕 · 烛光', art: 'ACT II · 烛光', time: '23:26' },
    3: { pill: '第三幕 · 失控', art: 'ACT III · 失控', time: '00:12' }
  };

  const SPEAKER_META = {
    '沈棠': '29 岁 · 成年人',
    '你': '28 岁 · 成年人',
    '旁白': '雨夜 · 室内'
  };

  const state = {
    pronoun: 'male',
    stats: { ...DEFAULT_STATS },
    nodeId: START_NODE,
    dice: null,
    inGame: false,
    screen: 'title',
    soundOn: false
  };

  // 根据玩家视角返回对应文本
  const g = (maleText, femaleText) => (state.pronoun === 'female' ? femaleText : maleText);

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  // DOM 引用
  const body = document.body;
  const titleScreen = $('#titleScreen');
  const gameScreen = $('#gameScreen');
  const endingScreen = $('#endingScreen');
  const homeBtn = $('#homeBtn');
  const resumeBtn = $('#resumeBtn');
  const resumeMeta = $('#resumeMeta');
  const gate = $('#gate');
  const gateMain = $('#gateMain');
  const gateClosed = $('#gateClosed');
  const artPanel = $('#artPanel');
  const artSvg = $('.art-svg');
  const artAct = $('#artAct');
  const artTime = $('#artTime');
  const heatLabel = $('#heatLabel');
  const actPill = $('#actPill');
  const progressDots = $('#progressDots');
  const statsRow = $('#statsRow');
  const storyScroll = $('#storyScroll');
  const storyContent = $('#storyContent');
  const footHint = $('#footHint');
  const fxLayer = $('#fxLayer');
  const toastStack = $('#toastStack');
  const soundBtn = $('#soundBtn');
  const soundLabel = $('#soundLabel');
  const endingRank = $('#endingRank');
  const endingTitle = $('#endingTitle');
  const endingQuote = $('#endingQuote');
  const endHeart = $('#endHeart');
  const endTrust = $('#endTrust');
  const endDesire = $('#endDesire');

  // ---------------------------------------------------------------------------
  // 剧情节点
  // ---------------------------------------------------------------------------
  const NODES = {
    intro: {
      act: 1, visual: 'living', speaker: '旁白',
      kicker: '第一幕 · 雨夜 / 合租第 47 天',
      title: '门开后，是停电的夜',
      text: '暴雨把整座城浇成一片模糊的霓虹。你拎着两瓶冰过的白葡萄酒爬上六楼时，整栋楼刚好停电。\n\n钥匙刚转半圈，门就从里面开了。一点烛光在黑暗里晃，沈棠站在餐桌边，头发还滴着水，宽松的白衬衫被热气蒸得半透，贴在肩头。她瞄了一眼你手里的酒，唇角慢慢弯起来。\n\n“来得正好。酒放下，人过来。”',
      choices: [
        { label: '把酒放下，顺手接过她手里的毛巾替她擦头发。', tag: '温柔', effect: { heart: 5, trust: 6 }, next: 'intro_towel' },
        { label: '靠在门框上看她：“沈棠，你穿成这样，是专门等我？”', tag: '撩拨', effect: { desire: 8, heart: 3 }, next: 'intro_tease' },
        { label: '先确认门窗都关好，再去检查电闸。', tag: '可靠', effect: { trust: 7, desire: 2 }, next: 'intro_check' }
      ]
    },

    intro_towel: {
      act: 1, visual: 'living', speaker: '沈棠',
      kicker: '第一拍 / 毛巾与指尖',
      title: '手挺稳',
      text: '你把酒放到桌上，顺手接过她手里的毛巾，覆在她还在滴水的发顶。\n\n她僵了一拍，随后慢慢松了肩。你擦得很轻，指尖偶尔碰到她耳后，她就微微偏过头，呼吸落得更低。\n\n“手挺稳。”她抬眼看你，声音里带着一点没藏好的笑，“练过？”\n\n她没躲，反而往你的掌心里靠了一点。',
      next: 'wine', nextLabel: '把毛巾放下'
    },

    intro_tease: {
      act: 1, visual: 'living', speaker: '沈棠',
      kicker: '第一拍 / 门框边的话',
      title: '你敢接吗',
      text: '“沈棠，”你靠在门框上，目光在她湿透的衬衫领口停了一瞬，“你穿成这样，是专门等我？”\n\n她没恼，反而走近半步。湿发上的潮气扑到你脸上，她抬手，慢条斯理地把你领口拽松了一点。\n\n“是又怎样？”她仰起脸，眼睛在烛光里亮得很，“你敢接吗？”',
      next: 'wine', nextLabel: '把门带上'
    },

    intro_check: {
      act: 1, visual: 'living', speaker: '沈棠',
      kicker: '第一拍 / 一间屋子的安全感',
      title: '可靠的人',
      text: '你先把酒放下，绕着客厅检查了一圈：窗户闩紧，阳台门锁好，又去电闸箱看了一眼。回来时，沈棠已经点好两支蜡烛，酒也开了。\n\n她把一只杯子推到你面前：“挺可靠。”\n\n烛火在她眼底跳了一下。\n\n“可靠的人，玩输了可别赖账。”',
      next: 'wine', nextLabel: '接过酒杯'
    },

    wine: {
      act: 1, visual: 'living', speaker: '沈棠',
      kicker: '第一幕 · 雨夜 / 第二拍',
      title: '长夜漫漫，玩点别的',
      text: '雨声把整间屋子围得很紧。手机没有信号，楼下便利店早就关门，冰箱里只剩半盒草莓和一盏将熄未熄的应急灯。\n\n沈棠抿了一口酒，身体往沙发里陷了陷，赤着的脚踝在烛光里白得晃眼。\n\n“长夜漫漫。”她转着杯子看你，“要不要玩点别的？我有个骰子。输的人，今晚要听赢的人一句话。”\n\n她顿了顿，又补上一句：“不想做可以喊停。喊停的人不用喝酒。”',
      choices: [
        { label: '帮她把骰子拿过来：“先说好，愿赌服输。”', tag: '应战', effect: { desire: 5, heart: 3 }, next: 'dice_table' },
        { label: '“喊停不用喝酒？”你笑了一下，“那你可别硬撑。”', tag: '挑衅', effect: { heart: 4, trust: 3, desire: 4 }, next: 'dice_table' },
        { label: '“规则你定，可加一条——每一条都得两个人都愿意。”', tag: '尊重', effect: { trust: 8, heart: 5 }, next: 'dice_table' }
      ]
    },

    dice_table: {
      type: 'dice', act: 2, visual: 'candle',
      title: '烛光骰子'
    },

    post_dice: {
      act: 2, visual: 'candle', speaker: '沈棠',
      kicker: '第二幕 · 烛光 / 骰子停住之后',
      title: '还继续吗',
      text: '蜡烛烧短了一截，酒瓶空了一半。沈棠盘腿坐在沙发上，白衬衫从一边肩头滑下去，里面什么也没穿，锁骨下方那片白皙随着呼吸轻轻起伏。她没去拉，只看着你。\n\n刚才的玩笑还停在空气里，她的耳根却已经红透了。\n\n“还继续吗？”她问，声音比刚才轻，却更稳，“在这里停，也可以。我不会笑你。”',
      choices: [
        { label: '“继续。今晚我来。”', tag: '接管', effect: { desire: 8, heart: 4 }, next: 'consent_yes' },
        { label: '“继续。不过先告诉我，你想要什么。”', tag: '询问', effect: { trust: 8, desire: 6 }, next: 'consent_talk' },
        { label: '“先停一下。让我抱抱你。”', tag: '温柔', effect: { trust: 8, heart: 6 }, next: 'pause_cuddle' }
      ]
    },

    consent_talk: {
      act: 2, visual: 'candle', speaker: '沈棠',
      kicker: '第二幕 · 烛光 / 她亲口说',
      title: '它说了算',
      text: '“想被你看着。”她盯着你的眼睛，一字一句，“想让你别那么规矩，又别真的弄疼我。”\n\n她握住你的手，按在自己胸口。隔着薄薄的衬衫，心跳快得像要撞出来。\n\n“听见了吗？”她声音有点抖，眼睛却没躲，“它说了算。”',
      next: 'bed_kiss', nextLabel: '把她抱起来'
    },

    consent_yes: {
      act: 2, visual: 'candle', speaker: '沈棠',
      kicker: '第二幕 · 烛光 / 那还等什么',
      title: '那还等什么',
      text: '她笑了一下，抬手把衬衫仅剩的扣子全部解开。烛光落在她胸口，乳尖被空气激得微微发硬。\n\n她没遮，反而握住你的手，往自己身前带。\n\n“那还等什么。”\n\n她的掌心很烫，声音却轻得像叹气。你俯身时，闻到她颈间淡淡的酒气和沐浴露的味道。',
      next: 'bed_kiss', nextLabel: '把她抱进卧室'
    },

    pause_cuddle: {
      act: 2, visual: 'candle', speaker: '沈棠',
      kicker: '第二幕 · 烛光 / 停一下也可以',
      title: '真的很会扫兴',
      text: '你把她拉进怀里，下巴抵着她的发顶。雨声顿时显得很远。\n\n她僵了一瞬，随后整个人软下来，手臂环住你的腰。\n\n“你这个人……”她闷闷地说，“真的很会扫兴。”\n\n过了很久，她抬起头，鼻尖蹭了蹭你的下巴。烛光落进她眼里，她的声音很轻：“不过，我现在更想要你了。”',
      choices: [
        { label: '吻她：“那就不停了。”', tag: '继续', effect: { heart: 4, desire: 8 }, next: 'consent_yes' },
        { label: '只是抱紧她，听一夜雨。', tag: '停下', effect: { trust: 6, heart: 4 }, next: 'soft_night' }
      ]
    },

    soft_night: {
      act: 2, visual: 'candle', speaker: '旁白', endingSoft: true,
      kicker: '第二幕 · 烛光 / 另一条路',
      title: '听一夜雨',
      text: '你把她往怀里带了带，只抱着，没有再往下。她的呼吸一点点慢下来，手指在你后背无意识地画圈。\n\n“这样也很好。”她低声说，把脸埋进你的颈窝。\n\n雨下了一整夜。第二天早上，你是被厨房里的煎蛋味叫醒的。沈棠穿着你的旧 T 恤，回头看见你，耳朵有点红，却还是把盘子往桌上一放。\n\n“吃饭。吃完……”她别开视线，“我们再重新掷一次骰子。”',
      next: '__ending__', nextLabel: '收下这个早晨'
    },

    bed_kiss: {
      act: 3, visual: 'bed', speaker: '沈棠',
      kicker: '第三幕 · 失控 / 卧室',
      title: '别停',
      text: '卧室里比客厅更暗，雨光从窗帘缝里漏进来，像一条冷掉的银线。\n\n你把她放到床上，她勾着你的脖子不肯松。白衬衫早就散了，衣襟敞到两边，一对乳房随着呼吸起伏。她先吻上来，唇瓣是凉的，舌尖却烫，带着白葡萄酒的甜。吻到两个人都喘不上气，她才松开一点，额头抵着你的，眼睛在暗处亮得惊人。\n\n“别停。”她说。',
      choices: [
        { label: '低头含住她胸前，听她压不住的声音', tag: '亲吻', effect: { desire: 7, heart: 3 }, next: 'breast_play' },
        { label: '把她按进床里，沿着小腹一路吻下去', tag: '口唇', effect: { desire: 8, heart: 2 }, next: 'go_down' }
      ]
    },

    breast_play: {
      act: 3, visual: 'bed', speaker: '沈棠',
      kicker: '第三幕 · 失控 / 舌尖',
      title: '别咬……',
      text: '你低头，含住她一边的乳尖。她倒吸一口气，背从床单上弹起来。舌尖压着那点柔软的凸起打转，牙尖只轻轻蹭了一下，她便抓紧你的头发，声音卡在喉咙里。\n\n“别咬……”她嘴上这么说，胸却更往你嘴边送。白衬衫还挂在她的臂弯，雪白的乳房被你的唾液濡湿，另一边的乳尖也硬得微微发颤。你用指腹去捻，她立刻弓起腰，腿根在你小腹上难耐地蹭了一下。\n\n“你很坏。”她喘着骂，眼里却全是湿意。',
      next: 'go_down', nextLabel: '继续往下'
    },

    go_down: {
      act: 3, visual: 'bed', speaker: '沈棠',
      kicker: '第三幕 · 失控 / 更低的吻',
      title: '别一直盯着',
      text: '你的吻滑过肋骨和肚脐，在她小腹上停了一瞬。她自己把内裤蹬到膝弯，腿根轻轻发抖，却没有合上。\n\n唇贴上去的时候，她猛地吸了口气，手指攥紧床单。舌尖沿着湿润的软肉向上，找到那颗已经充血的小核，不轻不重地碾。她的腰不受控地抬起来，又被你按回去；再吸一下，她整个人都颤了，喉咙里漏出一声变了调的轻叫。\n\n“等等……”她声音发颤，却没有推开你，反而把腿分得更开，脚背绷成一条漂亮的弧线。“你……别一直盯着。”',
      choices: [
        { label: '不抬头，再重一点，让她在你嘴里到一次', tag: '放肆', effect: { desire: 10, heart: 3 }, next: 'first_orgasm' },
        { label: '偏要慢下来，把她吊在边缘', tag: '掌控', effect: { desire: 6, trust: 4 }, next: 'edge' }
      ]
    },

    first_orgasm: {
      act: 3, visual: 'bed', speaker: '沈棠',
      kicker: '第三幕 · 失控 / 第一次',
      title: '到了',
      text: '你没有停，反而把舌面压上去，连续不断地碾那颗敏感的小核。她的声音陡然拔高，又羞得去咬自己的手背。大腿夹住你的头，腰背弓得像一张拉满的弦。\n\n几秒后，她整个人绷紧，里面一阵阵收缩，湿热的液体蹭湿你的嘴角和下巴。她失神地叫了一声你的名字，尾音发颤，被雨声盖住一半。\n\n好一会儿，她才找回呼吸，抬脚轻轻踢了踢你的肩：“……你是属狗的？”',
      next: 'fingers', nextLabel: '重新吻上去'
    },

    edge: {
      act: 3, visual: 'bed', speaker: '沈棠',
      kicker: '第三幕 · 失控 / 吊在边缘',
      title: '别欺负我',
      text: '你偏偏在最后关头慢下来，改用指尖贴着那处轻轻打圈。她刚攀到半空就被晾在那里，腿难耐地蹭着你的肩。\n\n“你——”她咬着下唇瞪你，眼里全是水光，胸口起伏得厉害，颈间沁出一层薄汗。“故意的？”\n\n你抬头看她，她才别过脸，声音低得几乎听不见：“……快点。别欺负我。”',
      next: 'fingers', nextLabel: '如她所愿'
    },

    fingers: {
      act: 3, visual: 'bed', speaker: '沈棠',
      kicker: '第三幕 · 失控 / 手指',
      title: '就是那儿……',
      text: '你撑起身，吻住她，让她尝到自己。手指顺着湿滑的缝隙往下，先探进一根，慢慢推入。她里面又热又紧，一圈软肉立刻缠上来。\n\n“疼吗？”你哑声问。她摇头，额发被汗黏在脸侧：“不疼……再深一点。”你加进第二根，指腹贴着内壁按了按，她仰起头，喉咙里溢出一声很长的叹息。\n\n你一手抽送，一手用拇指压住前面那颗红肿的小核，绕着打圈。她的哼声越来越碎，腰抬起来，又落回去。“就是那儿……”她抓住你的手腕，指甲陷进皮肤一点，又舍不得让你停。\n\n你低下头，看见她彻底湿透的样子。',
      next: 'penetration', nextLabel: '把她的手按到头顶'
    },

    penetration: {
      act: 3, visual: 'bed', speaker: '沈棠',
      kicker: '第三幕 · 失控 / 最深处',
      title: '看着我',
      text: () => g(
        '她伸手从床头摸出一只安全套，咬开包装，递到你手里，眼神又急又坏。你拆开戴好，扶着胀硬的阴茎抵住入口，龟头陷进去一小截，两个人都停了一拍。\n\n“看着我。”她哑声说。你俯下去吻她的眼皮，腰缓缓一沉，整根没入。里面又湿又烫，软肉密密地绞上来，你险些没稳住。她仰起颈子，喉咙里溢出一声满足的呜咽。\n\n起初你动得很慢，后来她的腿缠上你的腰，脚跟催着你往深处去。床铺在身下发出细碎的响，混着雨声、喘息和黏腻的水声。每撞到最里面，她都会短促地吸一口气，指甲在你背上留下几道浅浅的痕。',
        '她从床头柜里摸出一条深紫色的穿戴式硅胶，咬了下唇：“……早准备好了。”你看着她把润滑抹好，心跳快得发麻。你扣住她的腰，慢慢抵进去，她仰起脸，眉心先是一紧，很快又舒展开。\n\n“看着我。”她哑声说。你俯下去吻她的眼皮，腰缓缓一沉，看她被一点点填满。她的手指在你背上收紧，软肉隔着硅胶也能感觉到那种紧致的包裹，她弓起腰，喉咙里溢出一声满足的呜咽。\n\n起初你动得很慢，后来她的腿缠上你的腰，脚跟催着你往深处去。床铺在身下发出细碎的响，混着雨声、喘息和黏腻的水声。每撞到最里面，她都会短促地吸一口气，指甲在你背上留下几道浅浅的痕。'
      ),
      choices: [
        { label: '扣紧她的腰，把节奏加快', tag: '加快', effect: { desire: 8, heart: 3 }, next: 'climax' },
        { label: '十指相扣，慢一点，把她送到顶', tag: '慢磨', effect: { heart: 6, trust: 4 }, next: 'climax' }
      ]
    },

    climax: {
      act: 3, visual: 'bed', speaker: '沈棠',
      kicker: '第三幕 · 失控 / 一起',
      title: '一起',
      text: () => g(
        '她先到了。绞紧的那一下来得又凶又急，你被夹得闷哼出声，腰眼发麻。\n\n“一起……”她喘着，搂紧你，腿根在发抖。你最后顶进最深处，抵着她的颈窝射了出来，脑子里白了一瞬。她的身体还在一下一下地收缩，像舍不得放你走。\n\n雨声重新涌回耳朵时，两个人已经出了一身薄汗。你撑在她上方，怕压着她，她却不让退，手臂松松地环着你的背。',
        '她先到了。里面绞紧的那一下又凶又急，你被硅胶的根部蹭得跟着一颤。\n\n“一起。”她喘着，手滑到你们之间，指尖压上你湿透的阴蒂。只揉了几下，你就绷着腰到了，额头抵在她肩窝里，连声音都发不出来。她的身体还在轻轻发抖，腿根一下一下夹紧。\n\n雨声重新涌回耳朵时，两个人已经出了一身薄汗。你想退开，她偏不让，手臂松松地环着你的背。'
      ),
      next: 'aftercare', nextLabel: '替她拨开湿发'
    },

    aftercare: {
      act: 3, visual: 'bed', speaker: '沈棠',
      kicker: '第三幕 · 失控 / 余温',
      title: '下次……还玩骰子吗',
      text: '她先笑出声，嗓音哑哑的，还带着没退干净的鼻音：“完了。明天要是来电了，我们还得面对面吃早饭。”\n\n你把脸埋进她颈窝，说那就一起吃。她抬手拨开你汗湿的额发，指尖停了一下，忽然很轻地亲了亲你的鬓角。\n\n窗外的雨小了，蜡烛不知什么时候烧到了底。她把你往怀里带了带，声音困得发软：“下次……还玩骰子吗？”',
      next: '__ending__', nextLabel: '收下这个夜晚'
    }
  };

  // ---------------------------------------------------------------------------
  // 烛光骰子小游戏
  // ---------------------------------------------------------------------------
  const DICE_ROUNDS = [
    {
      label: '第一轮 · 试探',
      cards: {
        odd: {
          tag: '单数 · 靠近一点',
          title: '亲一下，就一下',
          body: '沈棠倾身过来，湿发扫过你的手背。\n\n“赢的人可以亲输的人一下。”她点了点自己的唇，“这里。”',
          options: [
            {
              label: '照做，但故意慢一点，看她能撑多久', tag: '慢',
              effect: { heart: 4, trust: 2, desire: 6 },
              reply: '你靠近时，她没有闭眼。唇碰上的一瞬间，她的睫毛颤了颤，呼吸乱得很明显。分开时，她舔了下唇角，低声骂了句：“还真会磨人。”'
            },
            {
              label: '反将一军：“就这？赌注也太小了。”', tag: '坏',
              effect: { heart: 3, trust: 1, desire: 5 },
              reply: '“嫌小？”她挑了下眉，指尖勾住你领口往下一拽，“那下一轮，你可别后悔。”'
            }
          ]
        },
        even: {
          tag: '双数 · 解开一颗扣子',
          title: '只准解一颗',
          body: '沈棠把手腕伸到你面前，袖口没系，衬衫的扣子一路松到小臂。\n\n“帮我解开。”她声音很轻，“只准解一颗。剩下的，看你今晚有没有本事。”',
          options: [
            {
              label: '低头，慢慢把那颗扣子解开', tag: '慢',
              effect: { heart: 4, trust: 2, desire: 6 },
              reply: '你解得极慢，指节擦过她的手腕内侧。她的小臂起了一层细小的颤栗，嘴上却不饶人：“手这么稳，心里在打什么坏主意？”'
            },
            {
              label: '不碰扣子，先亲了一下她的手腕', tag: '撩',
              effect: { heart: 4, trust: 1, desire: 5 },
              reply: '她没料到你会亲那里，手腕一缩，又停住了。烛光下，她耳尖肉眼可见地红了，别过脸小声说：“……赖皮。”'
            }
          ]
        }
      }
    },
    {
      label: '第二轮 · 升温',
      cards: {
        odd: {
          tag: '单数 · 用嘴喂酒',
          title: '别用手',
          body: '沈棠把酒杯递到你面前，杯沿还沾着她的唇印。\n\n“轮到你了。”她看着你，“别用手，喂我。”',
          options: [
            {
              label: '含一口酒，凑过去喂她', tag: '贴近',
              effect: { heart: 5, trust: 3, desire: 5 },
              reply: '你含住酒凑近，她条件反射般张开唇。酒液在唇齿间渡过去一点，她咽得太急，呛得轻咳，眼角泛起湿润的红。她没退开，额头反而抵住了你的。'
            },
            {
              label: '自己先喝掉半杯，再把杯沿按回她唇边', tag: '逗弄',
              effect: { desire: 8, heart: 2 },
              reply: '你当着她的面喝掉半杯，把剩下半杯递回去。她盯着你看了一会儿，才就着你的手喝了一口，喉咙轻轻滚动，声音更低：“你在逗我。”'
            }
          ]
        },
        even: {
          tag: '双数 · 坐过来',
          title: '坐这儿',
          body: '沈棠拍了拍身边的位置，忽然又改了主意，拍了拍自己的腿。\n\n“坐这儿。”她仰头看你，眼神像挑衅，“让我看看你心跳有多快。”',
          options: [
            {
              label: '依她的话坐过去，把重量放轻一点', tag: '顺从',
              effect: { trust: 4, heart: 4, desire: 5 },
              reply: '你坐过去时，她明显僵了一下，随即伸手扶住你的腰。隔着薄薄的衣料，她掌心的温度烫得惊人。她把脸侧过来，贴在你胸口听了两秒，笑了一声：“跳得这么快。”'
            },
            {
              label: '俯身把她困在沙发背和你的手臂之间', tag: '逼近',
              effect: { desire: 8, heart: 3 },
              reply: '你没坐，反而俯身撑在她身侧。她被迫仰起脸，呼吸停了一拍，随即伸手勾住你的后颈，把你拉得更低：“想反客为主？”她的唇几乎碰上你的，“那就别让我赢。”'
            }
          ]
        }
      }
    },
    {
      label: '第三轮 · 最后一轮',
      cards: {
        odd: {
          tag: '单数 · 衬衫的扣子不够用了',
          title: '最后一轮',
          body: '她勾起自己衬衫的下摆，露出一截白皙的腰线，肚脐下方有一颗很淡的小痣。\n\n“最后一轮。”她看着你，“赢了，今晚我听你的。”',
          options: [
            {
              label: '把骰子扣在桌上：“不用再掷了。”', tag: '收网',
              effect: { heart: 4, trust: 4, desire: 8 },
              reply: '你把骰子扣在桌上。她愣了一拍，随即笑了，指尖沿着自己的锁骨慢慢滑下去：“这么急？”她朝卧室的方向偏了偏头，“那还等什么。”'
            },
            {
              label: '先握住她的手：“你确定？”', tag: '确认',
              effect: { trust: 10, heart: 5, desire: 3 },
              reply: '她低头看了一眼你们交握的手，再抬眼看你时，眼里的玩笑收敛了，只剩下认真。\n\n“确定。”她说，“我喊停的时候，你一定要停。”\n\n“好。”\n\n她笑了，拉着你站起来。'
            }
          ]
        },
        even: {
          tag: '双数 · 最后一轮',
          title: '我有点等不及了',
          body: '她挪过来，膝盖碰着你的膝盖，声音低得几乎被雨声盖住。\n\n“最后一轮。”她轻声说，“我有点等不及了。”',
          options: [
            {
              label: '把骰子扣在桌上：“那就不掷了。”', tag: '收网',
              effect: { heart: 4, trust: 4, desire: 8 },
              reply: '你把骰子扣在桌上。她看着你，眼睛慢慢弯起来，伸手就把你的领口拉低：“这算你赢，还是我赢？”\n\n“都算。”\n\n她笑出了声，拉着你站起来。'
            },
            {
              label: '先握住她的手：“你确定？”', tag: '确认',
              effect: { trust: 10, heart: 5, desire: 3 },
              reply: '她没有立刻回答，只是反握住你的手，收紧了。\n\n“确定。”她说，“我喊停的时候，你一定要停。”\n\n“好。”\n\n她朝卧室的方向看了一眼，耳根红着，脚步却没有停。'
            }
          ]
        }
      }
    }
  ];

  const DIE_PIPS = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
  };

  // ---------------------------------------------------------------------------
  // 打字机
  // ---------------------------------------------------------------------------
  const typing = { active: false, timer: null, finish: null };

  function stopTyping() {
    if (typing.timer) clearInterval(typing.timer);
    typing.timer = null;
    typing.active = false;
    typing.finish = null;
  }

  function skipTyping() {
    if (typing.active && typeof typing.finish === 'function') typing.finish();
  }

  function typewrite(container, text, onDone) {
    stopTyping();
    container.textContent = '';
    const paras = String(text).split(/\n+/).map(t => t.trim()).filter(Boolean);
    if (!paras.length) { if (onDone) onDone(); return; }

    const items = paras.map(t => {
      const p = document.createElement('p');
      container.appendChild(p);
      return { el: p, chars: Array.from(t), i: 0 };
    });

    let pi = 0;
    let ci = 0;
    const caret = document.createElement('span');
    caret.className = 'typing-caret';
    caret.setAttribute('aria-hidden', 'true');

    const finish = () => {
      if (typing.timer) clearInterval(typing.timer);
      typing.timer = null;
      typing.active = false;
      typing.finish = null;
      for (const it of items) it.el.textContent = it.chars.join('');
      if (caret.parentNode) caret.parentNode.removeChild(caret);
      if (onDone) onDone();
    };

    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { finish(); return; }

    typing.active = true;
    typing.finish = finish;
    items[0].el.appendChild(caret);

    typing.timer = setInterval(() => {
      for (let n = 0; n < 2; n++) {
        if (pi >= items.length) { finish(); return; }
        const it = items[pi];
        if (ci >= it.chars.length) {
          pi++;
          ci = 0;
          if (pi >= items.length) { finish(); return; }
          const next = items[pi];
          next.el.textContent = '';
          next.el.appendChild(caret);
          continue;
        }
        ci++;
        it.el.textContent = it.chars.slice(0, ci).join('');
        if (ci < it.chars.length) it.el.appendChild(caret);
      }
    }, 16);
  }

  // ---------------------------------------------------------------------------
  // 存档
  // ---------------------------------------------------------------------------
  function saveGame() {
    if (!state.inGame) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        v: 2,
        pronoun: state.pronoun,
        stats: state.stats,
        nodeId: state.nodeId,
        dice: state.dice
      }));
    } catch (err) { /* 本地存储不可用时，游戏仍可继续 */ }
  }

  function readSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const saved = JSON.parse(raw);
      if (!saved || saved.v !== 2 || !saved.nodeId || !NODES[saved.nodeId]) return null;
      if (!['male', 'female'].includes(saved.pronoun)) return null;
      const stats = {};
      for (const key of STAT_KEYS) {
        const val = Number(saved.stats && saved.stats[key]);
        if (!Number.isFinite(val)) return null;
        stats[key] = clamp(val);
      }
      const dice = saved.dice && typeof saved.dice === 'object' ? {
        round: clampInt(Number(saved.dice.round), 0, 2),
        phase: ['roll', 'result', 'reply'].includes(saved.dice.phase) ? saved.dice.phase : 'roll',
        roll: Number.isInteger(saved.dice.roll) && saved.dice.roll >= 1 && saved.dice.roll <= 6 ? saved.dice.roll : null,
        choice: saved.dice.choice === 0 || saved.dice.choice === 1 ? saved.dice.choice : null
      } : null;
      return { pronoun: saved.pronoun, stats, nodeId: saved.nodeId, dice };
    } catch (err) {
      return null;
    }
  }

  function clearSave() {
    try { localStorage.removeItem(SAVE_KEY); } catch (err) { /* ignore */ }
  }

  // ---------------------------------------------------------------------------
  // 数值与视觉
  // ---------------------------------------------------------------------------
  const clamp = (n, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(n)));
  const clampInt = (n, min, max) => Math.max(min, Math.min(max, Number.isFinite(n) ? Math.trunc(n) : min));

  function heatLevel() {
    const d = state.stats.desire;
    if (d >= 80) return 4;
    if (d >= 58) return 3;
    if (d >= 35) return 2;
    return 1;
  }

  const HEAT_LABELS = { 1: '微醺', 2: '升温', 3: '烫手', 4: '失控' };

  function updateStatsUI() {
    for (const key of STAT_KEYS) {
      const valEl = document.getElementById(`${key}Val`);
      const barEl = document.getElementById(`${key}Bar`);
      if (valEl) valEl.textContent = String(state.stats[key]);
      if (barEl) {
        barEl.style.width = `${state.stats[key]}%`;
        const bar = barEl.parentElement;
        if (bar && bar.hasAttribute('role')) bar.setAttribute('aria-valuenow', String(state.stats[key]));
      }
    }
    const level = heatLevel();
    artPanel.dataset.heat = String(level);
    body.dataset.heat = String(level);
    heatLabel.textContent = HEAT_LABELS[level];
    updateAmbientMix();
  }

  function applyEffect(effect) {
    if (!effect) return;
    const parts = [];
    for (const key of STAT_KEYS) {
      if (!effect[key]) continue;
      state.stats[key] = clamp(state.stats[key] + effect[key]);
      parts.push(`${STAT_LABELS[key]} +${effect[key]}`);
      const statEl = statsRow.querySelector(`[data-stat="${key}"]`);
      if (statEl) {
        statEl.classList.remove('pulse');
        void statEl.offsetWidth;
        statEl.classList.add('pulse');
        window.setTimeout(() => statEl.classList.remove('pulse'), 750);
      }
    }
    updateStatsUI();
    if (parts.length) showToast(parts.join(' · '));
    if (effect.desire >= 5 || effect.heart >= 5) spawnHearts(effect.desire >= 8 ? 7 : 4);
  }

  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toastStack.appendChild(toast);
    window.setTimeout(() => { if (toast.parentNode) toast.parentNode.removeChild(toast); }, 2600);
  }

  function spawnHearts(count) {
    if (!window.matchMedia || !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const glyphs = ['♥', '♡', '♥', '✦'];
      for (let i = 0; i < count; i++) {
        const heart = document.createElement('span');
        heart.className = 'fx-heart';
        heart.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
        heart.style.left = `${18 + Math.random() * 64}%`;
        heart.style.setProperty('--drift', `${(Math.random() - 0.5) * 90}px`);
        heart.style.setProperty('--rot', `${(Math.random() - 0.5) * 46}deg`);
        heart.style.setProperty('--dur', `${1.6 + Math.random() * 0.9}s`);
        heart.style.setProperty('--size', `${12 + Math.random() * 9}px`);
        heart.style.animationDelay = `${Math.random() * 0.18}s`;
        fxLayer.appendChild(heart);
        window.setTimeout(() => { if (heart.parentNode) heart.parentNode.removeChild(heart); }, 2900);
      }
    }
  }

  function updateChrome(node) {
    const act = node.act || 1;
    const meta = ACT_META[act] || ACT_META[1];
    actPill.textContent = meta.pill;
    artAct.textContent = meta.art;
    artTime.textContent = node.time || meta.time;
    artPanel.dataset.visual = node.visual || 'living';
    body.dataset.visual = node.visual || 'living';
    const dots = $$('i', progressDots);
    dots.forEach((dot, idx) => {
      dot.classList.toggle('done', idx < act - 1);
      dot.classList.toggle('active', idx === act - 1);
    });
  }

  // 窄屏时把竖幅插画重新取景到人物上半身与沙发区域，避免裁出“漂浮的人头”
  function fitArtViewBox() {
    if (gameScreen.hidden || !artSvg) return;
    const rect = artPanel.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const aspect = rect.width / rect.height;
    if (aspect > 1.18) {
      const viewHeight = Math.min(600, Math.max(380, 720 / aspect));
      const startY = Math.max(20, Math.min(448, 828 - viewHeight));
      artSvg.setAttribute('viewBox', `0 ${Math.round(startY)} 720 ${Math.round(viewHeight)}`);
    } else {
      artSvg.setAttribute('viewBox', '0 0 720 960');
    }
  }

  // ---------------------------------------------------------------------------
  // 渲染：主剧情
  // ---------------------------------------------------------------------------
  let choiceLocked = false;
  let currentPrimary = null;
  let diceRolling = false;

  function getText(node) {
    return typeof node.text === 'function' ? node.text() : node.text;
  }

  function makeBeatHead(node, customKicker, customTitle) {
    const head = document.createElement('div');
    head.className = 'beat-head';
    const kicker = document.createElement('span');
    kicker.className = 'beat-kicker';
    kicker.textContent = customKicker || node.kicker || '';
    const title = document.createElement('h2');
    title.textContent = customTitle || node.title || '';
    head.append(kicker, title);
    return head;
  }

  function makeSpeakerRow(speaker) {
    const row = document.createElement('div');
    row.className = 'speaker-row';
    const tag = document.createElement('span');
    tag.className = 'speaker-tag';
    tag.textContent = speaker;
    row.appendChild(tag);
    const meta = document.createElement('small');
    meta.textContent = SPEAKER_META[speaker] || '';
    row.appendChild(meta);
    return row;
  }

  function buildChoices(choices) {
    const wrap = document.createElement('div');
    wrap.className = 'choices';
    choices.forEach((choice, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.dataset.choice = String(index);

      const key = document.createElement('span');
      key.className = 'choice-key';
      key.textContent = String(index + 1);

      const copy = document.createElement('span');
      copy.className = 'choice-copy';
      copy.textContent = typeof choice.label === 'function' ? choice.label() : choice.label;

      btn.append(key, copy);
      if (choice.tag) {
        const tag = document.createElement('span');
        tag.className = 'choice-tag';
        tag.textContent = choice.tag;
        btn.appendChild(tag);
      }
      btn.addEventListener('click', () => chooseMain(choice));
      wrap.appendChild(btn);
    });
    return wrap;
  }

  function buildContinueRow(label, onClick, isPrimary = true) {
    const row = document.createElement('div');
    row.className = 'continue-row';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `btn ${isPrimary ? 'btn-primary' : 'btn-ghost'} btn-continue`;
    const copy = document.createElement('span');
    copy.textContent = label || '继续';
    const arrow = document.createElement('span');
    arrow.className = 'btn-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '→';
    btn.append(copy, arrow);
    btn.addEventListener('click', onClick);
    row.appendChild(btn);
    return { row, btn };
  }

  function chooseMain(choice) {
    if (choiceLocked) return;
    choiceLocked = true;
    currentPrimary = null;
    playChoiceSound();
    applyEffect(choice.effect);
    if (choice.next === '__ending__') {
      showEnding(false);
    } else {
      goTo(choice.next);
    }
  }

  function afterNode(node) {
    if (choiceLocked) return;
    choiceLocked = true;
    currentPrimary = null;
    playChoiceSound();
    if (node.next === '__ending__') {
      showEnding(Boolean(node.endingSoft));
    } else if (node.next) {
      goTo(node.next);
      saveGame();
    }
  }

  function renderNode() {
    const node = NODES[state.nodeId];
    if (!node) return;

    choiceLocked = false;
    currentPrimary = null;
    updateChrome(node);
    updateStatsUI();
    stopTyping();
    storyScroll.scrollTop = 0;
    storyContent.textContent = '';

    if (node.type === 'dice') {
      ensureDice();
      state.dice && saveGame();
      renderDice();
      return;
    }

    if (!state.dice) state.dice = null;
    footHint.textContent = '点击文字或按空格：显示全部';

    storyContent.appendChild(makeBeatHead(node));
    if (node.speaker) storyContent.appendChild(makeSpeakerRow(node.speaker));

    const dialogue = document.createElement('div');
    dialogue.className = 'dialogue';
    storyContent.appendChild(dialogue);

    typewrite(dialogue, getText(node), () => {
      if (node.choices && node.choices.length) {
        storyContent.appendChild(buildChoices(node.choices));
        footHint.textContent = '按数字键 1–4 也可以选择';
        scrollChoicesIntoView();
      } else if (node.next) {
        const { row, btn } = buildContinueRow(node.nextLabel || '继续', () => afterNode(node));
        storyContent.appendChild(row);
        currentPrimary = btn;
        footHint.textContent = '点击按钮或按空格继续';
        scrollChoicesIntoView();
      }
    });
  }

  function scrollChoicesIntoView() {
    window.requestAnimationFrame(() => {
      if (storyScroll.scrollHeight > storyScroll.clientHeight) {
        storyScroll.scrollTop = storyScroll.scrollHeight;
      }
    });
  }

  function goTo(id) {
    const node = NODES[id];
    if (!node) return;
    stopTyping();
    state.nodeId = id;
    if (node.type === 'dice') {
      ensureDice();
    } else {
      state.dice = null;
    }
    saveGame();
    renderNode();
  }

  function ensureDice() {
    if (!state.dice || typeof state.dice !== 'object') {
      state.dice = { round: 0, phase: 'roll', roll: null, choice: null };
    }
    if (!Number.isInteger(state.dice.round) || state.dice.round < 0 || state.dice.round > 2) state.dice.round = 0;
    if (!['roll', 'result', 'reply'].includes(state.dice.phase)) state.dice.phase = 'roll';
    if (state.dice.phase !== 'roll' && !(Number.isInteger(state.dice.roll) && state.dice.roll >= 1 && state.dice.roll <= 6)) {
      state.dice.phase = 'roll';
      state.dice.roll = null;
    }
    if (state.dice.phase === 'reply' && ![0, 1].includes(state.dice.choice)) {
      state.dice.phase = 'result';
      state.dice.choice = null;
    }
  }

  // ---------------------------------------------------------------------------
  // 渲染：骰子小游戏
  // ---------------------------------------------------------------------------
  function setDiePips(die, n) {
    die.textContent = '';
    die.classList.remove('die-idle');
    const pips = DIE_PIPS[n] || DIE_PIPS[1];
    for (let i = 0; i < 9; i++) {
      const pip = document.createElement('span');
      pip.className = 'pip' + (pips.includes(i) ? ' on' : '');
      die.appendChild(pip);
    }
  }

  function makeDie(n, extraClass = '') {
    const die = document.createElement('div');
    die.className = `die ${extraClass}`.trim();
    if (n) setDiePips(die, n);
    return die;
  }

  function getDiceCard() {
    const roundData = DICE_ROUNDS[state.dice.round] || DICE_ROUNDS[0];
    return roundData.cards[(state.dice.roll % 2 === 1) ? 'odd' : 'even'];
  }

  function renderDice() {
    ensureDice();
    const d = state.dice;
    const roundData = DICE_ROUNDS[d.round] || DICE_ROUNDS[0];
    const card = d.phase === 'roll' ? null : getDiceCard();

    choiceLocked = false;
    currentPrimary = null;
    updateChrome(NODES.dice_table);
    updateStatsUI();
    stopTyping();
    storyScroll.scrollTop = 0;
    storyContent.textContent = '';

    const head = document.createElement('div');
    head.className = 'beat-head';
    const kicker = document.createElement('span');
    kicker.className = 'beat-kicker';
    kicker.textContent = `烛光骰子 · ${roundData.label} · ${d.round + 1} / 3`;
    const dots = document.createElement('div');
    dots.className = 'dice-dots';
    for (let i = 0; i < 3; i++) {
      const dot = document.createElement('i');
      if (i < d.round) dot.className = 'done';
      if (i === d.round) dot.className = 'active';
      dots.appendChild(dot);
    }
    const h2 = document.createElement('h2');
    h2.textContent = d.phase === 'roll' ? '点数越大，她越难耍赖' : card.title;
    head.append(kicker, dots, h2);
    storyContent.appendChild(head);

    if (d.phase === 'roll') {
      footHint.textContent = '点击掷骰子，或按空格';
      const zone = document.createElement('div');
      zone.className = 'dice-zone';

      const wrap = document.createElement('div');
      wrap.className = 'die-wrap';
      const die = document.createElement('div');
      die.className = 'die die-idle';
      die.textContent = '?';
      wrap.appendChild(die);

      const hint = document.createElement('p');
      hint.className = 'dice-hint';
      hint.textContent = '骰子决定你今晚能做什么。每一次都可以喊停；不想做的事，不需要硬撑。';

      const rollBtn = document.createElement('button');
      rollBtn.type = 'button';
      rollBtn.id = 'rollBtn';
      rollBtn.className = 'btn btn-primary btn-continue';
      rollBtn.textContent = '掷骰子';
      rollBtn.addEventListener('click', () => beginRoll(die, rollBtn));

      zone.append(wrap, hint, rollBtn);
      storyContent.appendChild(zone);
      currentPrimary = rollBtn;
      return;
    }

    if (d.phase === 'result') {
      footHint.textContent = '点击文字或按空格：显示全部';
      const zone = document.createElement('div');
      zone.className = 'dice-zone dice-result';

      const wrap = document.createElement('div');
      wrap.className = 'die-wrap';
      wrap.appendChild(makeDie(d.roll));

      const meta = document.createElement('div');
      meta.className = 'dice-meta';
      meta.append('你掷出了 ');
      const num = document.createElement('b');
      num.textContent = String(d.roll);
      meta.append(num, ' 点');
      const parity = document.createElement('span');
      parity.className = 'dice-parity';
      parity.textContent = d.roll % 2 === 1 ? '单数' : '双数';
      meta.appendChild(parity);

      const cardBox = document.createElement('div');
      cardBox.className = 'dice-card';
      const tag = document.createElement('span');
      tag.className = 'dice-card-tag';
      tag.textContent = card.tag;
      const bodyBox = document.createElement('div');
      bodyBox.className = 'dice-body';
      cardBox.append(tag, bodyBox);

      zone.append(wrap, meta, cardBox);
      storyContent.appendChild(zone);
      typewrite(bodyBox, card.body, () => {
        storyContent.appendChild(buildDiceOptions(card));
        footHint.textContent = '按数字键 1–2 也可以选择';
        scrollChoicesIntoView();
      });
      return;
    }

    // reply phase
    footHint.textContent = '点击文字或按空格：显示全部';
    const option = card.options[d.choice] || card.options[0];
    const zone = document.createElement('div');
    zone.className = 'dice-zone dice-result';
    const wrap = document.createElement('div');
    wrap.className = 'die-wrap';
    wrap.appendChild(makeDie(d.roll));
    const cardBox = document.createElement('div');
    cardBox.className = 'dice-card';
    const tag = document.createElement('span');
    tag.className = 'dice-card-tag';
    tag.textContent = '她的反应';
    const bodyBox = document.createElement('div');
    bodyBox.className = 'dice-body';
    cardBox.append(tag, bodyBox);
    zone.append(wrap, cardBox);
    storyContent.appendChild(zone);

    typewrite(bodyBox, option.reply, () => {
      const isLast = d.round >= DICE_ROUNDS.length - 1;
      const label = isLast ? '放下骰子，看向她' : '下一轮 · 再掷一次';
      const { row, btn } = buildContinueRow(label, () => finishRollReply(isLast));
      storyContent.appendChild(row);
      currentPrimary = btn;
      footHint.textContent = '点击按钮或按空格继续';
      scrollChoicesIntoView();
    });
  }

  function buildDiceOptions(card) {
    const wrap = document.createElement('div');
    wrap.className = 'choices';
    card.options.forEach((option, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.dataset.choice = String(index);
      const key = document.createElement('span');
      key.className = 'choice-key';
      key.textContent = String(index + 1);
      const copy = document.createElement('span');
      copy.className = 'choice-copy';
      copy.textContent = option.label;
      btn.append(key, copy);
      if (option.tag) {
        const tag = document.createElement('span');
        tag.className = 'choice-tag';
        tag.textContent = option.tag;
        btn.appendChild(tag);
      }
      btn.addEventListener('click', () => chooseDiceOption(option, index));
      wrap.appendChild(btn);
    });
    return wrap;
  }

  function beginRoll(die, rollBtn) {
    if (diceRolling || choiceLocked) return;
    diceRolling = true;
    choiceLocked = true;
    currentPrimary = null;
    if (rollBtn) rollBtn.disabled = true;

    setDiePips(die, 1);
    die.classList.add('rolling');

    let ticks = 0;
    const flicker = window.setInterval(() => {
      ticks++;
      setDiePips(die, 1 + Math.floor(Math.random() * 6));
      playDiceTick();
    }, 62);

    window.setTimeout(() => {
      window.clearInterval(flicker);
      const result = 1 + Math.floor(Math.random() * 6);
      setDiePips(die, result);
      diceRolling = false;
      choiceLocked = false;
      state.dice.phase = 'result';
      state.dice.roll = result;
      state.dice.choice = null;
      saveGame();
      playRollSound();
      renderDice();
    }, 690);
  }

  function chooseDiceOption(option, index) {
    if (choiceLocked) return;
    choiceLocked = true;
    currentPrimary = null;
    playChoiceSound();
    applyEffect(option.effect);
    state.dice.choice = index;
    state.dice.phase = 'reply';
    saveGame();
    renderDice();
  }

  function finishRollReply(isLast) {
    if (choiceLocked) return;
    choiceLocked = true;
    currentPrimary = null;
    playChoiceSound();
    if (isLast) {
      goTo('post_dice');
      return;
    }
    state.dice.round += 1;
    state.dice.phase = 'roll';
    state.dice.roll = null;
    state.dice.choice = null;
    saveGame();
    renderDice();
  }

  // ---------------------------------------------------------------------------
  // 流程切换
  // ---------------------------------------------------------------------------
  function showScreen(name) {
    state.screen = name;
    titleScreen.hidden = name !== 'title';
    gameScreen.hidden = name !== 'game';
    endingScreen.hidden = name !== 'ending';
    homeBtn.hidden = name !== 'game';
    body.dataset.screen = name;
    if (name === 'game') window.requestAnimationFrame(fitArtViewBox);
  }

  function syncPovRadios() {
    $$('input[name="pov"]').forEach(radio => { radio.checked = radio.value === state.pronoun; });
  }

  function syncTitle() {
    const saved = readSave();
    if (saved) {
      resumeBtn.hidden = false;
      resumeMeta.textContent = '已保存';
    } else {
      resumeBtn.hidden = true;
      resumeMeta.textContent = '';
    }
  }

  function startGame() {
    const checked = $('input[name="pov"]:checked');
    if (checked) state.pronoun = checked.value;
    state.stats = { ...DEFAULT_STATS };
    state.nodeId = START_NODE;
    state.dice = null;
    state.inGame = true;
    state.screen = 'game';
    gate.hidden = true;
    stopTyping();
    showScreen('game');
    window.scrollTo({ top: 0, behavior: 'auto' });
    goTo(START_NODE);
  }

  function resumeGame() {
    const saved = readSave();
    if (!saved) { syncTitle(); return; }
    state.pronoun = saved.pronoun;
    state.stats = { ...saved.stats };
    state.nodeId = saved.nodeId;
    state.dice = saved.dice;
    state.inGame = true;
    syncPovRadios();
    gate.hidden = true;
    stopTyping();
    showScreen('game');
    window.scrollTo({ top: 0, behavior: 'auto' });
    goTo(saved.nodeId);
  }

  function returnToTitle() {
    stopTyping();
    state.inGame = false;
    state.endingSoft = false;
    choiceLocked = true;
    currentPrimary = null;
    showScreen('title');
    syncTitle();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function showEnding(soft) {
    stopTyping();
    state.inGame = false;
    state.endingSoft = Boolean(soft);
    clearSave();
    toastStack.textContent = '';
    choiceLocked = true;
    currentPrimary = null;

    const { heart, trust, desire } = state.stats;
    const total = heart + trust + desire;
    let rank, title, quote;

    if (soft) {
      rank = 'A−';
      title = '雨停之前';
      quote = '有些夜晚不需要走到最后一步。她抱着你，听了一整夜的雨，也把下一次留给了明天。';
    } else if (total >= 214 && trust >= 62) {
      rank = 'S';
      title = '余震未平';
      quote = '雨停之前，谁也没提起床。她把你抱得更紧了一点，像是怕你一松手，这个夜晚就会醒。';
    } else if (total >= 200) {
      rank = 'A';
      title = '雨夜之后';
      quote = '她嘴上说明天还要面对面吃早饭，手臂却一整夜都没松开。';
    } else {
      rank = 'B';
      title = '灯亮之后';
      quote = '有些话还没说完，但她的手，一直放在你的手心里。';
    }

    endingRank.textContent = rank;
    endingTitle.textContent = title;
    endingQuote.textContent = quote;
    endHeart.textContent = String(heart);
    endTrust.textContent = String(trust);
    endDesire.textContent = String(desire);

    showScreen('ending');
    window.scrollTo({ top: 0, behavior: 'auto' });
    playEndingSound();
  }

  // ---------------------------------------------------------------------------
  // 音效：环境雨声 + 低音铺底 + 心跳，全部本地合成
  // ---------------------------------------------------------------------------
  let audio = null;
  let soundOn = false;

  function ensureAudio() {
    if (audio) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      const ctx = new AC();
      const master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);

      const len = Math.floor(ctx.sampleRate * 2.4);
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.2 + white * 0.12;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 720;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2900;
      const rainGain = ctx.createGain();
      rainGain.gain.value = 0.16;
      noise.connect(hp).connect(lp).connect(rainGain).connect(master);
      noise.start();

      const padFilter = ctx.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.value = 420;
      padFilter.Q.value = 0.5;
      const padGain = ctx.createGain();
      padGain.gain.value = 0.15;
      padFilter.connect(padGain).connect(master);
      [55, 82.41, 110, 164.81].forEach((freq, index) => {
        const osc = ctx.createOscillator();
        osc.type = index === 0 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        const gain = ctx.createGain();
        gain.gain.value = [0.5, 0.26, 0.2, 0.085][index];
        osc.connect(gain).connect(padFilter);
        osc.start();
        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 0.07 + index * 0.023;
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = [2.2, 0.9, 0.5, 0.25][index];
        lfo.connect(lfoGain).connect(gain.gain);
        lfo.start();
      });
      const padLfo = ctx.createOscillator();
      padLfo.frequency.value = 0.055;
      const padLfoGain = ctx.createGain();
      padLfoGain.gain.value = 0.04;
      padLfo.connect(padLfoGain).connect(padGain.gain);
      padLfo.start();

      const heartGain = ctx.createGain();
      heartGain.gain.value = 0.7;
      heartGain.connect(master);

      audio = { ctx, master, rainGain, padGain, heartGain, heartTimer: null };
      audio.heartTimer = window.setInterval(() => {
        if (!soundOn || !audio || !audio.ctx || audio.ctx.state !== 'running') return;
        if (heatLevel() >= 3) {
          thump(64, 0.22, 0.2);
          window.setTimeout(() => thump(54, 0.14, 0.17), 188);
        }
      }, 1080);
      return true;
    } catch (err) {
      audio = null;
      return false;
    }
  }

  function thump(freq, vol, dur) {
    if (!audio || !audio.ctx) return;
    const ctx = audio.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.55, t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(audio.heartGain);
    osc.start(t);
    osc.stop(t + dur + 0.04);
  }

  function playTone(freq, dur, type = 'sine', vol = 0.04, delay = 0) {
    if (!soundOn || !audio || !audio.ctx) return;
    try {
      const ctx = audio.ctx;
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain).connect(audio.master);
      osc.start(t);
      osc.stop(t + dur + 0.03);
    } catch (err) { /* ignore */ }
  }

  function playChoiceSound() {
    playTone(588, 0.075, 'sine', 0.035);
    playTone(784, 0.11, 'sine', 0.025, 0.055);
  }
  function playDiceTick() { playTone(280 + Math.random() * 170, 0.025, 'square', 0.012); }
  function playRollSound() {
    playTone(660, 0.1, 'triangle', 0.045);
    playTone(990, 0.16, 'sine', 0.02, 0.06);
  }
  function playEndingSound() {
    playTone(392, 0.35, 'sine', 0.035);
    playTone(493.88, 0.42, 'sine', 0.028, 0.12);
    playTone(587.33, 0.55, 'sine', 0.022, 0.25);
  }

  function updateAmbientMix() {
    if (!audio || !audio.ctx) return;
    const t = audio.ctx.currentTime;
    const level = heatLevel();
    audio.rainGain.gain.setTargetAtTime(0.14 + level * 0.018, t, 0.7);
    audio.padGain.gain.setTargetAtTime(0.13 + level * 0.026, t, 0.9);
  }

  async function toggleSound() {
    if (!soundOn) {
      if (!ensureAudio()) {
        showToast('这个浏览器暂时不支持环境音');
        return;
      }
      try { await audio.ctx.resume(); } catch (err) { /* ignore */ }
      soundOn = true;
      audio.master.gain.cancelScheduledValues(audio.ctx.currentTime);
      audio.master.gain.setTargetAtTime(0.82, audio.ctx.currentTime, 0.25);
      updateAmbientMix();
    } else {
      soundOn = false;
      if (audio && audio.ctx) {
        audio.master.gain.cancelScheduledValues(audio.ctx.currentTime);
        audio.master.gain.setTargetAtTime(0.0001, audio.ctx.currentTime, 0.15);
      }
    }
    updateSoundUI();
  }

  function updateSoundUI() {
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    soundLabel.textContent = soundOn ? '环境音 · 开' : '环境音 · 关';
  }

  // ---------------------------------------------------------------------------
  // 事件绑定
  // ---------------------------------------------------------------------------
  function bindEvents() {
    $('#startBtn').addEventListener('click', startGame);
    resumeBtn.addEventListener('click', resumeGame);

    $$('input[name="pov"]').forEach(radio => {
      radio.addEventListener('change', () => {
        if (radio.checked) state.pronoun = radio.value;
      });
    });

    soundBtn.addEventListener('click', toggleSound);

    $('#brandBtn').addEventListener('click', () => {
      if (gate.hidden === false) return;
      returnToTitle();
    });
    homeBtn.addEventListener('click', returnToTitle);

    $('#restartBtn').addEventListener('click', startGame);
    $('#switchPovBtn').addEventListener('click', () => {
      state.pronoun = state.pronoun === 'male' ? 'female' : 'male';
      syncPovRadios();
      startGame();
    });
    $('#toTitleBtn').addEventListener('click', () => {
      state.inGame = false;
      showScreen('title');
      syncTitle();
      window.scrollTo({ top: 0, behavior: 'auto' });
    });

    $('#gateEnter').addEventListener('click', () => {
      gate.hidden = true;
      window.setTimeout(() => $('#startBtn').focus({ preventScroll: true }), 30);
    });
    $('#gateLeave').addEventListener('click', () => {
      gateMain.hidden = true;
      gateClosed.hidden = false;
      $('#gateReconsider').focus({ preventScroll: true });
    });
    $('#gateReconsider').addEventListener('click', () => {
      gateClosed.hidden = true;
      gateMain.hidden = false;
      $('#gateEnter').focus({ preventScroll: true });
    });

    storyScroll.addEventListener('click', (event) => {
      if (event.target && event.target.closest && event.target.closest('button, a, input, textarea, select')) return;
      if (typing.active) {
        event.preventDefault();
        skipTyping();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (!gate.hidden) return;
      if (state.screen !== 'game') return;
      const target = event.target;
      const onControl = target && target.closest && target.closest('button, input, textarea, select, a');
      if (onControl) return;

      if (typing.active) {
        if (event.key === ' ' || event.key === 'Enter') {
          event.preventDefault();
          skipTyping();
        }
        return;
      }

      if (diceRolling) return;

      if (/^[1-9]$/.test(event.key)) {
        const index = Number(event.key) - 1;
        const btn = storyContent.querySelector(`.choice-btn[data-choice="${index}"]`);
        if (btn && !btn.disabled) {
          event.preventDefault();
          btn.click();
        }
        return;
      }

      if ((event.key === ' ' || event.key === 'Enter') && currentPrimary && document.contains(currentPrimary) && !currentPrimary.disabled) {
        event.preventDefault();
        currentPrimary.click();
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (audio && audio.ctx && audio.ctx.state === 'running') {
          try { audio.ctx.suspend(); } catch (err) { /* ignore */ }
        }
      } else if (soundOn && audio && audio.ctx) {
        try { audio.ctx.resume(); } catch (err) { /* ignore */ }
      }
    });

    window.addEventListener('resize', fitArtViewBox);
  }

  // ---------------------------------------------------------------------------
  // 初始化
  // ---------------------------------------------------------------------------
  function init() {
    bindEvents();
    updateSoundUI();
    updateStatsUI();
    const saved = readSave();
    if (saved) state.pronoun = saved.pronoun;
    syncPovRadios();
    showScreen('title');
    syncTitle();
    body.dataset.screen = 'title';
  }

  init();

  // 调试入口（不影响游戏）
  window.__rain = {
    state,
    NODES,
    DICE_ROUNDS,
    goTo,
    startGame,
    showEnding,
    get typingActive() { return typing.active; }
  };
})();
