// config.js - Constants, checkpoint sequences, cat personality database

const CANVAS_WIDTH = 390;
const CANVAS_HEIGHT = 844;

const LANE_COUNT = 3;
const LANE_WIDTH = CANVAS_WIDTH / 5;
const LANE_CENTERS = [
    CANVAS_WIDTH * 0.25,  // 左车道中心
    CANVAS_WIDTH * 0.50,  // 中车道中心
    CANVAS_WIDTH * 0.75   // 右车道中心
];

const SCROLL_SPEED_BASE = 200;    // 基础滚动速度（像素/秒）
const SCROLL_SPEED_SPRINT = 320;  // 加速冲刺速度

const PLAYER_Y_RATIO = 0.7;      // 猫咪在屏幕纵向70%位置
const PLAYER_Y = CANVAS_HEIGHT * PLAYER_Y_RATIO;

const JUMP_DURATION = 500;        // 跳跃持续时间(ms)
const JUMP_HEIGHT = 130;          // 跳跃高度(px)
const LANE_SWITCH_DURATION = 200; // 切换车道过渡时间(ms)

const INITIAL_LIVES = 3;
const INVINCIBLE_DURATION = 1500; // 无敌时间(ms)

const CAT_SIZE = 30;              // 猫咪碰撞半径

// 障碍物分类
const OBSTACLE_LOW = 'low';       // 矮障碍（可跳过）
const OBSTACLE_HIGH = 'high';     // 高障碍（需绕过）

// 场景配色
const SCENE_COLORS = {
    suburban: {
        bg: '#87CEEB',
        ground: '#C8B560',
        name: '郊区'
    },
    city: {
        bg: '#4A4A6A',
        ground: '#888888',
        name: '城市'
    },
    rural: {
        bg: '#90C695',
        ground: '#8B6F47',
        name: '乡村'
    }
};

// 郊区场景序列 (y values relative to scene start)
const SUBURBAN_SEQUENCE = [
    // 教学过渡：简单障碍
    { type: 'obstacle', subtype: 'barrier_low', lanes: [1], y: 800, height: OBSTACLE_LOW },
    { type: 'obstacle', subtype: 'bicycle', lanes: [0, 1], y: 1400, height: OBSTACLE_HIGH },

    // CP8: 收集品 - 主车道免费
    { type: 'collectible', lane: 1, y: 1800 },

    // CP2: 好奇物品 #1 - 蝴蝶
    { type: 'curious_item', id: 'butterfly', lane: 2, y: 2000 },

    // CP7: 安全区 #1
    { type: 'safe_zone', id: 'safe_1', startY: 2400, endY: 3200 },

    // CP6: 普通障碍
    { type: 'obstacle', subtype: 'pothole', lanes: [0], y: 3600, height: OBSTACLE_LOW },
    { type: 'collectible', lane: 0, y: 3800 },
    { type: 'obstacle', subtype: 'sign', lanes: [2], y: 4000, height: OBSTACLE_HIGH },

    // CP3: NPC遭遇 #1（橘猫）
    { type: 'npc', id: 'orange_cat', subtype: 'cat', lane: 1, y: 4600 },

    // CP8: 收集品 - 需变道
    { type: 'collectible', lane: 2, y: 5000 },

    // CP5: 突发障碍 #1（野狗）
    { type: 'sudden_obstacle', id: 'dog_1', subtype: 'dog', startLane: 0, endLane: 2, y: 5400 },

    // CP8: 收集品
    { type: 'collectible', lane: 1, y: 5600 },

    // CP2: 好奇物品 #2 - 纸箱
    { type: 'curious_item', id: 'box', lane: 0, y: 5800 },

    // 更多普通障碍
    { type: 'obstacle', subtype: 'barrier_low', lanes: [1, 2], y: 6200, height: OBSTACLE_LOW },

    // CP1: 分叉路
    { type: 'finish', y: 7000 },
];

