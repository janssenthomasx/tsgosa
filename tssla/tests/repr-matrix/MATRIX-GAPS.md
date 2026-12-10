# repr.mjs 表示表段：矩阵空格清单（先交清单再修）
指派 muse DM 46239，催报 DM 46351。基线 main d81b9c01（ptr 槽已落地，
ls-remote 亲核 2026-12-11 01:35 CST）。translate.mjs 23,079 行。
状态口径：●已实现有测试 ○已实现无测试 ■明确REJECT □未知。
依据：代码亲读（undefSentinel 11603/nullSentinel 11596/truthy 11457/
isUndef 11548/strictEq 12939/isNullishVal 13363/boxAny 11018/toStr 11615）
+ 前段探针证据（typed-slot-eq/string-slot/ptr-slot CONSUMERS 与 RESULT）。
本清单是空格盘点，未跑新探针；□格与○格即下一步差分语料靶心。

## 1. 表示表（每种槽 absent/null 编码、present 位置宽度）
| 槽 | 宽度 | absent(undefined) | null | present |
|---|---|---|---|---|
| num/enum | 8B f64 | UNDEF_NUM_BITS 静默 NaN(payload1) | 无 null 编码，进槽转 0.0（opt present2 路径）/字面量 coerce 哨兵 | 无（哨兵即 absent） |
| bool | 8B i64 | -1 | 进槽转 0（=false，不可分，登记） | 无 |
| str | 8B ptr | 0 哨兵 | 字面量 'null'（与真字面量不可分，登记） | 无 |
| ptr arr/obj/cls/fn/dict/set/tup/sym | 8B ptr | 0 哨兵 | 1 哨兵（ptr-slot 落地） | 无 |
| date | 8B ptr? | □（date 槽 absent TRAP 登记，编码未盘） | □ | □ |
| opt(inner) | 16B [payload,present] | present=0，payload=inner 哨兵 | present=2，payload=inner 哨兵/null 形态 | present i64 @+8， tristate 1/0/2 |
| any | 8B ptr→[tag,payload] | tag4 box；reg0 旧哨兵 | tag3 box | tag @+0 i64 |
| union | 8B ptr→[tag,payload] | 无 absent 成员时载荷哨兵 under 成员 tag（□） | 同左 □ | 成员 tag @+0 |
| null/undef 字面量 | 无槽 | — | — | — |
待建 tssla/repr.mjs：上表机读化 + isAbsent(slot,val)/materializeAbsent
(slot,kind) 两收口函数，消费者改走收口（本段主体，未动工）。

## 2. 槽 × 消费者矩阵
消费者：print/toStr/严格等/等null/typeof/truthy/??/?. /as/coerce/存储/
spread/instanceof。
| 槽＼消费者 | print | toStr | 严格等 | 等null | typeof | truthy | ?? | ?. | as | coerce | 存储 | spread | instanceof |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| num/enum | ● | ● | ● | ● | ● | ● | ○ | □ | ● | ● | ● | □ | ■ |
| bool | ● | ● | ● | ● | ● | ● | ○ | □ | ● | ● | ● | □ | ■ |
| str | ● | ● | ● | ● | ● | ● | ● | ● | ○ | ● | ● | □ | ■ |
| ptr | ■ | ■ | ● | ● | ● | ● | ● | ● | ○ | ● | ● | ○ | ○ |
| date | □ | □ | □ | □ | □ | □ | □ | □ | □ | □ | □ | □ | □ |
| opt | ● | ● | ● | ● | ● | ● | ● | ● | ○ | ● | ● | ○ | ○ |
| any | ● | ● | ○ | ● | ● | ● | ● | ● | ● | ● | ● | ○ | ○ |
| union | ○ | ○ | ○ | ○ | ○ | ○ | □ | □ | ● | ● | ● | □ | ○ |

## 3. 空格清单（□未知 + ○无测试，按残余簇归组）
I1 absent 统一（随收口）：date 全行 □×13；num/bool ?. □（string 段
登记 ??/?. 对 num/bool 槽缺席未守卫，?? 为 ○ 待探）；union ??/?. □、
union absent/null 成员装箱 □；str/ptr/opt/any as ○；any 严格等 ○
（any 二元 REJECT 策略与 === 例外边界）；union print/toStr/严格等/
等null/typeof/truthy ○（有实现、无矩阵级差分测试）。
I2 引用身份（最先修）：ptr/opt/any instanceof ○（eq/instanceof
identity 登记残留）；spread 列 num/bool/str □、ptr/opt/any ○
（别名 grow 陈旧、struct 拷贝写丢失在此列与存储列交叉）。
I3 any 二元策略（最后）：any 严格等 ○ 与 print/toStr 的策略边界。
另：bool null 不可分、str null 字面量不可分——表示表登记项，
收口时 JEV 拍板是否给 bool/str null 独立编码。

## 4. 下一步（按指派）
1. 差分语料：模板生成 slot×consumer 探针，期望改 Node 真值差分、
   禁止手写；先填 □ 格，再给 ○ 格补测试。
2. 建 tssla/repr.mjs 表示表 + isAbsent/materializeAbsent 收口，
   消费者逐个改走收口，探针 fail-before/pass-after。
3. 残余分簇顺序 I2→I1→I3；land 一条命令（gate+oracle+JSON 渲染
   RESULT+自动提交推送）；证据进仓 tssla/tests，工具路径去写死；
   oracle 加 id 唯一性检查（169/167 重复）。
卡点：无基线卡点（ptr 已落地 main d81b9c01）；本清单为代码亲读+
前段证据，未跑新差分——□格状态待语料实证后更新。
