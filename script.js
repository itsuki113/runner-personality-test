/**
 * もしあなたが長距離ランナーだったら？ 性格診断
 * メインロジック（全22問シャッフル出題・5段階評価採点・全16タイプ結果描画）
 */

"use strict";

/* ==========================================================================
   1. 軸定義・反対タイプマップ
   ========================================================================== */

/**
 * 4つの判定軸の定義
 * 同点になった場合は left（C・S・I・L）を採用する仕様
 */
const AXES = [
  {
    key: "CP",
    title: "感情の出方",
    left: { code: "C", label: "冷静" },
    right: { code: "P", label: "情熱" }
  },
  {
    key: "SV",
    title: "パフォーマンスの波",
    left: { code: "S", label: "安定" },
    right: { code: "V", label: "気分屋" }
  },
  {
    key: "IT",
    title: "集団との距離感",
    left: { code: "I", label: "マイペース" },
    right: { code: "T", label: "人に合わせる" }
  },
  {
    key: "LG",
    title: "攻略アプローチ",
    left: { code: "L", label: "理論" },
    right: { code: "G", label: "根性" }
  }
];

/** 各タイプコードに対する反対側のコード */
const OPPOSITE_MAP = {
  C: "P",
  P: "C",
  S: "V",
  V: "S",
  I: "T",
  T: "I",
  L: "G",
  G: "L"
};

/* ==========================================================================
   2. 質問データ（全22問・5段階評価用）
      target は「当てはまる」を選んだ際に加点されるアルファベット
   ========================================================================== */
const QUESTIONS = [
  // ① 感情の出方（C:冷静 vs P:情熱）［5問］
  {
    id: 1,
    axis: "CP",
    target: "C",
    text: "仕事や課題の締め切り直前にピンチになっても、焦りを表に出さず淡々と片づける方だ。"
  },
  {
    id: 2,
    axis: "CP",
    target: "P",
    text: "ずっと目標にしていたことが成功した瞬間、嬉しさが顔や声に出て、思わずガッツポーズしたり誰かに報告したりしやすい。"
  },
  {
    id: 3,
    axis: "CP",
    target: "C",
    text: "納得できないことやイラッとする場面に出会っても、一度グッと飲み込んで表情を変えずに冷静に状況を整理する。"
  },
  {
    id: 4,
    axis: "CP",
    target: "P",
    text: "映画やドラマ、スポーツ観戦で心を動かされると、思わず声が出たり涙ぐんだりして感情が表に出やすい。"
  },
  {
    id: 5,
    axis: "CP",
    target: "C",
    text: "人前で発表したり大事な本番を迎えたりする直前は、緊張を表に出さず淡々とした表情で待機していることが多い。"
  },

  // ② パフォーマンスの波（S:安定 vs V:気分屋）［5問］
  {
    id: 6,
    axis: "SV",
    target: "S",
    text: "眠い日や雨の日でも、決めた作業や勉強、ルーティンを大体同じペースでこなせる。"
  },
  {
    id: 7,
    axis: "SV",
    target: "V",
    text: "これまでの成果を振り返ると、すごい結果を出す時もあれば予想外にうまくいかない時もあり、波が大きい。"
  },
  {
    id: 8,
    axis: "SV",
    target: "S",
    text: "予定通りにいかない日や調子が悪い朝でも、いつもの手順を崩さず淡々と立て直すことができる。"
  },
  {
    id: 9,
    axis: "SV",
    target: "V",
    text: "休日は、スイッチが入るととことん動くが、切れると一日中ダラダラしてしまうことが多い。"
  },
  {
    id: 10,
    axis: "SV",
    target: "S",
    text: "長期間のプロジェクトや続けたい習慣がある時、初日から最終日まで一定のペースでコツコツ続けられる。"
  },

  // ③ 集団との距離感（I:マイペース vs T:人に合わせる）［5問］
  {
    id: 11,
    axis: "IT",
    target: "I",
    text: "何かを頑張る時や集中したい時は、他人のペースに乱されないよう一人で自分の世界に集中したい。"
  },
  {
    id: 12,
    axis: "IT",
    target: "T",
    text: "友人やグループで何かを決める時、自分の意見と周りが違っても場の空気を大事にして周りに歩調を合わせる。"
  },
  {
    id: 13,
    axis: "IT",
    target: "I",
    text: "チームやグループの中では、フォロー役に回るより自分の担当や目標に集中して結果を出す役の方が向いている。"
  },
  {
    id: 14,
    axis: "IT",
    target: "T",
    text: "誰かと一緒に旅行や外出をする時、自分の希望より相手の行きたい場所や体力に合わせて全体が楽しめるように動く。"
  },
  {
    id: 15,
    axis: "IT",
    target: "I",
    text: "複数人で会話している時、話題に流されすぎず自分の考えや好きなタイミングで話すことが多い。"
  },

  // ④ 攻略アプローチ（L:理論 vs G:根性）［7問］
  {
    id: 16,
    axis: "LG",
    target: "L",
    text: "新しい家電やアプリ、勉強法などを選ぶ時は、口コミやデータ、仕組みを調べて納得できる根拠があるかを重視する。"
  },
  {
    id: 17,
    axis: "LG",
    target: "G",
    text: "少しハードルの高い目標に挑戦する時、細かい計画より「最後は気合でどうにかする」と決めて動き出すことが多い。"
  },
  {
    id: 18,
    axis: "LG",
    target: "L",
    text: "何かで失敗してしまったあとは、「準備ややり方が悪かった」と原因をロジカルに分析して次に活かす。"
  },
  {
    id: 19,
    axis: "LG",
    target: "G",
    text: "説明書やマニュアルがある新しい作業でも、とりあえず手を動かして覚えて、詰まったら気合で解決する方だ。"
  },
  {
    id: 20,
    axis: "LG",
    target: "L",
    text: "「もう限界かも」と思うような大変な作業を目の前にしたら、やり方を変えたり効率化したりして負荷を減らす工夫を考える。"
  },
  {
    id: 21,
    axis: "LG",
    target: "G",
    text: "誰かに相談された時は、具体的な解決策を並べるより「大丈夫、気持ちで負けるな」と背中を押したり励ましたりしやすい。"
  },
  {
    id: 22,
    axis: "LG",
    target: "L",
    text: "迷った時に最終的に決断を下すのは、メリット・デメリットを比べてより納得できる方だ。"
  }
];

