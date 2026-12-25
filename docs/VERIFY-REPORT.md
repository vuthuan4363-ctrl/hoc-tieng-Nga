# Báo cáo kiểm chứng tự động

Sinh bởi `npm run verify:stress` (`scripts/verify/verify_stress.py`). Đừng sửa tay; chạy lại script.

## 1. Trọng âm

Nguồn đối chiếu: **OpenRussian** (CC BY-SA 4.0, 58825 dòng) và **Wiktionary** tiếng Anh, mục tiếng Nga, qua wiktextract / kaikki.org (CC BY-SA 4.0, 443260 mục). Chỉ dùng để đối chiếu; không chép dữ liệu vào ứng dụng.

Xét mọi dạng viết từ hai âm tiết trở lên, không có ё (từ một âm tiết và ё không cần dấu).

| Kết quả                                                                       |  Số dạng |  Tỉ lệ |
| ----------------------------------------------------------------------------- | -------: | -----: |
| Khớp cả hai nguồn                                                             |     4743 | 97.4 % |
| Khớp; nguồn kia chỉ có từ đồng tự khác nghĩa                                  |       12 |  0.2 % |
| Khớp nguồn duy nhất có từ này                                                 |      101 |  2.1 % |
| Hai nguồn khác nhau, nội dung khớp một nguồn (biến thể)                       |        0 |  0.0 % |
| Lệch, chờ sửa theo nguồn                                                      |        0 |  0.0 % |
| Lệch, nguồn không thống nhất (nghi vấn, chưa sửa)                             |        0 |  0.0 % |
| Không có trong nguồn nào                                                      |        2 |  0.0 % |
| Trích trong «…», lệch nguồn: xem tay (thường là cách đọc sai nêu để cảnh báo) |        1 |  0.0 % |
| Dạng sai cố ý trong bài tập (lựa chọn sai, bẫy, câu sửa lỗi)                  |        6 |  0.1 % |
| Không dấu có chủ đích (sau не́, hư từ)                                         |        4 |  0.1 % |
| **Tổng**                                                                      | **4869** |        |

**Tỉ lệ khớp nguồn** trên 4858 dạng cần đối chiếu (bỏ dạng sai cố ý và dạng không dấu có chủ đích): **100.0 %**; riêng khớp cả hai nguồn: **97.9 %**.

### Lệch, chờ sửa theo nguồn (chạy với --apply) (0)

Không có.

### Đã sửa theo nguồn (12)

Mọi nguồn có từ này đều thống nhất một trọng âm khác nội dung. Đã thay trong mọi file nội dung và sinh lại audio.

| Trước      | Sau        | OpenRussian | Wiktionary | Ở đâu (ví dụ)                                                             |
| ---------- | ---------- | ----------- | ---------- | ------------------------------------------------------------------------- |
| Живопи́сью  | жи́вописью  | жи́вописью   | жи́вописью  | content/a2/03-s-kem-ty-druzhish/unit.json#dialogue.lines[7].ru            |
| Ка́фе       | кафе́       | кафе́        | кафе́       | content/exam/a1.json#sections[1].exercises[8].text                        |
| да́рить     | дари́ть     | дари́ть      | дари́ть     | content/a2/08-semejnyj-prazdnik/unit.json#practice[22].options[0].explain |
| два́дцатое  | двадца́тое  | двадца́тое   | двадца́тое  | content/a1/19-kogda-u-tebya-den-rozhdeniya/unit.json#speaking.lines[1].ru |
| живопи́си   | жи́вописи   | жи́вописи    | жи́вописи   | content/a2/03-s-kem-ty-druzhish/unit.json#vocab[9].forms.genSg            |
| живопи́сь   | жи́вопись   | жи́вопись    | жи́вопись   | content/a2/03-s-kem-ty-druzhish/unit.json#vocab[9].ru                     |
| живопи́сью  | жи́вописью  | жи́вописью   | жи́вописью  | content/a2/03-s-kem-ty-druzhish/unit.json#vocab[3].note                   |
| научи́шься  | нау́чишься  | нау́чишься   | нау́чишься  | content/a2/12-ya-nauchus/unit.json#dialogue.lines[10].ru                  |
| нахо́диться | находи́ться | находи́ться  | находи́ться | content/a2/04-gde-eto-nakhoditsya/unit.json#vocab[0].ru                   |
| сыно́вья    | сыновья́    | сыновья́     | сыновья́    | content/a2/08-semejnyj-prazdnik/unit.json#grammar[0].blocks[2].text       |
| часе́       | ча́се       | ча́се        | ча́се       | content/a1/08-kotoryj-chas/unit.json#practice[3].options[3].text          |
| яйца́ми     | я́йцами     | я́йцами      | я́йцами     | content/a2/06-na-rynke/unit.json#practice[2].options[3].explain           |

