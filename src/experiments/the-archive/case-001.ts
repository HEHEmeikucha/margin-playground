export const archiveSlug = "the-archive";

export type Copy = readonly [zh: string, en: string];
export const categories = {
  time: ["时间线", "Timeline"],
  person: ["人物", "People"],
  scene: ["现场", "Scene"],
  context: ["背景", "Context"]
} satisfies Record<string, Copy>;
export const formats = {
  image: ["影像", "Image"], file: ["文件", "Document"], log: ["日志", "Log"],
  object: ["物件", "Object"], reference: ["资料", "Reference"], transcript: ["证词", "Testimony"]
} satisfies Record<string, Copy>;
export type Category = keyof typeof categories;

export const rooms = {
  archive: { name: ["档案室", "Archive room"], scene: ["展柜尚未布置，A 排货架上只剩一个浅色方印。", "The display is unfinished. A pale square interrupts the dust on shelf A."] },
  studio: { name: ["播音室", "Broadcast studio"], scene: ["红灯已经熄灭，控制台旁散着测试纸和维修记录。", "The red light is off. Test sheets and service records surround the console."] },
  corridor: { name: ["走廊", "Corridor"], scene: ["一条走廊连着档案室、修复室与侧出口。摄像头没有拍到所有角落。", "One corridor leads to the archive, restoration room and service exit. The camera has blind spots."] },
  repair: { name: ["修复室", "Restoration room"], scene: ["工作台上有磁带接头，墙边立着两扇厚重的柜门。", "Tape splices litter the bench. Two heavy cabinet doors stand against the wall."] },
  reading: { name: ["阅读室", "Reading room"], scene: ["展览校样摊在桌上。四位当事人在这里等候访谈。", "Exhibition proofs cover the table. Four people are waiting to be interviewed."] }
} satisfies Record<string, { name: Copy; scene: Copy }>;
export type Room = keyof typeof rooms;

export const people = {
  lin: { name: ["林澄", "Lin Cheng"], role: ["档案负责人", "Archive keeper"] },
  zhou: { name: ["周闻", "Zhou Wen"], role: ["音响工程师", "Audio engineer"] },
  xu: { name: ["许棠", "Xu Tang"], role: ["档案志愿者", "Archive volunteer"] },
  gu: { name: ["顾遥", "Gu Yao"], role: ["前节目主持人", "Former host"] }
} satisfies Record<string, { name: Copy; role: Copy }>;
export type Person = keyof typeof people;

export type Dossier = {
  id: string; room: Room; format: keyof typeof formats; category: Category; tags: Category[];
  title: Copy; object: Copy; source: Copy; time: string; people: Person[];
  text: Copy[]; caveat: Copy; requires?: string[]; interview?: Person; image?: string;
};