/* ==========================================================================
   3. 全16タイプの結果データ（辞書形式）
   ========================================================================== */
const RESULT_TYPES = {
  CSIL: {
    name: "精密機械ランナー",
    description: "常に表情を変えず、データと自分の体感だけを頼りに誤差のない走りを刻む職人タイプ。",
    daily: {
      trait: "毎日の起床・就寝や食事の時間が決まっており、予定が狂うのを嫌う。",
      strength: "スケジュール管理やタスク消化が正確で、期限を守れる。",
      weakness: "突発的な予定変更やノープランの行動になると、少し戸惑ってしまう。"
    },
    running: {
      trait: "レース中の感情の揺れが極めて少なく、設定ペースの維持やコンディション調整の再現性が高い。",
      strength: "大崩れしない圧倒的な安定感と、ペース配分の正確さ。感情に流されないため、後半の失速リスクを最小限に抑えられる。",
      weakness: "想定外のペース変化や、計算が通用しない泥臭い消耗戦になると対応が後手に回りやすい。"
    },
    compatibility: {
      code: "PVTG",
      name: "奇跡のヒーローランナー",
      reason: "自分の冷静なベースと、相手の爆発的な感情が補完し合うため。"
    }
  },

  CSIG: {
    name: "孤高の求道ランナー",
    description: "表には出さないが、内面に強い意志を秘め、誰よりも黙々と自分自身を追い込み続けるタイプ。",
    daily: {
      trait: "一人の時間を大切にし、決めたルーティンや習慣を誰にも言わずに続ける。",
      strength: "コツコツとした努力が苦にならず、資格勉強や自己研鑽で結果を出せる。",
      weakness: "困っていても周りに頼らず、限界まで一人で抱え込んでしまう。"
    },
    running: {
      trait: "孤独なジョグや単調なロング走を苦にせず、決めたメニューを淡々と消化する。",
      strength: "高い継続力と精神的なタフさ。周囲のペースや評価に左右されないため、長い時間をかけて着実に走力を伸ばせる。",
      weakness: "限界まで我慢しすぎてしまうため、故障やオーバートレーニングのサインに気づくのが遅れやすい。"
    },
    compatibility: {
      code: "PSTL",
      name: "情熱の司令塔ランナー",
      reason: "自分では言えない本音や客観的な調整の必要性を、相手が論理と熱量で引き出してくれるため。"
    }
  },

  CSTL: {
    name: "参謀ペースメーカーランナー",
    description: "周囲の息遣いや集団の空気を冷静に観察し、チーム全体が最適に走れるようコントロールするタイプ。",
    daily: {
      trait: "会話やグループの輪の中で、自然と全体の空気や進行状況を把握している。",
      strength: "調整力が高く、周囲が動きやすいように先回りして段取りを組める。",
      weakness: "自分の希望を後回しにしがちで、気づかないうちに気疲れしてしまう。"
    },
    running: {
      trait: "自分のこと以上に集団のリズムや相手の調子を敏感に察知し、適切な位置取りができる。",
      strength: "レース展開を読む力と、高い協調性。集団走や駅伝で、仲間の力を最大限に引き出す役割を担える。",
      weakness: "周囲に気を使いすぎるあまり、自分が勝負すべき局面でも遠慮して力を温存しきれないことがある。"
    },
    compatibility: {
      code: "PVIG",
      name: "爆発力の特攻ランナー",
      reason: "勢いだけで飛び出しがちな相手を冷静に制御し、逆に自分は相手の突破力に刺激を受けられるため。"
    }
  },

  CSTG: {
    name: "鉄壁の黒子ランナー",
    description: "文句ひとつ言わず、苦しい表情も見せずにチームや仲間のために耐え抜く献身的なタイプ。",
    daily: {
      trait: "目立つことよりも、誰かのサポートや裏方の作業を黙々とこなすのが落ち着く。",
      strength: "責任感が強く、一度引き受けたことは最後まで投げ出さない。",
      weakness: "頼まれごとを断れず、自分のキャパシティを超えて背負い込んでしまう。"
    },
    running: {
      trait: "縁の下の力持ちとして、風よけや集団の後ろからの声かけなど、地味ながら重要な役割を全うする。",
      strength: "逆境での粘り強さと、周囲からの絶対的な信頼。調子が悪い日でも最低限の仕事は必ず果たす。",
      weakness: "自己主張が控えめなため、本当にきつい時や自分の記録を狙いたい時でも周囲に合わせて無理をしがち。"
    },
    compatibility: {
      code: "PVIL",
      name: "ひらめき勝負師ランナー",
      reason: "自分の安定感と献身性が、勝負所で自由な発想をする相手の安心材料になるため。"
    }
  },

  CVIL: {
    name: "省エネ戦略家ランナー",
    description: "普段は淡々と省エネで走りつつ、自分の中で「今日は行ける」とスイッチが入った時に最小限の労力で結果を出すタイプ。",
    daily: {
      trait: "興味のあることには異常な集中力を発揮するが、それ以外は徹底的に省エネで過ごす。",
      strength: "効率化の工夫が得意で、短い時間でも要領よく高い成果を出せる。",
      weakness: "気乗りしない作業はギリギリまで後回しにしてしまう。"
    },
    running: {
      trait: "無駄な動きや無駄な練習を嫌い、効率よく結果を出すためのショートカットを無意識に探す。",
      strength: "ここ一番での勝負勘と、合理的な省エネ走法。気が乗った日のパフォーマンスは周囲の予想を大きく超える。",
      weakness: "モチベーションが上がらない練習やレースでは無意識に力を抜いてしまい、結果にムラが出やすい。"
    },
    compatibility: {
      code: "PSTG",
      name: "魂のキャプテンランナー",
      reason: "淡白になりがちな自分の心に、相手の真っ直ぐな熱量が程よく火をつけてくれるため。"
    }
  },

  CVIG: {
    name: "静かなる一匹狼ランナー",
    description: "普段は自分の世界を守ってマイペースに過ごしているが、一度スイッチが入ると顔色ひとつ変えずに爆発するタイプ。",
    daily: {
      trait: "群れずに自分のペースで行動し、心の中で密かに興味のスイッチが切り替わる。",
      strength: "周囲の意見や流行に流されず、自分の軸を持って決断できる。",
      weakness: "連絡や報連相がマイペースになりやすく、周囲に「何を考えているか分かりにくい」と思われがち。"
    },
    running: {
      trait: "他人と群れることを好まず、自分の感覚とコンディションの波に正直に行動する。",
      strength: "一発の爆発力と、外部のプレッシャーを寄せ付けない独特の集中力。",
      weakness: "周囲とリズムが合わないため、集団走での協調や、チーム全体の雰囲気づくりが苦手になりやすい。"
    },
    compatibility: {
      code: "CSTL",
      name: "参謀ペースメーカーランナー",
      reason: "干渉しすぎず、必要な時だけ冷静にサポートしてくれる距離感が心地よいため。"
    }
  },

  CVTL: {
    name: "カメレオン計算ランナー",
    description: "その日の自分のコンディションと相手の動きを見極め、レースごとに戦術を自在に変えられる器用なタイプ。",
    daily: {
      trait: "相手やその場の雰囲気によって、自然と自分の立ち回りや話し方を変えられる。",
      strength: "どんな環境にもすぐになじめる適応力と、バランス感覚の良さ。",
      weakness: "選択肢やリスクを考えすぎてしまい、いざという時の決断が遅れやすい。"
    },
    running: {
      trait: "固定観念にとらわれず、相手のペースや天候に合わせて柔軟に走り方を調整する。",
      strength: "状況対応力の高さと、駆け引きの上手さ。どんな展開のレースでも器用に立ち回ることができる。",
      weakness: "選択肢が見えすぎてしまうため、レース中に迷いが生じやすく、思い切った勝負に出遅れることがある。"
    },
    compatibility: {
      code: "PSIG",
      name: "不屈のストイックランナー",
      reason: "ブレない軸を持つ相手と組むことで、自分の柔軟性が迷走せずに活かされるため。"
    }
  },

  CVTG: {
    name: "隠れ闘志のスイッチランナー",
    description: "普段は穏やかで周囲に合わせているが、仲間の一言やライバルの挑発で静かに闘志のスイッチが入るタイプ。",
    daily: {
      trait: "普段は穏やかで控えめだが、納得できないことや火がついたことには急に負けず嫌いになる。",
      strength: "人当たりが良く、周囲からの応援や期待をエネルギーに変えて伸びる。",
      weakness: "環境や人間関係に気分が左右されやすく、一人で淡々と進める作業が続きにくい。"
    },
    running: {
      trait: "感情を表に出さないまま内側のエネルギーを溜め込み、特定のきっかけで一気に解放する。",
      strength: "周囲の空気に乗って力を引き出す爆発力と、人当たりの良さ。",
      weakness: "自分一人だけではスイッチが入りにくく、環境や周囲のテンションにパフォーマンスが左右されやすい。"
    },
    compatibility: {
      code: "PSIL",
      name: "熱血分析ランナー",
      reason: "常に高い熱量と明確な目標を示す相手が、自分のスイッチを押す良いトリガーになるため。"
    }
  },

  PSIL: {
    name: "熱血分析ランナー",
    description: "誰よりも熱い向上心を持ちながら、その情熱をデータ検証や理論的なアプローチに注ぎ続けるタイプ。",
    daily: {
      trait: "日常のちょっとした工夫や目標に対しても、メモや記録をつけて改善を続ける。",
      strength: "高い向上心と論理的な思考を併せ持ち、どんな分野でも着実に実力を伸ばせる。",
      weakness: "自分にも他人にも高い基準を求めすぎて、少し息苦しくなってしまうことがある。"
    },
    running: {
      trait: "練習日誌やラップ分析を欠かさず、毎日の積み重ねに妥協しない。",
      strength: "継続的な改善力と、目標達成への強い推進力。熱量と根拠の両方があるため、着実に強くなれる。",
      weakness: "理想が高すぎるゆえに、データ上の数値が落ちたり計画が崩れたりすると、自分を追い詰めすぎてしまう。"
    },
    compatibility: {
      code: "CVTG",
      name: "隠れ闘志のスイッチランナー",
      reason: "自分の分析や熱意に素直に反応してくれるため、お互いに良い相乗効果が生まれるため。"
    }
  },

  PSIG: {
    name: "不屈のストイックランナー",
    description: "毎日熱い気持ちを燃やし続け、泥臭く愚直に自分を追い込むことで強さを手に入れる王道タイプ。",
    daily: {
      trait: "何事にも全力投球で、中途半端に手を抜くことができない。",
      strength: "圧倒的な行動力と粘り強さで、周囲の信頼を勝ち取れる。",
      weakness: "休日に何もしないことにも罪悪感を覚えやすく、気づかないうちに疲労を溜め込む。"
    },
    running: {
      trait: "苦しい場面ほど燃えやすく、妥協を許さない高い基準を自分に課している。",
      strength: "圧倒的な練習量に裏打ちされた粘り強さと、決して諦めないメンタル。",
      weakness: "休むことや力を抜くことへの罪悪感が強く、疲労が抜けないまま走り続けてしまうことがある。"
    },
    compatibility: {
      code: "CVTL",
      name: "カメレオン計算ランナー",
      reason: "堅苦しくなりがちな自分の思考を、相手の柔軟な視点がほぐしてくれるため。"
    }
  },

  PSTL: {
    name: "情熱の司令塔ランナー",
    description: "論理的な戦略と熱い声かけの両方で、自分だけでなくチーム全体を引っ張り続けるリーダータイプ。",
    daily: {
      trait: "学校や職場でも自然とリーダーやまとめ役を任されることが多い。",
      strength: "目標に向かって周囲を納得させ、前向きに巻き込んでいく力がある。",
      weakness: "周りの様子を気にしすぎてしまい、自分のことを後回しにして抱え込みやすい。"
    },
    running: {
      trait: "納得感のある言葉をかけるのがうまく、練習の目的を明確にして周囲の士気を高める。",
      strength: "高い統率力と、レース中の的確な判断力。個人戦でも団体戦でも安定して力を発揮できる。",
      weakness: "自分以外のメンバーのことまで抱え込みやすく、チームが低迷すると自分のパフォーマンスにも影響が出る。"
    },
    compatibility: {
      code: "CSIG",
      name: "孤高の求道ランナー",
      reason: "多くを語らない相手を的確に理解して活かしつつ、相手のブレない姿勢に助けられるため。"
    }
  },

  PSTG: {
    name: "魂のキャプテンランナー",
    description: "どんな状況でも気持ちを前面に出し、仲間のために限界まで体を張り続ける熱血タイプ。",
    daily: {
      trait: "喜怒哀楽が分かりやすく、困っている人を見ると放っておけない。",
      strength: "真っ直ぐな誠実さと熱意で、周囲の人を元気づけたり団結させたりできる。",
      weakness: "感情が先走ってしまい、後から冷静になって振り返ると無理をしすぎていることがある。"
    },
    running: {
      trait: "苦しい時にこそ大きな声を出し、周囲の士気を鼓舞することに長けている。",
      strength: "逆境での精神的強さと、チームを一つにまとめる求心力。駅伝や団体戦で異常な強さを発揮する。",
      weakness: "感情が高ぶりすぎてオーバーペースになりやすく、冷静な調整や休養の判断が遅れがち。"
    },
    compatibility: {
      code: "CVIL",
      name: "省エネ戦略家ランナー",
      reason: "突っ走りやすい自分を、相手の冷静かつ合理的な視点が程よくブレーキをかけてくれるため。"
    }
  },

  PVIL: {
    name: "ひらめき勝負師ランナー",
    description: "熱い情熱と直感的なロジックを武器に、大一番のレースで周囲をあっと言わせる勝負師タイプ。",
    daily: {
      trait: "「これ面白そう！」と思ったらすぐ試してみる、アイデアと直感の塊。",
      strength: "常識にとらわれない発想力と、新しいことに飛び込む行動力がある。",
      weakness: "熱しやすく冷めやすいところがあり、単調なルーティン作業が続かない。"
    },
    running: {
      trait: "単調な積み重ねよりも「こう走ったら面白い」という仮説と直感を大切にする。",
      strength: "ここぞという場面での度胸と、セオリーにとらわれない独創的なレース展開。",
      weakness: "飽きっぽく、納得できない練習や普段のルーティンでは集中力が続きにくい。"
    },
    compatibility: {
      code: "CSTG",
      name: "鉄壁の黒子ランナー",
      reason: "自分の自由な発想や波のある走りを、相手の安定した姿勢がしっかり支えてくれるため。"
    }
  },

  PVIG: {
    name: "爆発力の特攻ランナー",
    description: "気持ちに火がついた時の気迫と突破力が凄まじく、最初から全力で勝負を挑む攻撃的なタイプ。",
    daily: {
      trait: "思い立ったら即行動で、細かい計画を立てる前にまず動き出す。",
      strength: "ここ一番での思い切りの良さと、逆境を跳ね返す爆発的なエネルギーがある。",
      weakness: "勢い余って空回りしたり、先のことを考えずに動いて後から苦労したりすることがある。"
    },
    running: {
      trait: "計算や守りに入ることを嫌い、「行けるところまで行く」という思い切りの良さを持つ。",
      strength: "序盤からレースを動かす圧倒的な推進力と、乗った時の止められない爆発力。",
      weakness: "オーバーペースによる失速リスクが高く、レースの波が極めて激しい。"
    },
    compatibility: {
      code: "CSTL",
      name: "参謀ペースメーカーランナー",
      reason: "暴走しがちな自分の勢いを、相手がちょうどいいタイミングで引き出して整えてくれるため。"
    }
  },

  PVTL: {
    name: "お祭り策士ランナー",
    description: "大舞台の熱気やライバルとの駆け引きを楽しみながら、その場の勢いと計算で覚醒するエンターテイナータイプ。",
    daily: {
      trait: "イベントや人が集まる場が大好きで、その場を盛り上げつつ空気もしっかり読んでいる。",
      strength: "コミュニケーション能力が高く、人を楽しませながら物事をうまく進められる。",
      weakness: "一人の静かな時間や地道な事務作業になると、途端に集中力が切れやすい。"
    },
    running: {
      trait: "注目されるほど燃えやすく、観客の声援やライバルの存在をエネルギーに変える。",
      strength: "大舞台での強さと、レース展開を盛り上げる勝負勘。",
      weakness: "観客の少ない記録会や地味な練習ではスイッチが入りにくく、実力を出し切れないことがある。"
    },
    compatibility: {
      code: "CSIL",
      name: "精密機械ランナー",
      reason: "自分の勢いや波を、相手の変わらない精密なリズムが冷静に補正してくれるため。"
    }
  },

  PVTG: {
    name: "奇跡のヒーローランナー",
    description: "仲間の声援や「絶対に負けられない」という逆境で、本来の実力以上の力を引き出す主役タイプ。",
    daily: {
      trait: "誰かと一緒にいる時や応援されている時に、普段以上の力が湧いてくる。",
      strength: "愛嬌があり、ピンチの場面でも周囲の協力を引き寄せて乗り切れる。",
      weakness: "気分や周囲の雰囲気に強く影響されるため、モチベーションの維持に波が出やすい。"
    },
    running: {
      trait: "周囲の期待や感情をダイレクトに吸収し、それを爆発的なエネルギーに変換する。",
      strength: "土壇場での底力と、奇跡的な粘り。チームや応援する人の心を動かす走りを見せる。",
      weakness: "気分や環境への依存度が非常に高く、一人で黙々と追い込む期間が続くと調子を落としやすい。"
    },
    compatibility: {
      code: "CSIL",
      name: "精密機械ランナー",
      reason: "感情で動く自分とは正反対の相手から学ぶことで、走りに揺るぎない安定感が加わるため。"
    }
  }
};