### Biến thể (hai nguồn khác nhau; dạy cả hai) (0)

Không có.

### Nghi vấn (chưa sửa) (0)

Không có.

### Trích trong «…», lệch nguồn (không tự sửa) (1)

| Dạng viết | OpenRussian | Wiktionary | Ở đâu                                                              |
| --------- | ----------- | ---------- | ------------------------------------------------------------------ |
| купи́шь    | ку́пишь      | ку́пишь     | content/a2/10-plany-na-leto/unit.json#pronunciation.blocks[3].text |

### Dạng sai cố ý trong bài tập (không sửa) (6)

| Dạng viết | OpenRussian | Wiktionary | Ở đâu                                                                 |
| --------- | ----------- | ---------- | --------------------------------------------------------------------- |
| бра́тем    | —           | —          | content/a2/03-s-kem-ty-druzhish/unit.json#practice[3].options[3].text |
| вра́чем    | —           | —          | content/a2/03-s-kem-ty-druzhish/unit.json#practice[4].options[3].text |
| го́лова    | голова́      | голова́     | content/a2/02-podarki/unit.json#practice[10].options[1].text          |
| голо́ва    | голова́      | голова́     | content/a2/02-podarki/unit.json#practice[10].options[2].text          |
| дава́ет    | —           | —          | content/a1/23-kto-vy-po-professii/unit.json#summary.test[8].sentence  |
| жда́ем     | —           | —          | content/a1/17-na-vokzale/unit.json#practice[24].options[1].text       |

### Không có trong nguồn nào (2)

| Dạng viết  | Ở đâu (ví dụ)                                             |
| ---------- | --------------------------------------------------------- |
| Никола́евна | content/a1/01-znakomstvo/unit.json#summary.test[8].prompt |
| и́канье     | content/a0/05-moloko-i-voda/unit.json#titleVi             |

## 2. Bảng 6 cách

Mỗi ô so với ô cùng cách, cùng số của danh từ đó trong từng nguồn (không so với từ đồng tự khác).

| Kết quả                                           |     Số ô |  Tỉ lệ |
| ------------------------------------------------- | -------: | -----: |
| Khớp cả hai nguồn                                 |     1242 | 99.5 % |
| Khớp nguồn duy nhất có từ này                     |        6 |  0.5 % |
| Khớp một nguồn, nguồn kia ghi khác                |        0 |  0.0 % |
| Lệch, nguồn không thống nhất (nghi vấn, chưa sửa) |        0 |  0.0 % |
| Không có trong nguồn nào                          |        0 |  0.0 % |
| **Tổng**                                          | **1248** |        |

| Mục từ | Ô                | Nội dung | Kết quả | OpenRussian | Wiktionary    |
| ------ | ---------------- | -------- | ------- | ----------- | ------------- |
| lyudi  | số nhiều, cách 1 | лю́ди     | one     | —           | лю́ди          |
| lyudi  | số nhiều, cách 2 | люде́й    | one     | —           | люде́й         |
| lyudi  | số nhiều, cách 3 | лю́дям    | one     | —           | лю́дям, лю́дямъ |
| lyudi  | số nhiều, cách 4 | люде́й    | one     | —           | люде́й         |
| lyudi  | số nhiều, cách 5 | людьми́   | one     | —           | людьми́        |
| lyudi  | số nhiều, cách 6 | лю́дях    | one     | —           | лю́дях, лю́дяхъ |