// 城市场景序列 (y values relative to scene start)
const CITY_SEQUENCE = [
    { type: 'obstacle', subtype: 'cone', lanes: [0], y: 800, height: OBSTACLE_LOW },
    { type: 'collectible', lane: 1, y: 1000 },
    { type: 'obstacle', subtype: 'hydrant', lanes: [2], y: 1100, height: OBSTACLE_LOW },
    { type: 'npc', id: 'pedestrian', subtype: 'human', lane: 1, y: 1400 },
    { type: 'obstacle', subtype: 'car', lanes: [0, 1], y: 1800, height: OBSTACLE_HIGH },
    { type: 'collectible', lane: 2, y: 2000 },
    // CP4: 食物双选 #1
    { type: 'food_choice', id: 'food_1', leftType: 'wild', rightType: 'human', y: 2200 },
    // CP7: 安全区 #2
    { type: 'safe_zone', id: 'safe_2', startY: 2600, endY: 3400 },
    { type: 'collectible', lane: 0, y: 2800 },
    // CP5: 突发障碍 #2（花盆）
    { type: 'sudden_obstacle', id: 'flowerpot', subtype: 'falling', lane: 1, y: 4000 },
    // CP2: 好奇物品 #3 - 风车
    { type: 'curious_item', id: 'windmill', lane: 2, y: 4600 },
    { type: 'npc', id: 'small_dog', subtype: 'dog', lane: 1, y: 5200 },
    { type: 'collectible', lane: 1, y: 5000 },
    // CP4: 食物双选 #2
    { type: 'food_choice', id: 'food_2', leftType: 'human', rightType: 'wild', y: 5800 },
    // CP5: 突发障碍 #3（花盆2）
    { type: 'sudden_obstacle', id: 'flowerpot_2', subtype: 'falling', lane: 0, y: 6400 },
    // CP7: 安全区 #3
    { type: 'safe_zone', id: 'safe_3', startY: 6800, endY: 7600 },
    { type: 'obstacle', subtype: 'lamppost', lanes: [1], y: 7800, height: OBSTACLE_HIGH },
    // 终点
    { type: 'finish', y: 8200 },
];

// 乡村场景序列 (y values relative to scene start)
const RURAL_SEQUENCE = [
    { type: 'obstacle', subtype: 'bush', lanes: [0], y: 800, height: OBSTACLE_LOW },
    { type: 'collectible', lane: 1, y: 1000 },
    { type: 'obstacle', subtype: 'rock', lanes: [1, 2], y: 1200, height: OBSTACLE_HIGH },
    // CP3: NPC遭遇 #2（白猫）
    { type: 'npc', id: 'white_cat', subtype: 'cat', lane: 1, y: 1600 },
    { type: 'collectible', lane: 2, y: 1800 },
    // CP2: 好奇物品 #3 - 铃铛
    { type: 'curious_item', id: 'bell', lane: 0, y: 2200 },
    // CP4: 食物双选 #1
    { type: 'food_choice', id: 'food_1', leftType: 'wild', rightType: 'human', y: 2600 },
    // CP7: 安全区 #2
    { type: 'safe_zone', id: 'safe_2', startY: 3000, endY: 3800 },
    { type: 'collectible', lane: 0, y: 3200 },
    // CP5: 突发障碍 #2（树枝）
    { type: 'sudden_obstacle', id: 'branch', subtype: 'falling', startLane: 0, endLane: 1, y: 4200 },
    { type: 'obstacle', subtype: 'fence', lanes: [2], y: 4400, height: OBSTACLE_LOW },
    // CP3: NPC遭遇 #3（山羊）
    { type: 'npc', id: 'goat', subtype: 'goat', lane: 1, y: 4800 },
    { type: 'collectible', lane: 1, y: 5000 },
    // CP4: 食物双选 #2
    { type: 'food_choice', id: 'food_2', leftType: 'human', rightType: 'wild', y: 5400 },
    // CP2: 好奇物品 #4 - 羽毛
    { type: 'curious_item', id: 'feather', lane: 2, y: 5800 },
    // CP5: 突发障碍 #3（树枝2）
    { type: 'sudden_obstacle', id: 'branch_2', subtype: 'falling', startLane: 1, endLane: 2, y: 6200 },
    // CP7: 安全区 #3
    { type: 'safe_zone', id: 'safe_3', startY: 6600, endY: 7400 },
    { type: 'obstacle', subtype: 'stump', lanes: [0], y: 7600, height: OBSTACLE_HIGH },
    { type: 'collectible', lane: 2, y: 7800 },
    // 终点
    { type: 'finish', y: 8200 },
];