/* ==========================================================================
   4. アプリケーション状態管理
   ========================================================================== */
const state = {
  /** シャッフル後の出題順配列 */
  shuffledQuestions: [],
  /** 現在の質問インデックス（0 〜 21） */
  currentIndex: 0,
  /** 各出題インデックスに対する回答値（2, 1, 0, -1, -2 / 未回答は null） */
  answers: [],
  /** 質問切り替えアニメーション中の連打防止フラグ */
  isTransitioning: false
};

/* ==========================================================================
   5. DOM要素の取得
   ========================================================================== */
const elements = {
  // 画面セクション
  screenStart: document.getElementById("screen-start"),
  screenQuiz: document.getElementById("screen-quiz"),
  screenResult: document.getElementById("screen-result"),

  // ヘッダー・スタート画面
  brandHomeBtn: document.getElementById("brand-home-btn"),
  btnStart: document.getElementById("btn-start"),

  // 質問画面
  questionCounter: document.getElementById("question-counter"),
  progressPercent: document.getElementById("progress-percent"),
  progressBarContainer: document.getElementById("progress-bar-container"),
  progressFill: document.getElementById("progress-fill"),
  questionStage: document.getElementById("question-stage"),
  questionText: document.getElementById("question-text"),
  choiceButtons: Array.from(document.querySelectorAll(".choice-btn")),
  btnPrev: document.getElementById("btn-prev"),
  btnQuit: document.getElementById("btn-quit"),

  // 結果画面
  resultTypeCode: document.getElementById("result-type-code"),
  resultTypeName: document.getElementById("result-type-name"),
  resultDescription: document.getElementById("result-description"),
  axesGauges: document.getElementById("axes-gauges"),
  dailyTrait: document.getElementById("daily-trait"),
  dailyStrength: document.getElementById("daily-strength"),
  dailyWeakness: document.getElementById("daily-weakness"),
  runningTrait: document.getElementById("running-trait"),
  runningStrength: document.getElementById("running-strength"),
  runningWeakness: document.getElementById("running-weakness"),
  compatCode: document.getElementById("compat-code"),
  compatName: document.getElementById("compat-name"),
  compatReason: document.getElementById("compat-reason"),
  btnShareX: document.getElementById("btn-share-x"),
  btnRetry: document.getElementById("btn-retry")
};