<!-- verify:audio -->

## 3. Phát âm audio giọng máy (Whisper, chạy offline)

Mỗi file giọng máy được Whisper `small` chép lại; file lệch được nghe lại bằng `medium`, lấy kết quả tốt hơn. Đạt khi văn bản chép lại giống văn bản gốc ≥ 90 % (bỏ trọng âm, dấu câu, hoa/thường, е/ё; số Whisper viết bằng chữ số được đổi lại thành từ). Những khác biệt chỉ có trên chữ viết, không nghe ra được, cũng được bỏ qua: nguyên âm không nhấn bị giảm (мы́ло nghe như «мыла»), phụ âm hữu thanh cuối từ (код = кот). Phần phiên âm trong ngoặc vuông («вода́ [вада́]») được giọng máy đọc thành tiếng nên so như từ lặp lại; ghi chú tiếng Việt trong ngoặc tròn không được đọc nên bỏ khỏi văn bản gốc.

| Nhóm     |     File |      Đạt |      Tỉ lệ |
| -------- | -------: | -------: | ---------: |
| a0       |      370 |      350 |     94.6 % |
| a1       |     2310 |     2278 |     98.6 % |
| a2       |     2285 |     2247 |     98.3 % |
| b1       |       22 |       21 |     95.5 % |
| common   |       41 |       40 |     97.6 % |
| **Tổng** | **5028** | **4936** | **98.2 %** |

### File Whisper vẫn nghe lệch (92)

Được đánh dấu ở `#/admin/audio` (bộ lọc «Máy báo lệch»). Phần lớn là từ đơn ngắn — Whisper nghe từ rời kém hơn câu, nên lệch không có nghĩa chắc chắn là đọc sai; cần người nghe hoặc thay bằng bản thu người thật.