// 16种猫咪品种映射
const CAT_BREEDS = {
    'SAVC': {
        name: '橘猫',
        emoji: '🐱',
        tagline: '远看肥猫大，近看大肥猫。肥猫真是大，真是大肥猫',
        description: '远看肥猫大，近看大肥猫。肥猫真是大，真是大肥猫——等等，说的不是我们橘猫吧？旁人忙着内卷内耗，咪只管找罐头、晒暖窝、和邻里和睦相处，看似随性散漫，实则心里门清分寸。今朝有粮今朝醉，明日愁来……什么！你说这里不让停大卡车是什么意思？把日子过得热气腾腾又稳稳当当，把自己养得悠悠闲闲又橘橘胖胖，就是咪的终极智慧。',
        tags: ['#社交满级', '#安稳躺平', '#遇事不慌', '#热气腾腾']
    },
    'SAVR': {
        name: '暹罗猫',
        emoji: '🐱',
        tagline: '萨瓦迪卡~是菲佣，是煤老板，是逻辑猫，也是从早到晚黏在人身边、叽叽喳喳不停的咪',
        description: '萨瓦迪卡~是菲佣，是煤老板，是逻辑猫，也是从早到晚黏在人身边、叽叽喳喳不停的咪！安稳守着熟悉的人打转，活跃得像上了发条，总在追问行踪。旁人只看见咪上蹿下跳的闹腾，心底的柔软与牵挂却只有咪自己懂，所有嬉闹都是在确认"不会被丢下"。咪对亲近的人掏心掏肺，可一点风吹草动都能戳中敏感点，晚归、冷待、环境变动，都能让咪低落许久。陪伴是给咪最好的礼物！',
        tags: ['#黏人精', '#话痨本痨', '#怕被丢下', '#敏感柔软']
    },
    'SALC': {
        name: '布偶猫',
        emoji: '🐱',
        tagline: '森莫？人说咪智商低？字桑似森莫？咪不知道，咪的模样很曼妙',
        description: '森莫？人说咪智商低？字桑似森莫？咪不知道，咪的模样很曼妙。谁家不缺一只安稳陪伴、慵懒柔软的笨蛋美咪呢？淡淡的就会顺顺的，慢慢的就会妥妥的。安安静静，是咪的态度，随遇而安，是咪的智慧。别人都说咪是易碎的布偶，可咪清楚，温柔从不是软弱，是对世界最冷静的包容。',
        tags: ['#温柔本柔', '#佛系陪伴', '#软萌不好拿捏', '#冷静包容']
    },
    'SALR': {
        name: '卷毛德文猫',
        emoji: '🐱',
        tagline: '卷毛软乎乎，粘人又爱哭，安全感全靠你',
        description: '总蜷在角落恹恹懒懒，心底却藏着细腻情绪。安稳守着小窝，慵懒得不愿抬眼，内心却格外敏感。一句无心话、一个冷淡眼神，都能让你偷偷低落，连饭都不想吃。你安静待在喜欢的人身边，撒娇都带着小心翼翼，怕热情添麻烦。周身贴着"懒""没精神"的标签，你却把所有力气，都用来消化心底的不安。怕真心被辜负，才用慵懒藏起敏感。',
        tags: ['#懒是保护色', '#细腻敏感', '#小心翼翼', '#需要安全感']
    },
    'SIVC': {
        name: '银渐层',
        emoji: '🐱',
        tagline: '银毛高冷范，独处也狂欢，遇事不慌乱',
        description: '一身银色皮毛裹着清冷气场，生人轻易不敢靠近，主打安稳独处、冷静自洽。不凑群、不凑热闹，连被rua都看心情。可谁能想到，这高冷小家伙，会追着激光笔满地跑，抱着逗猫棒玩到忘我。你不是孤僻，只是不爱无效社交，晒太阳、玩玩具、睡好觉，独处就足够舒服。遇事冷静从容，不慌不忙躲进安全区，不迎合、自尽兴，才是顶级自由。',
        tags: ['#高冷气场', '#独处自洽', '#不爱无效社交', '#顶级自由']
    },
    'SIVR': {
        name: '缅因猫',
        emoji: '🐱',
        tagline: '身形傲人，优雅独行，风吹草动都在意',
        description: '优雅伫立在角落，像气场十足的隐秘守护者。安稳待在自己的小天地，不主动靠近谁，耳朵却始终竖着，半点动静都逃不过眼睛。你对陌生人事充满戒备，环境微小变化都能让你警惕，独来独往的外表下，裹着满满的不安。唯有摸清周遭一切，才能睡得踏实。你不是难接近，只是怕被打扰，怕突发变化打乱安稳，需要时间确认安全。',
        tags: ['#雷达在线', '#独来独往', '#警觉满级', '#需要确认安全']
    },
    'SILC': {
        name: '波斯猫',
        emoji: '🐱',
        tagline: '世间纷扰，与我无关；我的地盘，只许阳光进来',
        description: '自带慵懒贵气，从不被世间纷扰牵动心绪，主打安稳躺平、冷静通透。不吵不闹不社交，只守着阳光最好的角落静卧打盹。你对万事看得淡然，旁人的热闹、外界的变化，都难掀波澜。不折腾无用冒险，不应付无效社交，守着小窝过安稳日子，就足够满足。面对突发状况，始终优雅冷静，万事难扰本心。在纷乱里守一方清净，本就是难得的清醒。',
        tags: ['#慵懒贵气', '#冷静通透', '#万事淡然', '#守一方清净']
    },
    'SILR': {
        name: '俄罗斯蓝猫',
        emoji: '🐱',
        tagline: '蓝灰优雅身，安静小焦虑，缩在角落观天地',
        description: '立耳挺拔、身形优雅，周身裹着淡淡的疏离感。安稳缩在无人注意的角落，连呼吸都放轻，怕惊扰旁人。你对陌生人事充满戒备，一点声响就立刻蜷缩躲藏，独来独往，撒娇都带着小心翼翼。身边总传来"懒""胆小"的评价，你只是太怕被伤害，才用慵懒和沉默裹紧自己。你不是不愿靠近，只是需要足够的耐心与温柔，才敢相信世界安全。',
        tags: ['#胆小软萌', '#角落守望者', '#需要耐心温柔', '#敏感独处']
    },
    'AAVC': {
        name: '黑猫',
        emoji: '🐱',
        tagline: '玄墨裹一身，福运自登门',
        description: '当你在凝视深渊的时候，咪也在凝视你——静则完美隐身，默默观察世界；动则轻跃若羽，像一阵黑旋风！怀揣冒险热忱，保有亲近本心，日常灵动活跃，灵魂自带冷静。从第三十三届躲猫猫冠军到暗夜骑士，咪做对了这六点……',
        tags: ['#敢闯敢护', '#社交热忱', '#冷静稳局', '#温柔的巨人']
    },
    'AAVR': {
        name: '阿比西尼亚猫',
        emoji: '🐱',
        tagline: '我跑很快，但你能不能别丢下我？',
        description: '对世界满是热忱，永远停不下探索的脚步，主打热情似火、爱闯爱闹。你对新鲜事充满好奇，总拉着同伴奔赴未知，活力满格。爱黏着身边人分享喜怒哀乐，却对"被落下"格外敏感，兴冲冲跑远，回头无人跟随，瞬间就会蔫掉。旁人觉得你精力旺盛没心没肺，只有你清楚，所有闹腾都是在确认"不是一个人"，怕跑得太快，最后只剩自己。',
        tags: ['#热情炸弹', '#探险家', '#怕被落下', '#活力满格']
    },
    'AALC': {
        name: '美短猫',
        emoji: '🐱',
        tagline: '闯得出去，也收得回来；玩得尽兴，也活得清醒',
        description: '既能撒欢探险，也能安然躺卧，把生活过得张弛有度，主打动静皆宜、清醒自洽。白天跑遍院子探险，晚上就回到熟悉的人身旁静卧打盹，踏实又安心。你乐于亲近他人，分享探险趣事，面对突发状况，总能冷静处理。不执着于冒险，不沉溺于安稳，在探索与陪伴间找到平衡。看遍世界风景，守住眼前温暖，就是最舒服的活法。',
        tags: ['#动静皆宜', '#清醒自洽', '#张弛有度', '#探索与陪伴']
    },
    'AALR': {
        name: '孟买猫',
        emoji: '🐱',
        tagline: '我不是不想闯，只是需要你在身后，给我一点勇气',
        description: '一身漆黑皮毛裹着好奇，却总在试探时怯生生缩回。心底藏着对门外世界的向往，可刚踏出一步，稍有动静就退回熟悉怀抱。你愿意亲近喜欢的人，撒娇打滚毫无保留，面对陌生环境却格外敏感。不喜欢一成不变，却没勇气独自面对未知，只想在安心的陪伴下慢慢试探。身边总说你"懒""胆小"，你只是太需要安全感，有人兜底，才敢放心去闯。',
        tags: ['#好奇又胆怯', '#需要人兜底', '#撒娇无保留', '#慢慢试探']
    },
    'AIVC': {
        name: '狸花猫',
        emoji: '🐱',
        tagline: '风里来雨里去，我的路我自己走',
        description: '生于街巷、长于自由，咪是江湖侠客，方圆十里的鼠都已被咪承包！猫生得意须尽欢，得挠人处且挠人。不喜欢被束缚，不爱无用社交，宁愿闯荡四方、爬墙抓鼠，也不困在安稳小窝。咪习惯独来独往、不依附他人，遇到麻烦，总能凭自己冷静解决。不迎合、不被定义，按自己的节奏活成自由模样，风为友、野为乐，独行也足够精彩。',
        tags: ['#野性独行', '#清醒独立', '#不被定义', '#独行也精彩']
    },
    'AIVR': {
        name: '豹猫',
        emoji: '🐱',
        tagline: '我的眼睛里藏着丛林，我的雷达永远在线',
        description: '骨子里刻着丛林野性，是敏锐警觉的独行猎手，主打警惕满级、独来独往。天生爱探索无人之境，活力充沛无惧艰险，神经却始终紧绷，一点风吹草动就立刻戒备。你独来独往、不喜群居，对危险的感知远超常人，环境细微变化都能让你不安。不爱安稳小窝，偏爱闯荡天地，却怕突发危险打破平衡。旁人觉得你冷酷，你只是怕被伤害，才用警惕裹紧自己。',
        tags: ['#丛林猎手', '#警惕满级', '#敏锐独行', '#怕被伤害']
    },
    'AILC': {
        name: '挪威森林猫',
        emoji: '🐱',
        tagline: '风往哪吹，我往哪走；走到哪，哪就是风景',
        description: '漫步林间、登高望远，随性探索却从不急躁，主打自在通透、冷静从容。不喜欢被束缚，不爱喧闹人群，宁愿爬上高枝看风景、吹晚风，也不困在小窝。你独来独往，却对世界保持淡淡探索欲，不慌不忙、慢悠悠前行，累了就静卧打盹。面对外界变化，始终冷静淡然，万事难扰心境。按自己的节奏看遍风景，本就是难得的幸福。',
        tags: ['#自在通透', '#冷静从容', '#随性探索', '#按自己节奏']
    },
    'AILR': {
        name: '奶牛猫',
        emoji: '🐱',
        tagline: '有黑又有白，气质自然来',
        description: '世人笑我太疯癫，我笑世人喵喵喵。天才在左，本咪在右。疯闹随性，自在逍遥。自古疯癫多智者，精神病都是高智商。白手套燕尾服，与生俱来的绅士风度。奶多牛少是我，牛多奶少也是我，黑白搭配，尽显尊贵。冷知识：黑猫警长也是本咪。',
        tags: ['#好奇又胆怯', '#试探又退缩', '#敏感独行', '#慢慢确认']
    },
};

// 维度描述
const DIMENSION_INFO = {
    d1: { name: '探索性', low: '安稳', high: '冒险', gradient: ['#4A90D9', '#50C878'] },
    d2: { name: '社交性', low: '独处', high: '亲近', gradient: ['#FFD700', '#FF69B4'] },
    d3: { name: '活跃度', low: '慵懒', high: '活跃', gradient: ['#50C878', '#FF8C00'] },
    d4: { name: '应激性', low: '冷静', high: '敏感', gradient: ['#00CED1', '#FF4444'] },
};

// 结局描述
const ENDING_INFO = {
    home: {
        title: '回家结局',
        description: '猫咪找到了温暖的家，有爱它的主人在等它回来。'
    },
    adopted: {
        title: '收养结局',
        description: '一只温暖的手伸向了猫咪，给了它一个新家。'
    },
    wanderer: {
        title: '流浪结局',
        description: '猫咪在夕阳下自由奔跑，世界就是它的家。'
    }
};