/* ==========================================================================
   6. ユーティリティ関数
   ========================================================================== */

/**
 * 配列を Fisher-Yates 法でシャッフルした新しい配列を返す
 * 元の配列は破壊しない
 */
function shuffleArray(source) {
  const arr = source.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = arr[i];
    arr[i] = arr[j];
    arr[j] = temp;
  }
  return arr;
}

/**
 * 指定した画面（"start" | "quiz" | "result"）のみを表示し、先頭へスクロールする
 */
function switchScreen(screenName) {
  const map = {
    start: elements.screenStart,
    quiz: elements.screenQuiz,
    result: elements.screenResult
  };

  Object.entries(map).forEach(([key, section]) => {
    const isTarget = key === screenName;
    section.classList.toggle("is-active", isTarget);
    section.setAttribute("aria-hidden", String(!isTarget));
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ==========================================================================
   7. 質問画面の制御
   ========================================================================== */

/**
 * 診断を最初から開始する（毎回全22問をランダム順で出題）
 */
function startQuiz() {
  state.shuffledQuestions = shuffleArray(QUESTIONS);
  state.currentIndex = 0;
  state.answers = new Array(QUESTIONS.length).fill(null);
  state.isTransitioning = false;

  renderQuestion(false);
  switchScreen("quiz");
}

/**
 * 現在の質問と進捗バーを画面に描画する
 * @param {boolean} withAnimation 切り替えアニメーションを伴うか
 */
function renderQuestion(withAnimation) {
  const total = state.shuffledQuestions.length;
  const currentNum = state.currentIndex + 1;
  const question = state.shuffledQuestions[state.currentIndex];
  const savedAnswer = state.answers[state.currentIndex];

  // 進捗テキスト・進捗バーを更新（回答済みの進み具合を視覚化）
  const progressRatio = Math.round((state.currentIndex / total) * 100);
  elements.questionCounter.textContent = `Q. ${currentNum} / ${total}`;
  elements.progressPercent.textContent = `${progressRatio}%`;
  elements.progressBarContainer.setAttribute("aria-valuenow", String(currentNum));
  elements.progressFill.style.width = `${(currentNum / total) * 100}%`;

  // 「1つ前の質問に戻る」ボタンの活性制御
  elements.btnPrev.disabled = state.currentIndex === 0;

  // 質問文の描画
  elements.questionText.textContent = question.text;

  // 選択肢のハイライト更新（戻った際に以前の回答が分かるようにする）
  elements.choiceButtons.forEach((btn) => {
    const value = Number(btn.dataset.value);
    btn.classList.toggle("is-selected", savedAnswer === value);
  });

  // フェードインアニメーションを再適用
  if (withAnimation) {
    elements.questionStage.classList.remove("is-transitioning");
    elements.questionStage.style.animation = "none";
    // リフローを強制してアニメーションを再生
    void elements.questionStage.offsetWidth;
    elements.questionStage.style.animation = "";
  }
}

/**
 * 選択肢クリック時の処理：回答を記録し、自動で次の質問または結果画面へ進む
 * @param {number} value 回答値（2, 1, 0, -1, -2）
 */
function handleChoiceSelect(value) {
  if (state.isTransitioning) return;
  state.isTransitioning = true;

  // 現在の質問の回答を保存
  state.answers[state.currentIndex] = value;

  // クリックしたボタンに選択中スタイルを即時反映
  elements.choiceButtons.forEach((btn) => {
    btn.classList.toggle("is-selected", Number(btn.dataset.value) === value);
  });

  // 軽やかな切り替え演出のため短時間待ってから次へ進む
  setTimeout(() => {
    const isLastQuestion = state.currentIndex >= state.shuffledQuestions.length - 1;

    if (isLastQuestion) {
      // 最終問の回答が完了したら集計して結果画面へ
      const evaluation = calculateResult();
      renderResult(evaluation);
      switchScreen("result");
      state.isTransitioning = false;
      return;
    }

    elements.questionStage.classList.add("is-transitioning");

    setTimeout(() => {
      state.currentIndex += 1;
      renderQuestion(true);
      state.isTransitioning = false;
    }, 140);
  }, 150);
}

/**
 * 「1つ前の質問に戻る」処理
 */
function handlePrevQuestion() {
  if (state.isTransitioning || state.currentIndex <= 0) return;
  state.isTransitioning = true;

  elements.questionStage.classList.add("is-transitioning");

  setTimeout(() => {
    state.currentIndex -= 1;
    renderQuestion(true);
    state.isTransitioning = false;
  }, 140);
}

/* ==========================================================================
   8. 採点ロジック（5段階評価）
   ========================================================================== */

/**
 * 全22問の回答履歴から8項目のスコア・4文字タイプコード・各軸パーセンテージを算出する
 * ※毎回回答配列から一括集計するため、「戻る」で選び直してもスコアずれが起きない
 */
function calculateResult() {
  // 各アルファベットのスコア初期化
  const scores = {
    C: 0,
    P: 0,
    S: 0,
    V: 0,
    I: 0,
    T: 0,
    L: 0,
    G: 0
  };

  // 各質問の回答に応じて加点
  state.shuffledQuestions.forEach((question, index) => {
    const answerValue = state.answers[index];
    if (answerValue === null || answerValue === 0) {
      // どちらとも言えない：両方に0（加算なし）
      return;
    }

    if (answerValue > 0) {
      // 当てはまる(+2) / 少し当てはまる(+1) → target側へ加点
      scores[question.target] += answerValue;
    } else {
      // 少し当てはまらない(-1) / 当てはまらない(-2) → 反対タイプへ絶対値を加点
      const oppositeType = OPPOSITE_MAP[question.target];
      scores[oppositeType] += Math.abs(answerValue);
    }
  });

  // 4つの軸を判定し、4文字コードとバランス情報を生成
  let typeCode = "";
  const axisResults = AXES.map((axis) => {
    const leftScore = scores[axis.left.code];
    const rightScore = scores[axis.right.code];
    const total = leftScore + rightScore;

    // 完全同点（0点同士を含む）の場合は左側（C・S・I・L）を採用
    const winner = leftScore >= rightScore ? axis.left.code : axis.right.code;
    typeCode += winner;

    // パーセンテージ算出（合計0点の場合は 50% / 50%）
    let leftPct = 50;
    let rightPct = 50;
    if (total > 0) {
      leftPct = Math.round((leftScore / total) * 100);
      rightPct = 100 - leftPct;
    }

    return {
      title: axis.title,
      leftCode: axis.left.code,
      leftLabel: axis.left.label,
      rightCode: axis.right.code,
      rightLabel: axis.right.label,
      leftScore,
      rightScore,
      leftPct,
      rightPct,
      winner
    };
  });

  return {
    typeCode,
    scores,
    axisResults,
    profile: RESULT_TYPES[typeCode]
  };
}

/* ==========================================================================
   9. 結果画面の描画とシェアURL生成
   ========================================================================== */

/**
 * 集計結果をもとに結果画面のDOMを更新する
 */
function renderResult(evaluation) {
  const { typeCode, axisResults, profile } = evaluation;

  // タイプコード・タイプ名・全体説明
  elements.resultTypeCode.textContent = typeCode;
  elements.resultTypeName.textContent = profile.name;
  elements.resultDescription.textContent = profile.description;

  // 4軸バランスゲージを生成（アニメーションのため初期幅0%→次フレームで実数値を設定）
  elements.axesGauges.innerHTML = "";
  const gaugeBars = [];

  axisResults.forEach((axis) => {
    const isLeftDominant = axis.winner === axis.leftCode;

    const row = document.createElement("div");
    row.className = "gauge-row";

    const axisTitle = document.createElement("div");
    axisTitle.className = "gauge-axis-title";
    axisTitle.textContent = axis.title;

    const labels = document.createElement("div");
    labels.className = "gauge-labels";

    const leftSide = document.createElement("span");
    leftSide.className = `gauge-side${isLeftDominant ? " is-dominant-left" : ""}`;
    leftSide.innerHTML = `${axis.leftLabel} (${axis.leftCode}) <span class="gauge-pct">${axis.leftPct}%</span>`;

    const rightSide = document.createElement("span");
    rightSide.className = `gauge-side${!isLeftDominant ? " is-dominant-right" : ""}`;
    rightSide.innerHTML = `<span class="gauge-pct">${axis.rightPct}%</span> ${axis.rightLabel} (${axis.rightCode})`;

    labels.appendChild(leftSide);
    labels.appendChild(rightSide);

    const bar = document.createElement("div");
    bar.className = "gauge-bar";
    bar.setAttribute(
      "aria-label",
      `${axis.title}：${axis.leftLabel} ${axis.leftPct}%、${axis.rightLabel} ${axis.rightPct}%`
    );

    const fillLeft = document.createElement("div");
    fillLeft.className = "gauge-fill-left";
    fillLeft.style.width = "50%";

    const fillRight = document.createElement("div");
    fillRight.className = "gauge-fill-right";
    fillRight.style.width = "50%";

    bar.appendChild(fillLeft);
    bar.appendChild(fillRight);

    row.appendChild(axisTitle);
    row.appendChild(labels);
    row.appendChild(bar);
    elements.axesGauges.appendChild(row);

    gaugeBars.push({ fillLeft, fillRight, leftPct: axis.leftPct, rightPct: axis.rightPct });
  });

  // 次フレームでゲージ幅をアニメーション適用
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      gaugeBars.forEach(({ fillLeft, fillRight, leftPct, rightPct }) => {
        fillLeft.style.width = `${leftPct}%`;
        fillRight.style.width = `${rightPct}%`;
      });
    });
  });

  // 日常生活における特性・強み・弱み
  elements.dailyTrait.textContent = profile.daily.trait;
  elements.dailyStrength.textContent = profile.daily.strength;
  elements.dailyWeakness.textContent = profile.daily.weakness;

  // 長距離走における特性・強み・弱み
  elements.runningTrait.textContent = profile.running.trait;
  elements.runningStrength.textContent = profile.running.strength;
  elements.runningWeakness.textContent = profile.running.weakness;

  // 相性の良いタイプ
  elements.compatCode.textContent = profile.compatibility.code;
  elements.compatName.textContent = profile.compatibility.name;
  elements.compatReason.textContent = profile.compatibility.reason;

  // X（旧Twitter）シェアURLの生成
  const shareUrl = buildShareUrl(typeCode, profile.name);
  elements.btnShareX.href = shareUrl;
}