export const dossiers: Dossier[] = [
  { id: "A-001", room: "archive", format: "image", category: "time", tags: ["scene"], time: "17:20", people: ["lin"],
    object: ["盘点相机", "Inventory camera"], title: ["库存照片", "Inventory photograph"], source: ["林澄的展前盘点相机 · 底片 12", "Lin’s pre-exhibition camera · frame 12"], image: "inventory",
    text: [["底片的右下角显示 17:20。A-03 标签正上方是一只灰色带盒，脊背写着《给明天的海》、母带、WT-24。右侧的展签仍空着。", "The corner stamp reads 17:20. Above label A-03 sits a gray tape box marked The Sea for Tomorrow, master, WT-24. The exhibit label to its right is still blank."],
      ["盘点说明：展品布置前先拍照留底；盒脊编号与清单一致。", "Inventory note: photograph the shelves before setup. The spine number matches the inventory."]],
    caveat: ["能证明拍摄时的位置，不能单独证明何时离架。", "Establishes where the box was at capture, not the time it left."] },
  { id: "A-002", room: "archive", format: "file", category: "context", tags: ["time"], time: "18:15", people: ["lin"],
    object: ["登记簿", "Register"], title: ["档案登记簿", "Archive register"], source: ["档案室出纳台 · 当日页", "Archive desk · daily ledger"],
    text: [["17:08 展签稿入库；17:23 口述史复制件出库，签字齐全。WT-24 的出库栏、目的地栏和签名栏均空白。", "17:08 exhibit-label drafts checked in. 17:23 oral-history copies checked out and signed. The checkout, destination and signature fields for WT-24 are blank."],
      ["林澄 18:15 加注：先核实临时移位，不以空白栏目认定失窃。", "Lin, 18:15: confirm temporary moves before treating a blank line as a theft."]],
    caveat: ["只覆盖正式移出手续。", "Covers formal checkouts only."] },
  { id: "A-003", room: "archive", format: "file", category: "scene", tags: ["context"], time: "18:18", people: ["lin"],
    object: ["A-03 货架", "Shelf A-03"], title: ["货架检查报告", "Shelf inspection report"], source: ["闭馆值班清点夹", "Closing duty clipboard"],
    text: [["A-03 木架和玻璃柜无撬动、裂纹或碰撞痕迹。架板留有带盒方印；录音带盒相邻两件物品仍可对上盘点照片。", "No pry marks, cracks or impact damage on A-03 or its glass enclosure. A box-shaped mark remains; the flanking objects match the inventory photograph."],
      ["门能正常锁合，未见破坏。管理员记载：有持证进入者，无需破门。", "The door locks normally. The keeper notes that cardholders could enter without forcing it."]],
    caveat: ["排除明显破坏，不等于排除未登记的移动。", "Rules out obvious damage, not an undocumented move."] },
  { id: "B-001", room: "studio", format: "file", category: "time", tags: ["context"], time: "17:35", people: ["zhou"],
    object: ["控制台排班夹", "Console schedule"], title: ["设备测试计划", "Equipment test plan"], source: ["播音室控制台 · 测试单 4", "Broadcast console · test sheet 4"],
    text: [["17:35 由周闻启动备用供电柜带载测试。监测点布在相邻档案室一侧共用墙上；读数超过维护限值时，立即停测并记录。", "Zhou starts a loaded test of the backup supply at 17:35. The monitoring point sits on the shared archive wall; stop and log any reading beyond the service limit."],
      ["17:35 栏有实测勾记。复核顺序：监测纸带 → 维修工作台 → 柜体日志。本计划未授权移动展品。", "The 17:35 box is ticked. Check the sensor roll, the repair bench and then the cabinet register. The plan grants no permission to move exhibits."]],
    caveat: ["计划和启动勾记不能代替异常读数。", "A schedule and start tick do not establish an abnormal reading."] },
  { id: "B-002", room: "studio", format: "log", category: "time", tags: ["context"], time: "17:46", people: ["zhou"], requires: ["B-001"],
    object: ["监测仪纸带", "Sensor printout"], title: ["磁场异常记录", "Magnetic anomaly log"], source: ["共用墙磁场监测仪 · 自动打印", "Shared-wall monitor · automatic printout"],
    text: [["17:35 基线稳定。17:46 共用墙测点越过预警线，报警解除前出现多次波动。17:47 供电柜停测。", "17:35 baseline stable. At 17:46 the shared-wall sensor crosses its warning line with several fluctuations before the alarm clears. Supply testing stops at 17:47."],
      ["17:49 人工确认：是否复测待查。纸带只记录测点，不包含物品位置。", "17:49 acknowledgment: any retest is pending. The roll logs the sensor only, not the whereabouts of objects."]],
    caveat: ["不能证明录音已受损，也不能单独确定搬运时刻。", "Does not establish tape damage or the time of a move."] },
  { id: "B-003", room: "studio", format: "reference", category: "context", tags: ["scene"], time: "17:48", people: ["zhou"], requires: ["B-002"],
    object: ["维修参考夹", "Service reference folder"], title: ["设备维护便签", "Service note"], source: ["维护手册页边 · 现场处置批注", "Service manual margin · incident annotation"],
    text: [["仪表报警后先停测。相邻墙边如有老式磁带，待复测前把原件放进有屏蔽的保管柜；不要在警报未排查前继续回放。", "After an alert, stop the test. Put any older tape next to the wall in shielded storage pending a retest; do not play it before the alert is investigated."],
      ["归档规定另列：紧急保全并不豁免登记，移位后应补填去向和经手人。", "Filing rule: emergency preservation does not waive logging. Enter destination and handler afterward."]],
    caveat: ["是处置建议，不是已经执行的凭证。", "Advice, not a record that anyone followed it."] },
  { id: "C-001", room: "corridor", format: "image", category: "scene", tags: ["time", "person"], time: "17:58", people: ["xu"], image: "corridor",
    object: ["监控终端", "CCTV terminal"], title: ["走廊监控截图", "Corridor camera still"], source: ["二楼监控 C2 · 静帧", "Second-floor camera C2 · still frame"],
    text: [["17:58 画面中，一辆带浅色把手的资料推车从档案室方向经过摄像头，驶向修复室所在的尽头。推车上层盖了防尘布。", "At 17:58 a cart with a pale handle passes from the archive end toward the restoration room. A dust sheet covers its top shelf."],
      ["镜头右侧没有侧门出入口；脸部落在取景框以上。图像不能确认推车人身份或车上物品。", "The service exit is off frame and the person’s face is cropped. The image cannot identify the handler or cargo."]],
    caveat: ["方向可辨，人和物需用其他来源核对。", "Direction is visible; the handler and cargo need corroboration."] },
  { id: "C-002", room: "corridor", format: "log", category: "person", tags: ["time"], time: "17:52", people: ["zhou"],
    object: ["门禁读卡器", "Card reader"], title: ["门禁记录", "Door access log"], source: ["档案室外侧读卡器 · 匿名号已由值班员核对", "Archive outer reader · badge mapped by duty staff"],
    text: [["17:52 门 A / 工号 ZW / 通行许可。工号名册：ZW，周闻，设备维护权限。无出门打卡要求。", "17:52 Door A / badge ZW / access granted. Badge register: ZW, Zhou Wen, service access. Exit does not require a swipe."],
      ["17:50–18:09 无其他入门刷卡。访客不能独立通行。", "No other entry swipes from 17:50 through 18:09. Visitors cannot enter independently."]],
    caveat: ["提供机会与时间，不证明他搬了什么。", "Establishes timing and opportunity, not what was handled."] },
  { id: "C-003", room: "corridor", format: "log", category: "scene", tags: ["time"], time: "18:20", people: [],
    object: ["侧门值班桌", "Service exit desk"], title: ["楼层出入记录", "Floor exit log"], source: ["侧出口值班登记", "Service exit watch ledger"],
    text: [["17:30–18:20 未记录推车或大型物品离开。18:06 一名布展人员空手离开，经值班员目视确认。", "No cart or large object is logged leaving from 17:30 to 18:20. At 18:06, the attendant observed one installer leaving empty-handed."],
      ["登记仅覆盖侧出口值班视野，不包含内部房间间的往返，也不能排除小物件。", "Coverage is limited to the staffed exit, not room-to-room movements or small items."]],
    caveat: ["没有记录并不等于不可能带离。", "An absence from the log does not rule out removal."] },
  { id: "D-001", room: "repair", format: "log", category: "time", tags: ["scene"], time: "18:03", people: ["zhou"], requires: ["B-001"],
    object: ["柜门日志终端", "Cabinet terminal"], title: ["柜体访问记录", "Cabinet access log"], source: ["修复室柜门传感器 · 审计输出", "Restoration cabinet sensor · audit output"],
    text: [["18:03，柜 B-02 开门；维护钥匙 ZW 签出中。18:04，柜门重新闭合。B-01 当晚未开启。", "18:03: B-02 opens; service key ZW is checked out. 18:04: door shuts. B-01 stays shut that evening."],
      ["柜体说明：B-02 为屏蔽保管柜。传感器只记录门状态，不记录内部物品。", "Cabinet note: B-02 is shielded storage. The sensor logs the door, not its contents."]],
    caveat: ["曾开柜不等于录音带已入柜。", "An opening alone does not prove that the tape went inside."] },
  { id: "D-002", room: "repair", format: "object", category: "context", tags: ["scene", "person"], time: "18:05", people: ["zhou"], requires: ["D-001"],
    object: ["工作台夹板", "Bench clipboard"], title: ["临时转移便签", "Temporary transfer slip"], source: ["修复室工作台 · 维修夹板背面", "Restoration bench · back of the service clipboard"],
    text: [["WT-24 / A-03 → B-02 / 暂存，复测后还原。带盒未开。经手：ZW。18:05。", "WT-24 / A-03 → B-02 / hold pending retest. Box unopened. Handler: ZW. 18:05."],
      ["纸条下方有一格「登记簿已更新」，未勾选。它与值班台的正式表格不是同一份。", "The box for ‘register updated’ is unticked. This is not the formal sheet at the duty desk."]],
    caveat: ["记录转移意图与经手人，最终位置仍须核验。", "Names the move and handler; the final location still needs verification."] },
  { id: "D-003", room: "repair", format: "log", category: "scene", tags: ["time", "context"], time: "18:35", people: ["lin"], requires: ["D-001", "D-002"],
    object: ["密封柜核验夹", "Sealed cabinet verification"], title: ["屏蔽柜保存记录", "Shielded storage record"], source: ["B-02 受控核验单 · 林澄复签", "B-02 controlled verification · countersigned by Lin"],
    text: [["18:35 核验：B-02 第二层，灰色录音带盒 WT-24，脊背《给明天的海》。封条未破，不做播放测试。", "18:35 verification: B-02, second shelf. Gray tape box WT-24, spine The Sea for Tomorrow. Seal intact; no playback test performed."],
      ["处理：留在 B-02 等待复测。纪念展先展出转录件，经授权再安排原声。", "Disposition: leave in B-02 pending the retest. The exhibit will use a transcript until playback is authorized."]],
    caveat: ["证明核验时位置；未检视磁带本身的播放状态。", "Establishes the verified location, not the tape’s playability."] },
  { id: "E-001", room: "reading", format: "transcript", category: "person", tags: ["scene"], time: "18:25", people: ["xu"], interview: "xu",
    object: ["许棠的访谈页", "Xu’s interview sheet"], title: ["许棠访谈", "Interview: Xu Tang"], source: ["阅读室 · 访谈记录", "Reading room · interview transcript"],
    text: [["许棠：我在走廊等展签，一辆浅把手推车经过，往修复室方向走。大概六点不到；我只看见车背。", "Xu: I was waiting for labels in the corridor when a pale-handled cart went toward restoration. Just before six, I think. I saw it from behind."],
      ["调查员：看到车上是什么吗？许棠：盖了布，不敢说是带盒。展签搬运用的是蓝手推车。", "Investigator: Could you see the cargo? Xu: It was covered. I can’t say it was a tape box. The label cart has a blue handle."]],
    caveat: ["方向是目击信息，时刻为估计。", "The direction is eyewitness testimony; the time is approximate."] },
  { id: "E-002", room: "reading", format: "transcript", category: "person", tags: ["time"], time: "18:22", people: ["lin"], interview: "lin",
    object: ["林澄的访谈页", "Lin’s interview sheet"], title: ["林澄访谈", "Interview: Lin Cheng"], source: ["阅读室 · 访谈记录", "Reading room · interview transcript"],
    text: [["林澄：18:10 我回档案室取母带，A-03 空了。我对过工作钟，又去看登记簿，没找到正式移出条目。", "Lin: At 18:10 I returned to collect the master. A-03 was empty. I checked the duty clock and found no formal checkout in the register."],
      ["调查员：所以有人偷了它？林澄：我能确认架上没有，但还不敢说是谁、为什么。", "Investigator: So it was stolen? Lin: I can confirm the shelf was empty. I can’t say who did it or why."]],
    caveat: ["确认发现缺失的时间，不是离架时间。", "Dates the discovery of the absence, not the move."] },
  { id: "E-003", room: "reading", format: "transcript", category: "person", tags: ["context"], time: "18:28", people: ["zhou"], interview: "zhou",
    object: ["周闻的访谈页", "Zhou’s interview sheet"], title: ["周闻访谈", "Interview: Zhou Wen"], source: ["阅读室 · 首轮访谈记录", "Reading room · first interview"],
    text: [["周闻：供电柜报警，我一直在处理设备。我没移动档案，没有签正式出库单。", "Zhou: The supply cabinet alarmed. I was dealing with equipment. I didn’t move any archive material. I signed no formal checkout."],
      ["调查员：你进过档案室吗？周闻：记不清了。那时手上几件事挤在一起。", "Investigator: Did you enter the archive? Zhou: I don’t remember. Several things were happening at once."]],
    caveat: ["未签出库单和没有移动是两个不同的陈述。", "Not signing a checkout and not moving the object are different claims."] },
  { id: "E-004", room: "reading", format: "transcript", category: "person", tags: ["context"], time: "18:31", people: ["gu"], interview: "gu",
    object: ["顾遥的访谈页", "Gu’s interview sheet"], title: ["顾遥访谈", "Interview: Gu Yao"], source: ["阅读室 · 访谈记录", "Reading room · interview transcript"],
    text: [["顾遥：我确实不希望直接播出母带。节目里有留给家人的话，不是每个人都同意在展厅重播。", "Gu: I did object to playing the master in public. Some messages were for families; not everyone agreed to replay them in an exhibition."],
      ["顾遥：我在阅读室改授权说明，可以先用转录片段。那只带盒我今天没碰。", "Gu: I was editing the permissions note in the reading room. A transcript excerpt could come first. I haven’t touched the box today."]],
    caveat: ["有反对公开播放的理由，不等于有行动证据。", "An objection to playback is not evidence of a move."] },
];