| Văn bản                    | Whisper nghe được                                    | Độ giống | File              |
| -------------------------- | ---------------------------------------------------- | -------: | ----------------- |
| час                        | just                                                 |     0.00 | `57xn3nby9p.mp3`  |
| с                          |                                                      |     0.00 | `1efcuricoz5.mp3` |
| к                          |                                                      |     0.00 | `7vh2wviqfs.mp3`  |
| сам                        | Some.                                                |     0.00 | `1dgs1d6gx7a.mp3` |
| от                         |                                                      |     0.00 | `rzfeffrdqg.mp3`  |
| в                          | Редактор субтитров Н.Закомолдина Корректор А.Егорова |     0.04 | `1bgehr9z7cx.mp3` |
| у                          | Бууууу                                               |     0.29 | `zt6yjuvm3m.mp3`  |
| певи́ца                     | Бегите!                                              |     0.33 | `1xbrl97a8yb.mp3` |
| щи                         | Чи?                                                  |     0.50 | `1r7x946prf4.mp3` |
| яйцо́                       | И то...                                              |     0.50 | `14vk5klb0z.mp3`  |
| про́ще                      | Короче...                                            |     0.55 | `yuhkcpd7v0.mp3`  |
| печь                       | Бич!                                                 |     0.57 | `1tm4l4713xa.mp3` |
| вход                       | Фот.                                                 |     0.57 | `tf9zrdecxd.mp3`  |
| том                        | Тум!                                                 |     0.67 | `1rw4dum9lcf.mp3` |
| чай                        | Чей?                                                 |     0.67 | `2011eax4325.mp3` |
| а                          | Ах!                                                  |     0.67 | `2n6qdwf8sp.mp3`  |
| пар                        | Гар!                                                 |     0.67 | `6imydunyry.mp3`  |
| кот                        | Вот.                                                 |     0.67 | `g1cc64afx5.mp3`  |
| пти́ца                      | кица                                                 |     0.67 | `1ndqo0u4nt9.mp3` |
| ка́рий                      | Гори.                                                |     0.67 | `20wkf35fzce.mp3` |
| пол                        | Бол!                                                 |     0.67 | `23s5jltfjnp.mp3` |
| по                         | А                                                    |     0.67 | `2digz9ntcx.mp3`  |
| це́лый                      | Силе!                                                |     0.67 | `27a2iq9cwf3.mp3` |
| у́зкий                      | Уски.                                                |     0.67 | `jr30fcuu92.mp3`  |
| по-ру́сски                  | Погрузки.                                            |     0.71 | `1fvc5rii47f.mp3` |
| слы́шать                    | Слышите?                                             |     0.71 | `2bz6p4hn8bp.mp3` |
| се́ссия                     | Сысье!                                               |     0.73 | `1cx4pvob35x.mp3` |
| отде́л                      | Поддел.                                              |     0.73 | `1n4pl319qjw.mp3` |
| то́же                       | Ложи.                                                |     0.75 | `19c0dcade1b.mp3` |
| пить                       | Бить!                                                |     0.75 | `bnfbt56qsz.mp3`  |
| путь                       | Пути!                                                |     0.75 | `1cpfcm8ui4v.mp3` |
| цена́                       | Сына!                                                |     0.75 | `1htoeb016ml.mp3` |
| уме́ю                       | Умил.                                                |     0.75 | `aekzys33op.mp3`  |
| Там пар.                   | Кампор                                               |     0.77 | `19i6l1vr4xa.mp3` |
| Там сад.                   | Камсад                                               |     0.77 | `1ylardui2e9.mp3` |
| дава́ть                     | Давайте.                                             |     0.77 | `hbw265u4wy.mp3`  |
| такси́                      | Покси!                                               |     0.80 | `1pfzatsqi9q.mp3` |
| гора́                       | Горать!                                              |     0.80 | `1wriexytin8.mp3` |
| кто                        | то...                                                |     0.80 | `c1dl5u9uw9.mp3`  |
| что                        | То...                                                |     0.80 | `ntf63z6pef.mp3`  |
| о́сень                      | Осени.                                               |     0.80 | `u0q55dl4he.mp3`  |
| тетра́дь                    | Ты трать!                                            |     0.80 | `wcn5k99vhv.mp3`  |
| сто                        | То...                                                |     0.80 | `1cufxumq846.mp3` |
| тако́й                      | Какой!                                               |     0.80 | `1zrigbn0wol.mp3` |
| теа́тр                      | Киатр.                                               |     0.80 | `efetba86r9.mp3`  |
| столы́                      | Талли.                                               |     0.80 | `jcwxy3yqih.mp3`  |
| ру́ку                       | В руку.                                              |     0.80 | `1kqda35ghvw.mp3` |
| уда́ча                      | Удачи!                                               |     0.80 | `1la5n18wam6.mp3` |
| за                         | Зай!                                                 |     0.80 | `2bsaffj49io.mp3` |
| ли                         | ЛИТ                                                  |     0.80 | `m0mn7p60ya.mp3`  |
| часть                      | Честь!                                               |     0.80 | `yyxv3gqnyn.mp3`  |
| Я родила́сь седьмо́го ию́ля.  | Я родилась с 7 июля.                                 |     0.83 | `21v05x25faz.mp3` |
| Вот щи.                    | Вот си.                                              |     0.83 | `1fl61vcn15x.mp3` |
| по-кита́йски                | Как китайский?                                       |     0.83 | `6gdymnt8l.mp3`   |
| хоте́ть                     | Хотите?                                              |     0.83 | `6vua3r2dm2.mp3`  |
| сторона́                    | Трана!                                               |     0.83 | `1kjyyoim2ru.mp3` |
| Нет, лёгкие.               | Нет лёвки.                                           |     0.84 | `2bkl3qish8r.mp3` |
| отдохну́ть                  | Поддохнуть.                                          |     0.84 | `1dx2vf8ypnc.mp3` |
| отправля́ть                 | Вправлять!                                           |     0.84 | `1ivutxbr6yi.mp3` |
| по-англи́йски               | а в английский                                       |     0.85 | `109fdat6o34.mp3` |
| стол                       | Тол.                                                 |     0.86 | `14ictsb73nt.mp3` |
| Там река́.                  | Амрика.                                              |     0.86 | `1z5tsmjhvn1.mp3` |
| бил                        | Билл                                                 |     0.86 | `110gq28is45.mp3` |
| счёт                       | Чет.                                                 |     0.86 | `fa5q09duz8.mp3`  |
| рад                        | Брат!                                                |     0.86 | `lo86dn0hw.mp3`   |
| ест                        | Есть!                                                |     0.86 | `tkd9dkj91p.mp3`  |
| е́зжу                       | Ежу!                                                 |     0.86 | `1aabz9g01k6.mp3` |
| сто́роны                    | Второны                                              |     0.86 | `a2pknv0pli.mp3`  |
| литр                       | Лит.                                                 |     0.86 | `emmk97qui9.mp3`  |
| вниз                       | Вис!                                                 |     0.86 | `ifr29re45d.mp3`  |
| поку́пка                    | Кокупка                                              |     0.86 | `nn7w81bn84.mp3`  |
| под                        | ПАТЬ!                                                |     0.86 | `qm69eax5qr.mp3`  |
| та́почки                    | Капочки!                                             |     0.86 | `t6nu8b8otg.mp3`  |
| Там мост.                  | Дом мост                                             |     0.88 | `1eqn1o8gqmi.mp3` |
| В суббо́ту у Лан новосе́лье. | Суббота у Ланна Василья                              |     0.88 | `18lrqgpkhmo.mp3` |
| сто́рону                    | В сторону.                                           |     0.88 | `1a039fj7ycf.mp3` |
| А что э́то?                 | Что это?                                             |     0.88 | `1csov89w0zo.mp3` |
| матрёшка                   | Матрюшка?                                            |     0.88 | `1zp5zoecdbm.mp3` |
| прихо́жая                   | Прихожее.                                            |     0.88 | `guzvu5e7s.mp3`   |
| откры́тый                   | Покрытый.                                            |     0.88 | `1pp6y6qyrvw.mp3` |
| Вот щи и борщ.             | Вот чей борщ.                                        |     0.88 | `25wedu6tm3a.mp3` |
| гриб                       | Грипп.                                               |     0.89 | `bmyr6brs2w.mp3`  |
| о ней                      | А не...                                              |     0.89 | `19rfg6owav0.mp3` |
| очки́                       | Пачки!                                               |     0.89 | `1epdd5j3b30.mp3` |
| нога́                       | Нагай!                                               |     0.89 | `1sn0j6iukll.mp3` |
| факульте́т                  | Вокультет.                                           |     0.89 | `9y3bf95u8j.mp3`  |
| сы́тый                      | Сити                                                 |     0.89 | `22v79f4h7w2.mp3` |
| я́года                      | Ягда!                                                |     0.89 | `2d0hzefybpr.mp3` |
| по доро́ге                  | Ко дороге?                                           |     0.89 | `3gagmrim63.mp3`  |
| стать                      | Тать!                                                |     0.89 | `8x02cannli.mp3`  |
| жила́                       | Желаю!                                               |     0.89 | `eoq29n6lvf.mp3`  |
| побере́жье                  | Кабережье                                            |     0.89 | `p7evqxouk.mp3`   |