/**
 * X（旧Twitter）シェア用のインテントURLを生成する
 */
function buildShareUrl(typeCode, typeName) {
  const pageUrl =
    window.location.protocol === "http:" || window.location.protocol === "https:"
      ? window.location.origin + window.location.pathname
      : "https://itsuki113.github.io/runner-personality-test/";

  const text = `もし私が長距離ランナーだったら…\n【${typeCode}：${typeName}】でした！\n\n日常の22問に答えてわかる16タイプ診断\n#長距離ランナー性格診断`;

  const params = new URLSearchParams({
    text,
    url: pageUrl
  });

  return `https://twitter.com/intent/tweet?${params.toString()}`;
}

/**
 * トップ画面へリセットして戻る
 */
function resetToStart() {
  state.shuffledQuestions = [];
  state.currentIndex = 0;
  state.answers = [];
  state.isTransitioning = false;
  switchScreen("start");
}

/* ==========================================================================
   10. イベントリスナーの登録
   ========================================================================== */
function init() {
  // 診断開始ボタン
  elements.btnStart.addEventListener("click", startQuiz);

  // 5段階の選択肢ボタン
  elements.choiceButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = Number(btn.dataset.value);
      handleChoiceSelect(value);
    });
  });

  // 「1つ前の質問に戻る」ボタン
  elements.btnPrev.addEventListener("click", handlePrevQuestion);

  // 「トップへ戻る」ボタン／ヘッダーロゴ／「もう一度診断する」ボタン
  elements.btnQuit.addEventListener("click", resetToStart);
  elements.brandHomeBtn.addEventListener("click", resetToStart);
  elements.btnRetry.addEventListener("click", resetToStart);
}

// DOM読み込み完了後に初期化を実行
document.addEventListener("DOMContentLoaded", init);