export type Question = {
  id: string; prompt: Copy; answer: Copy; requires?: string[]; exhibit?: string;
  alternate?: Copy; reveals?: string;
};
export const interviews: Record<Person, Question[]> = {
  lin: [
    { id: "lin-intro", prompt: ["你负责什么？", "What are you responsible for?"], answer: ["我管理母带，也负责闭馆展。我们想让曾经的声音再被听一次。", "I keep the masters and run the closing exhibition. We wanted to hear those voices once more."] },
    { id: "lin-day", prompt: ["你什么时候发现空位？", "When did you find the empty shelf?"], answer: ["18:10。我先记下时间，没有马上报窃。", "At 18:10. I noted the time rather than reporting a theft."], reveals: "E-002" },
    { id: "lin-rule", prompt: ["临时移位要登记吗？", "Must emergency moves be logged?"], answer: ["紧急处置后也要补填经手人和去向。", "Even in an emergency, enter the handler and destination afterward."], requires: ["A-002"] },
    { id: "lin-show", prompt: ["出示正式登记簿", "Present the formal register"], answer: ["要判断是不是正式移出，得看到当日登记页。", "I’d need to see the daily ledger to call it a formal checkout."], exhibit: "A-002", alternate: ["这三格都空着。它说明没人完成手续，不代表没人动过。", "All three fields are empty. Nobody completed the paperwork; the tape could still have been moved."] }
  ],
  zhou: [
    { id: "zhou-intro", prompt: ["你负责哪项测试？", "Which test were you running?"], answer: ["备用供电柜，17:35 开始。没有让节目母带上机。", "The backup supply, starting at 17:35. We didn’t put the program master on a deck."] },
    { id: "zhou-day", prompt: ["你当天移动过档案吗？", "Did you move any archive material that day?"], answer: ["我在处理报警，没有移动档案，也没签出库单。", "I was dealing with the alert. I didn’t move archive material or sign a checkout."], reveals: "E-003" },
    { id: "zhou-door", prompt: ["17:52 为什么刷门禁？", "Why did you swipe in at 17:52?"], answer: ["我进门看共用墙。那里的架子离异常测点最近。", "I went to check the shared wall. That shelf is closest to the sensor."], requires: ["C-002"] },
    { id: "zhou-show", prompt: ["出示临时转移便签", "Present the transfer slip"], answer: ["我说的是没办出库；有别的记录吗？", "I meant that I didn’t check it out. Is there another record?"], exhibit: "D-002", alternate: ["ZW 是我。停测以后我怕还会复测，先把带盒推进 B-02。我写了临时便签，却忘了把消息送回登记台。", "ZW is me. I expected a retest, so I took the box to B-02. I wrote a slip and forgot to pass the information back to the register."] }
  ],
  xu: [
    { id: "xu-intro", prompt: ["你在帮忙做什么？", "What were you helping with?"], answer: ["校展签、搬空展架。母带不归我经手。", "Proofing labels and moving empty display racks. The master wasn’t my responsibility."] },
    { id: "xu-day", prompt: ["你在走廊看到了什么？", "What did you see in the corridor?"], answer: ["快六点时一辆盖布的推车往修复室走，我没看清人。", "Just before six, a covered cart headed to restoration. I didn’t see who pushed it."], reveals: "E-001" },
    { id: "xu-route", prompt: ["推车会经过侧出口吗？", "Would the cart pass the exit?"], answer: ["修复室在尽头，侧出口要从中段拐弯，不是同一个方向。", "Restoration is at the far end. The exit turns off halfway down; it isn’t the same direction."], requires: ["C-003"] },
    { id: "xu-show", prompt: ["出示走廊截图", "Present the corridor still"], answer: ["只凭我记得的时间，不能说是同一辆车。", "My estimate alone can’t establish it was the same cart."], exhibit: "C-001", alternate: ["浅色把手和防尘布对得上。我看到的正是这个方向，不过画面也没有脸。", "The pale handle and dust sheet match. That’s the direction I saw, but there’s still no face in the frame."] }
  ],
  gu: [
    { id: "gu-intro", prompt: ["这盘带子为什么重要？", "Why does the tape matter?"], answer: ["那是最后一次向听众征集留言。有人说，等这座城市变了，就回来听。", "It was our last call for listener messages. Someone said they’d come back to listen when the city changed."] },
    { id: "gu-day", prompt: ["当天你在哪里？", "Where were you that day?"], answer: ["我在阅读室改授权说明。我反对直接播放，但没有碰过母带。", "I edited the permissions note in the reading room. I opposed playing the master, but never touched it."], reveals: "E-004" },
    { id: "gu-copy", prompt: ["展览有不播放母带的办法吗？", "Could the exhibition go ahead without playback?"], answer: ["有，可以用授权过的转录片段。不用把母带带走来阻止播放。", "Yes: cleared transcript excerpts. There is no need to take the tape away to stop playback."], requires: ["A-001"] },
    { id: "gu-show", prompt: ["出示设备维护便签", "Present the service note"], answer: ["我提的是授权问题，不懂机器怎么保养。", "My concern is permission, not equipment maintenance."], exhibit: "B-003", alternate: ["这说的是保护介质，和我不想公开原声是两件事。展览用转录是我们早就有的备选。", "That concerns preserving the medium, not my objection to public playback. A transcript was already our fallback."] }
  ]
};

