# repr.mjs 表示表段：矩阵 + 差分实证 + 收口结果
指派 muse DM 46239，催报 DM 46351。基线 main d81b9c01，分支
task-repr-matrix。差分语料 50 探针（模板生成 gen_probes.py/
gen_probes2.py，golden 全 Node --experimental-strip-types 真值，
禁手写）：before 7 OK / 13 SILENT / 2 TRAP / 28 REJECT；
after 16 OK / 5 SILENT / 2 TRAP / 27 REJECT（after1+after2 子集
复跑合并口径，见 RESULT）。JEV 两轮一致：table_driven 1.0/1.0、
scalar second_sentinel 0.83/0.85、date register_only 0.50/0.56
（jev/jev_repr_request.json + answer1/2）。

## 1. 表示表（收口后）
| 槽 | 宽度 | absent(undefined) | null | present |
|---|---|---|---|---|
| num/enum | 8B f64 | 静默 NaN payload1 | 静默 NaN payload2（新） | 无 |
| bool | 8B i64 | -1 | -2（新） | 无 |
| str | 8B ptr | 0 哨兵 | 1 哨兵（新，同 ptr） | 无 |
| ptr arr/obj/cls/fn/dict/set/tup/sym | 8B ptr | 0 哨兵 | 1 哨兵 | 无 |
| date | 8B f64 ms | epoch 0（登记，JEV register_only） | epoch 0（登记） | 无 |
| opt(inner) | 16B [payload,present] | present=0 | present=2 | present i64 @+8 tristate 1/0/2 |
| any | 8B ptr→[tag,payload] | tag4 box；reg0 旧哨兵 | tag3 box | tag @+0 i64 |
| union | 8B ptr→[tag,payload] | 无 absent 成员时载荷哨兵 under 成员 tag（登记）；any 进 union 无 any 成员 ■REJECT | 同左 | 成员 tag @+0 |
机读表 tssla/repr.mjs（REPR/isAbsent/materializeAbsent/slotClass）；
translate.mjs 消费者改走 absentCond/absentSentinel 收口：
undefSentinel/nullSentinel/isUndefCond/isNullishVal/strictEq/
truthy/toStr/printValue/typeofValue/boxAny/??/?.（含 x?.method()
标识符接收者）/coerce 三处生产点。

## 2. 槽 × 消费者矩阵（差分实证后）
消费者：print/toStr/严格等/等null/typeof/truthy/??/?. /as/coerce/存储/
spread/instanceof。●已实现有测试 ○已实现无测试 ■明确REJECT □未知。
| 槽＼消费者 | print | toStr | 严格等 | 等null | typeof | truthy | ?? | ?. | as | coerce | 存储 | spread | instanceof |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| num/enum | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ■ | △TRAP |
| bool | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ■ | △TRAP |
| str | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ■ | △TRAP |
| ptr | ■ | ■ | ● | ● | ● | ● | ● | ● | ○ | ● | ● | ■ | ■ |
| date | ○登记 | ■ | ○登记 | ○登记 | ○登记 | ○登记 | ○登记 | ○登记 | ○TRAP | ○登记 | ○TRAP | □ | □ |
| opt | ● | ● | ● | ● | ● | ● | ● | ■ | ● | ● | ● | ■ | ■ |
| any | ● | ● | ■ | ● | ● | ● | ● | ■ | ● | ● | ● | ■ | ■ |
| union | ○ | ○ | ○ | ○ | ○ | ○ | ■ | ■ | ● | ● | ● | ■ | ■ |
Kit 抽核降级（群 46495，/media/vdb/kit/repr-check/RESULT.md）：
基线 d81b9c01 上 num/bool/str × 严格等/等null/typeof/print 的
null 路径实测 SILENT（null 身份丢失：num→0.0、bool→0、str→'null'），
原矩阵 ● 为乐观标记，已按实测降级记录；本段第二哨兵 fix 后
core 探针 OK，● 为 fix 后状态。str-?. 基线 SILENT、fix 后 OK。
any 严格等 ○ 改 ■（UNSUPPORTED_ANY_ESCAPE，未实现）。
标量 instanceof ■ 改 △TRAP：翻译器放行生成坏 SA（inttoptr
double），非设计 REJECT，codegen 缺陷已立项（Kit 下一段 minim）。
union spread 实测 ■、union instanceof ■（rhs 非声明类探针，
lhs 槽未测）；any-as ●（§3 旧 ○ 为笔误，已改）。
注：spread/instanceof 经 as any 探针为 any 策略 ■；native 形状
ptr/str spread ■SPREAD_TYPE、instanceof Array ■INSTANCEOF、
opt ?. ■METHOD_OF、union ??（any 进 union）■ANY_ESCAPE——均为
响亮拒绝，非静默。ptr as-any 打印 [object Object] vs Node [1,2]
为 inspect 格式残留（SILENT 登记，非表示问题）。

## 3. 残余登记（本段不修）
I1：date 全行 epoch0 不可分（JEV register_only；store/as-any
TRAP 响亮）；union 无 absent 成员载荷哨兵；x?.method() 非标识符
接收者未守卫。I2：eq/instanceof identity（instanceof 现 ■，
identity 语义未实现）；spread ■。I3：any 二元/严格等 ■ 策略边界。
另：ptr print inspect 格式；bool/str/num null 独立编码已落地，
旧登记（bool null 不可分、str null 字面量不可分）注销。

## 4. 工具
land.sh 一条命令（oracle id 检查→nameset→gate0→oracle 对比→
RESULT 渲染→分支提交推送，只推分支不落 main）；
check-oracle-ids.py：remed-full.list 169 行 167 唯一 id，
重复 m_ds/m_kruskal（同 id 共享 result 路径，compare 按 id）。
证据 tssla/tests/repr-matrix/（探针+golden+矩阵+JEV）。