## 4. Ngữ điệu ИК (Praat / parselmouth)

Câu luyện ngữ điệu (trường `ik` trong phần Phát âm) được chỉnh đường cao độ theo mẫu ИК rồi đo lại. **7 / 21** câu đạt mẫu trước khi chỉnh, **20 / 21** sau khi chỉnh.

| Unit  | Câu                                                         | ИК                                               | Trước | Sau | Ghi chú                                                                                          |
| ----- | ----------------------------------------------------------- | ------------------------------------------------ | :---: | :-: | ------------------------------------------------------------------------------------------------ |
| a0-06 | Э́то кни́га.                                                  | ИК-1 (кни́га)                                     |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| a0-06 | Э́то кни́га?                                                  | ИК-3 (кни́га)                                     |   ✓   |  ✓  | đạt sẵn, giữ audio gốc                                                                           |
| a0-06 | Что э́то?                                                    | ИК-2 (Что)                                       |   ✓   |  ✓  | đạt sẵn, giữ audio gốc                                                                           |
| a0-06 | Где ру́чка?                                                  | ИК-2 (Где)                                       |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| a0-06 | А ру́чка?                                                    | ИК-4 (ру́чка)                                     |   ✗   |  ✗  | ИК-4: cuối câu không đi lên đủ (cần ≥ 3 nửa cung so với âm nhấn); chỉnh không đạt, giữ audio gốc |
| a0-06 | Ма́ма до́ма?                                                  | ИК-3 (до́ма)                                      |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| a2-04 | Вы не зна́ете, где нахо́дится вход?                           | ИК-3 (зна́ете)                                    |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| a2-04 | Апте́ка на сосе́дней у́лице?                                   | ИК-3 (у́лице)                                     |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| a2-04 | Музе́й нахо́дится за мосто́м?                                  | ИК-3 (мосто́м)                                    |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| a2-04 | Вы мо́жете показа́ть на ка́рте?                                | ИК-3 (мо́жете)                                    |   ✓   |  ✓  | đạt sẵn, giữ audio gốc                                                                           |
| a2-08 | Кака́я краси́вая ёлка!                                        | ИК-5 (Кака́я), ИК-5 (ёлка)                        |   ✓   |  ✓  | đạt sẵn, giữ audio gốc                                                                           |
| a2-08 | Как здо́рово!                                                | ИК-5 (Как), ИК-5 (здо́рово)                       |   ✓   |  ✓  | đạt sẵn, giữ audio gốc                                                                           |
| a2-08 | Ско́лько госте́й!                                             | ИК-5 (Ско́лько), ИК-5 (госте́й)                    |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| a2-08 | Каки́е хоро́шие тради́ции!                                     | ИК-5 (Каки́е), ИК-5 (тради́ции)                    |   ✓   |  ✓  | đạt sẵn, giữ audio gốc                                                                           |
| a2-11 | Положи́ соль!                                                | ИК-2 (Положи́)                                    |   ✓   |  ✓  | đạt sẵn, giữ audio gốc                                                                           |
| a2-11 | Наре́жь, пожа́луйста, хлеб.                                   | ИК-2 (Наре́жь)                                    |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| a2-11 | Сади́тесь, пожа́луйста!                                       | ИК-2 (Сади́тесь)                                  |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| a2-11 | Не забу́дь смета́ну!                                          | ИК-2 (забу́дь)                                    |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| a2-12 | Когда́ я была́ ма́ленькой, я не уме́ла пла́вать.                 | ИК-3 (ма́ленькой), ИК-1 (пла́вать)                 |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| a2-12 | Е́сли ты бу́дешь ката́ться ка́ждую неде́лю, ты бы́стро нау́чишься. | ИК-3 (ката́ться), ИК-3 (неде́лю), ИК-1 (нау́чишься) |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| a2-12 | В суббо́ту я не могу́, мне на́до гото́виться к экза́мену.        | ИК-3 (могу́), ИК-1 (экза́мену)                     |   ✗   |  ✓  | chỉnh 100 %                                                                                      |

## 5. Bản thu người thật (Wikimedia Commons / Lingua Libre)

Từ đầu mục một từ có audio giọng máy: 1191. Đã lấy tác giả và giấy phép của 0 file; file đã tải và kiểm: 0. **Đã thay giọng máy bằng bản thu người thật: 0 từ** (0 giọng nữ, 0 giọng nam; ưu tiên giọng nữ khi có).

Điều kiện nhận: giấy phép từng file là CC0 / CC BY / CC BY-SA; mục Wiktionary chứa file có đúng trọng âm của nội dung (không nhận file của từ đồng tự khác trọng âm); Whisper nghe đúng từ; dài 0,3–4 giây. Tác giả, giấy phép, nguồn của từng file: `content/audio/human.json` (mục `commons`) và trang «Giới thiệu & bản quyền».