export const relationTypes = {
  time: ["时间上有关", "Timing"], support: ["支持同一事件", "Corroboration"],
  confirm: ["证实某人的说法", "Confirms testimony"], contradict: ["与说法矛盾", "Contradicts testimony"],
  place: ["指向地点", "Location"], motive: ["揭示动机", "Motive"]
} satisfies Record<string, Copy>;
export type RelationType = keyof typeof relationTypes;
type Relation = { a: string; b: string; type: RelationType; explanation: Copy };

export const keyRelations: Relation[] = [
  { a: "A-001", b: "B-002", type: "time", explanation: ["17:20 的照片先于 17:46 的警报。这两个时点给出了调查顺序，但不能单独锁定离架时刻。", "The 17:20 photo predates the 17:46 alert. This orders the known events but does not itself date the move."] },
  { a: "C-002", b: "C-001", type: "support", explanation: ["周闻有 17:52 入室的机会；17:58 的推车驶向修复室。截图不能独自确认推车人。", "Zhou had access at 17:52; the cart headed toward restoration at 17:58. The still alone cannot identify the handler."] },
  { a: "B-003", b: "D-002", type: "motive", explanation: ["维护便签建议屏蔽保管，转移便签记录了等复测的临时移位，两者相符。", "The service note recommends shielding; the slip records a temporary move pending a retest."] },
  { a: "D-002", b: "D-003", type: "place", explanation: ["移位便签写明 B-02，核验单在同一柜中确认了 WT-24。", "The transfer slip names B-02; verification found WT-24 in that cabinet."] }
];
export const bonusRelation: Relation = { a: "E-003", b: "D-002", type: "contradict",
  explanation: ["周闻的首轮说法与签名便签矛盾：没办正式出库，并不等于没搬动。", "The signed slip contradicts Zhou’s initial claim. No formal checkout does not mean no move."] };
export const caseFile = {
  id: "AR-001", number: "001", title: ["最后一卷录音带", "The Last Recording"] as Copy,
  venue: ["白塔广播站", "White Tower Radio"] as Copy,
  teaser: ["有些故事，藏在记录的缝隙里。", "Some stories are hidden between the records."] as Copy,
  duration: "20–30 MIN",
  startingRoom: "archive" as Room,
  interviewRoom: "reading" as Room,
  cover: { image: "reel", figure: "WT–24 / FIG. 01" },
  background: [
    ["白塔广播站即将关闭。纪念展览原定展示《给明天的海》唯一一卷母带，保存了二十多年。里面有人给离开这座城的家人留言，也有人说，要把自己的声音留给明天。", "White Tower Radio is about to close. Its farewell exhibition was to display the only master of The Sea for Tomorrow, kept for over twenty years. Its voices left messages for family who moved away, or simply for tomorrow."],
    ["展览开放前一晚，母带从档案室 A-03 消失。没有明显破坏，也没有正式的档案移出记录。你的任务是查清谁移动了它、它在哪里，以及为什么。", "On the eve of the exhibition, the master vanished from shelf A-03. There is no sign of forced entry and no formal checkout. Find out who moved it, where it is and why."]
  ] satisfies Copy[],
  core: ["A-001", "B-002", "C-002", "D-002", "D-003"],
  truth: { suspect: "zhou", location: "cabinet", motive: "protect" },
  proof: {
    suspect: { refs: ["C-002", "D-002"], text: ["门禁给出了机会，而签名便签把移动记录与周闻联系起来。", "The access log establishes opportunity; the signed slip links the move to Zhou."] },
    location: { refs: ["D-002", "D-003"], text: ["移位便签和独立核验单指向同一个柜子及同一编号。", "The transfer slip and independent verification agree on the cabinet and the tape number."] },
    motive: { refs: ["B-003", "D-002"], text: ["维护建议与「等复测」的便签相符；对公开播放有顾虑并不是搬运证据。", "The preservation advice matches the hold pending retest; objections to public playback are not evidence of a move."] }
  } satisfies Record<string, { refs: string[]; text: Copy }>,
  hints: [
    { records: ["A-001"], text: ["先查档案室的盘点相机，确定最后一次正面记录。", "Start with the inventory camera in the archive to find the last positive sighting."] },
    { records: ["B-003"], text: ["比对播音室测试计划、监测纸带和维护建议。", "Compare the test schedule, sensor printout and service advice in the studio."] },
    { records: ["C-002", "C-001"], text: ["走廊既有门禁时间，也有一段只能辨认方向的画面。", "The corridor has both access times and a still that only establishes a direction."] },
    { records: ["D-003"], text: ["沿维修流程核对柜门日志、工作台夹板和保存核验单。", "Follow the repair paperwork from the cabinet log to the bench clipboard and verification sheet."] },
    { exhibitQuestion: "zhou-show", text: ["访谈中的声明不等于记录。试着向经手人出示一份带签名的档案。", "A statement is not a record. Try presenting a signed record to its handler."] }
  ] satisfies { records?: string[]; exhibitQuestion?: string; text: Copy }[],
  closingHint: ["在证据板分别对照时序、机会与路线、动机和最终位置。任一单独文件都未必能回答三问。", "Compare timing, opportunity and route, motive, and final location on the board. One document may not answer all three questions."] as Copy,
  resolution: ["周闻不是要拿走录音带。供电柜测试出现异常后，他担心再测试时损坏母带，把 WT-24 从 A-03 移到 B-02 屏蔽柜。他写了修复室便签，却没补正式登记。林澄看到的是一处空位和一张没被更新的登记页。", "Zhou wasn’t trying to take the tape. After the test alarm, he feared a retest could damage the master and moved WT-24 from A-03 to shielded cabinet B-02. He left a bench slip but never updated the official register. Lin found an empty shelf and an unchanged ledger."] as Copy,
  epilogue: ["第二天，展柜里放的是经授权的转录稿。母带留在柜里；不是所有被保存的声音，都得用同一种方式让人听见。", "The next day the display held a cleared transcript. The master stayed in the cabinet. Not every voice we preserve needs to be heard in the same way."] as Copy,
  timeline: [
    { time: "17:20", text: ["拍下仍在 A-03 的带盒。", "The box is photographed on A-03."], refs: ["A-001"] },
    { time: "17:35", text: ["备用供电柜测试开始。", "Backup supply testing starts."], refs: ["B-001"] },
    { time: "17:46", text: ["测点报警，随即停测并记录保全建议。", "The monitor alarms; the test is halted and preservation advice is logged."], refs: ["B-002", "B-003"] },
    { time: "17:52", text: ["周闻刷卡进入档案室。", "Zhou swipes into the archive."], refs: ["C-002"] },
    { time: "17:58", text: ["推车驶向修复室。", "The cart heads toward restoration."], refs: ["C-001", "E-001"] },
    { time: "18:03–18:05", text: ["周闻开 B-02 暂存母带，写便签但未正式归档。", "Zhou opens B-02, stores the master and leaves a slip without filing the move."], refs: ["D-001", "D-002", "A-002"] },
    { time: "18:10", text: ["林澄发现架位是空的。", "Lin discovers the empty shelf."], refs: ["E-002"] },
    { time: "18:35", text: ["核验单确认 WT-24 留在 B-02。", "Verification confirms WT-24 remains in B-02."], refs: ["D-003"] }
  ] satisfies { time: string; text: Copy; refs: string[] }[]
};

export const answerOptions = {
  suspect: { lin: people.lin.name, zhou: people.zhou.name, xu: people.xu.name, gu: people.gu.name, unknown: ["尚不能确定", "Undetermined"] },
  location: { archive: ["档案室 A-03", "Archive shelf A-03"], studio: ["播音室设备区", "Broadcast equipment area"],
    cabinet: ["修复室 B-02 屏蔽柜", "Shielded cabinet B-02"], outside: ["已带离广播站", "Outside the station"], unknown: ["尚不能确定", "Undetermined"] },
  motive: { protect: ["避免测试磁场损坏母带", "Protect the master from the test field"], steal: ["私自占有", "Take it for personal possession"],
    silence: ["阻止展览播放", "Prevent public playback"], mistake: ["误作他物搬走", "Move it by mistake"], unknown: ["尚不能确定", "Undetermined"] }
} satisfies Record<string, Record<string, Copy>>;
