# Báo cáo kiểm chứng tự động

Sinh bởi `npm run verify:stress` (`scripts/verify/verify_stress.py`). Đừng sửa tay; chạy lại script.

## 1. Trọng âm

Nguồn đối chiếu: **OpenRussian** (CC BY-SA 4.0, 58825 dòng) và **Wiktionary** tiếng Anh, mục tiếng Nga, qua wiktextract / kaikki.org (CC BY-SA 4.0, 443260 mục). Chỉ dùng để đối chiếu; không chép dữ liệu vào ứng dụng.

Xét mọi dạng viết từ hai âm tiết trở lên, không có ё (từ một âm tiết và ё không cần dấu).

| Kết quả                                                                       |   Số dạng |  Tỉ lệ |
| ----------------------------------------------------------------------------- | --------: | -----: |
| Khớp cả hai nguồn                                                             |      9773 | 96.3 % |
| Khớp; nguồn kia chỉ có từ đồng tự khác nghĩa                                  |        26 |  0.3 % |
| Khớp nguồn duy nhất có từ này                                                 |       289 |  2.8 % |
| Hai nguồn khác nhau, nội dung khớp một nguồn (biến thể)                       |         5 |  0.0 % |
| Lệch, chờ sửa theo nguồn                                                      |         0 |  0.0 % |
| Lệch, nguồn không thống nhất (nghi vấn, chưa sửa)                             |         0 |  0.0 % |
| Không có trong nguồn nào                                                      |        42 |  0.4 % |
| Trích trong «…», lệch nguồn: xem tay (thường là cách đọc sai nêu để cảnh báo) |         1 |  0.0 % |
| Dạng sai cố ý trong bài tập (lựa chọn sai, bẫy, câu sửa lỗi)                  |        10 |  0.1 % |
| Không dấu có chủ đích (sau не́, hư từ)                                         |         4 |  0.0 % |
| **Tổng**                                                                      | **10150** |        |

**Tỉ lệ khớp nguồn** trên 10135 dạng cần đối chiếu (bỏ dạng sai cố ý và dạng không dấu có chủ đích): **99.6 %**; riêng khớp cả hai nguồn: **96.7 %**.

### Lệch, chờ sửa theo nguồn (chạy với --apply) (0)

Không có.

### Đã sửa theo nguồn (59)

Mọi nguồn có từ này đều thống nhất một trọng âm khác nội dung. Đã thay trong mọi file nội dung và sinh lại audio.

| Trước       | Sau         | OpenRussian | Wiktionary  | Ở đâu (ví dụ)                                                                       |
| ----------- | ----------- | ----------- | ----------- | ----------------------------------------------------------------------------------- |
| Живопи́сью   | жи́вописью   | жи́вописью   | жи́вописью   | content/a2/03-s-kem-ty-druzhish/unit.json#dialogue.lines[7].ru                      |
| Ка́фе        | кафе́        | кафе́        | кафе́        | content/exam/a1.json#sections[1].exercises[8].text                                  |
| да́рить      | дари́ть      | дари́ть      | дари́ть      | content/a2/08-semejnyj-prazdnik/unit.json#practice[22].options[0].explain           |
| два́дцатое   | двадца́тое   | двадца́тое   | двадца́тое   | content/a1/19-kogda-u-tebya-den-rozhdeniya/unit.json#speaking.lines[1].ru           |
| живопи́си    | жи́вописи    | жи́вописи    | жи́вописи    | content/a2/03-s-kem-ty-druzhish/unit.json#vocab[9].forms.genSg                      |
| живопи́сь    | жи́вопись    | жи́вопись    | жи́вопись    | content/a2/03-s-kem-ty-druzhish/unit.json#vocab[9].ru                               |
| живопи́сью   | жи́вописью   | жи́вописью   | жи́вописью   | content/a2/03-s-kem-ty-druzhish/unit.json#vocab[3].note                             |
| научи́шься   | нау́чишься   | нау́чишься   | нау́чишься   | content/a2/12-ya-nauchus/unit.json#dialogue.lines[10].ru                            |
| нахо́диться  | находи́ться  | находи́ться  | находи́ться  | content/a2/04-gde-eto-nakhoditsya/unit.json#vocab[0].ru                             |
| сыно́вья     | сыновья́     | сыновья́     | сыновья́     | content/a2/08-semejnyj-prazdnik/unit.json#grammar[0].blocks[2].text                 |
| часе́        | ча́се        | ча́се        | ча́се        | content/a1/08-kotoryj-chas/unit.json#practice[3].options[3].text                    |
| яйца́ми      | я́йцами      | я́йцами      | я́йцами      | content/a2/06-na-rynke/unit.json#practice[2].options[3].explain                     |
| Запи́сь      | за́пись      | за́пись      | за́пись      | content/a2/21-zapis-k-vrachu/unit.json#titleRu                                      |
| Сна́чала     | снача́ла     | снача́ла     | снача́ла     | content/exam/a2.json#sections[2].exercises[8].audio.ru                              |
| Ужа́с        | у́жас        | у́жас        | у́жас        | content/a2/15-pereezd/unit.json#dialogue.lines[10].ru                               |
| Ха́ное       | хано́е       | —           | хано́е       | content/a2/18-chto-luchshe/unit.json#vocab[6].note                                  |
| Ха́ноем      | хано́ем      | —           | хано́ем      | content/a2/18-chto-luchshe/unit.json#vocab[15].note                                 |
| Ха́ной       | хано́й       | —           | хано́й       | content/a2/18-chto-luchshe/unit.json#practice[5].gaps[0].options[2]                 |
| Ха́ноя       | хано́я       | —           | хано́я       | content/a2/18-chto-luchshe/unit.json#practice[5].gaps[0].options[1]                 |
| восемьдеся́т | во́семьдесят | во́семьдесят | во́семьдесят | content/a2/22-eyo-biografiya/unit.json#writing.exercises[0].sample                  |
| жда́ла       | ждала́       | ждала́       | ждала́       | content/a2/21-zapis-k-vrachu/unit.json#vocab[10].examples[0].ru                     |
| запи́сей     | за́писей     | за́писей     | за́писей     | content/a2/21-zapis-k-vrachu/unit.json#vocab[0].cases.pl[1]                         |
| запи́си      | за́писи      | за́писи      | за́писи      | content/a2/21-zapis-k-vrachu/unit.json#vocab[0].forms.genSg                         |
| запи́сь      | за́пись      | за́пись      | за́пись      | content/a2/21-zapis-k-vrachu/unit.json#vocab[0].ru                                  |
| запи́сью     | за́писью     | за́писью     | за́писью     | content/a2/21-zapis-k-vrachu/unit.json#vocab[0].cases.sg[4]                         |
| запи́сям     | за́писям     | за́писям     | за́писям     | content/a2/21-zapis-k-vrachu/unit.json#vocab[0].cases.pl[2]                         |
| запи́сями    | за́писями    | за́писями    | за́писями    | content/a2/21-zapis-k-vrachu/unit.json#vocab[0].cases.pl[4]                         |
| запи́сях     | за́писях     | за́писях     | за́писях     | content/a2/21-zapis-k-vrachu/unit.json#vocab[0].cases.pl[5]                         |
| зо́нта       | зонта́       | зонта́       | зонта́       | content/a2/13-kuda-ty-idyosh/unit.json#practice[24].text                            |
| пое́зжай     | поезжа́й     | поезжа́й     | поезжа́й     | content/a2/24-rossiya-i-vetnam/unit.json#dialogue.lines[9].ru                       |
| семьдеся́т   | се́мьдесят   | се́мьдесят   | се́мьдесят   | content/a2/22-eyo-biografiya/unit.json#practice[16].options[1].explain              |
| сре́да       | среда́       | среда́       | среда́       | content/a2/21-zapis-k-vrachu/unit.json#practice[11].gaps[0].options[1]              |
| сре́де       | среде́       | среде́       | среде́       | content/a2/21-zapis-k-vrachu/unit.json#practice[11].gaps[0].options[2]              |
| ужа́с        | у́жас        | у́жас        | у́жас        | content/lexicon/a2.json#entries[66].ru                                              |
| ужа́са       | у́жаса       | у́жаса       | у́жаса       | content/lexicon/a2.json#entries[66].forms.genSg                                     |
| хороше́е     | хоро́шее     | хоро́шее     | хоро́шее     | content/a2/18-chto-luchshe/unit.json#practice[3].gaps[0].options[2]                 |
| Да́рить      | дари́ть      | дари́ть      | дари́ть      | content/library/a2/lib-novyj-god-v-obshchezhitii.json#paragraphs[3].note            |
| зо́нта       | зонта́       | зонта́       | зонта́       | content/library/a2/lib-prognoz-pogody.json#questions[1].options[1].text             |
| люби́т       | лю́бит       | лю́бит       | лю́бит       | content/library/a2/lib-na-katke.json#questions[0].options[1].text                   |
| проглоти́т   | прогло́тит   | прогло́тит   | прогло́тит   | content/library/a2/lib-kostochka.json#paragraphs[3].ru                              |
| тотча́с      | то́тчас      | то́тчас      | то́тчас      | content/lexicon/a2.json#entries[156].ru                                             |
| Мари́инская  | марии́нская  | —           | марии́нская  | content/lexicon/b1.json#entries[99].forms.fem                                       |
| Мари́инские  | марии́нские  | —           | марии́нские  | content/lexicon/b1.json#entries[99].forms.plural                                    |
| Мари́инский  | марии́нский  | марии́нский  | марии́нский  | content/lexicon/b1.json#entries[99].ru                                              |
| Мари́инское  | марии́нское  | —           | марии́нское  | content/lexicon/b1.json#entries[99].forms.neut                                      |
| Мари́инском  | марии́нском  | —           | марии́нском  | content/b1/07-zhizn-zamechatelnoj-zhenshchiny/unit.json#listening.audio[0].ru       |
| Ха́ное       | хано́е       | —           | хано́е       | content/b1/04-moya-spetsialnost/unit.json#grammar[0].blocks[0].rows[2][2]           |
| Ха́ной       | хано́й       | —           | хано́й       | content/b1/07-zhizn-zamechatelnoj-zhenshchiny/unit.json#writing.exercises[0].sample |
| за́нята      | занята́      | занята́      | занята́      | content/b1/03-pravila-obshchezhitiya/unit.json#summary.test[3].gaps[0].options[2]   |
| изме́нившие  | измени́вшие  | —           | измени́вшие  | content/placement/b2.json#questions[28].text                                        |
| ми́римся     | мири́мся     | мири́мся     | мири́мся     | content/b1/06-my-poznakomilis-v-moskve/unit.json#listening.audio[0].ru              |
| ми́ришься    | мири́шься    | мири́шься    | мири́шься    | content/b1/06-my-poznakomilis-v-moskve/unit.json#vocab[1].forms.pres2sg             |
| ми́рятся     | миря́тся     | миря́тся     | миря́тся     | content/b1/06-my-poznakomilis-v-moskve/unit.json#vocab[1].forms.pres3pl             |
| обиде́лась   | оби́делась   | оби́делась   | оби́делась   | content/b1/06-my-poznakomilis-v-moskve/unit.json#practice[20].options[2].text       |
| ро́дной      | родно́й      | родно́й      | родно́й      | content/b1/04-moya-spetsialnost/unit.json#practice[23].text                         |
| сере́дина    | середи́на    | середи́на    | середи́на    | content/b1/02-raspisanie-i-ekzameny/unit.json#vocab[10].ru                          |
| сере́дине    | середи́не    | середи́не    | середи́не    | content/b1/02-raspisanie-i-ekzameny/unit.json#goals[1]                              |
| сере́дину    | середи́ну    | середи́ну    | середи́ну    | content/b1/02-raspisanie-i-ekzameny/unit.json#practice[6].gaps[0].options[2]        |
| сере́дины    | середи́ны    | середи́ны    | середи́ны    | content/b1/02-raspisanie-i-ekzameny/unit.json#vocab[10].forms.genSg                 |

### Biến thể (hai nguồn khác nhau; dạy cả hai) (5)

| Nội dung     | OpenRussian  | Wiktionary   |
| ------------ | ------------ | ------------ |
| по́лчаса      | по́лчаса      | полчаса́      |
| подде́рживать | поддержива́ть | подде́рживать |
| поддержива́ть | поддержива́ть | подде́рживать |
| полчаса́      | по́лчаса      | полчаса́      |
| происхо́дит   | происходи́т   | происхо́дит   |

### Nghi vấn (chưa sửa) (0)

Không có.

### Trích trong «…», lệch nguồn (không tự sửa) (1)

| Dạng viết | OpenRussian | Wiktionary | Ở đâu                                                              |
| --------- | ----------- | ---------- | ------------------------------------------------------------------ |
| купи́шь    | ку́пишь      | ку́пишь     | content/a2/10-plany-na-leto/unit.json#pronunciation.blocks[3].text |

### Dạng sai cố ý trong bài tập (không sửa) (10)

| Dạng viết  | OpenRussian | Wiktionary | Ở đâu                                                                            |
| ---------- | ----------- | ---------- | -------------------------------------------------------------------------------- |
| бежа́т      | —           | —          | content/a2/14-puteshestvie/unit.json#summary.test[5].options[2].text             |
| бра́тем     | —           | —          | content/a2/03-s-kem-ty-druzhish/unit.json#practice[3].options[3].text            |
| вра́чем     | —           | —          | content/a2/03-s-kem-ty-druzhish/unit.json#practice[4].options[3].text            |
| го́лова     | голова́      | голова́     | content/a2/02-podarki/unit.json#practice[10].options[1].text                     |
| голо́ва     | голова́      | голова́     | content/a2/02-podarki/unit.json#practice[10].options[2].text                     |
| граждани́ны | —           | —          | content/b1/01-podgotovitelnyj-fakultet/unit.json#summary.test[7].options[1].text |
| дава́ет     | —           | —          | content/a1/23-kto-vy-po-professii/unit.json#summary.test[8].sentence             |
| жда́ем      | —           | —          | content/a1/17-na-vokzale/unit.json#practice[24].options[1].text                  |
| про́шла     | прошла́      | прошла́     | content/b1/09-kak-projti/unit.json#practice[16].options[1].text                  |
| торопи́тся  | торо́пится   | торо́пится  | content/a2/13-kuda-ty-idyosh/unit.json#practice[18].options[1].text              |

### Không có trong nguồn nào (42)

| Dạng viết     | Ở đâu (ví dụ)                                                                  |
| ------------- | ------------------------------------------------------------------------------ |
| А́на           | content/lexicon/a2.json#entries[126].ru                                        |
| Васи́льевна    | content/b1/07-zhizn-zamechatelnoj-zhenshchiny/unit.json#culture.blocks[2].text |
| Му́рка         | content/lexicon/a2.json#entries[127].ru                                        |
| Му́ркой        | content/library/a2/lib-koshka-v-chemodane.json#paragraphs[0].ru                |
| Никола́евна    | content/a1/01-znakomstvo/unit.json#summary.test[8].prompt                      |
| Пересда́ть     | content/b1/02-raspisanie-i-ekzameny/unit.json#vocab[10].examples[0].ru         |
| Пристегни́тесь | content/b1/10-podekhat-k-domu/unit.json#vocab[11].examples[0].ru               |
| Серге́евна     | content/b1/08-semya-i-pokoleniya/unit.json#listening.audio[0].ru               |
| и́канье        | content/a0/05-moloko-i-voda/unit.json#titleVi                                  |
| испа́чкаешься  | content/b1/15-ne-zabud/unit.json#vocab[3].forms.pres2sg                        |
| испа́чкалась   | content/b1/15-ne-zabud/unit.json#vocab[3].forms.pastF                          |
| испа́чкались   | content/b1/15-ne-zabud/unit.json#vocab[3].forms.pastPl                         |
| испа́чкался    | content/b1/15-ne-zabud/unit.json#vocab[3].forms.pastM                          |
| испа́чкаться   | content/b1/15-ne-zabud/unit.json#vocab[3].ru                                   |
| испа́чкаюсь    | content/b1/15-ne-zabud/unit.json#vocab[3].forms.pres1sg                        |
| испа́чкаются   | content/b1/15-ne-zabud/unit.json#vocab[3].forms.pres3pl                        |
| мяу́чит        | content/library/a2/lib-kotyonok.json#paragraphs[1].ru                          |
| ошиби́лась     | content/a2/23-sobesedovanie/unit.json#practice[11].gaps[0].options[1]          |
| пересда́л      | content/b1/02-raspisanie-i-ekzameny/unit.json#vocab[2].forms.pastM             |
| пересда́ли     | content/b1/02-raspisanie-i-ekzameny/unit.json#vocab[2].forms.pastPl            |
| пересда́м      | content/b1/02-raspisanie-i-ekzameny/unit.json#vocab[2].forms.pres1sg           |
| пересда́ст     | content/b1/02-raspisanie-i-ekzameny/unit.json#vocab[2].note                    |
| пересда́ть     | content/b1/02-raspisanie-i-ekzameny/unit.json#vocab[2].ru                      |
| пересда́шь     | content/b1/02-raspisanie-i-ekzameny/unit.json#vocab[2].forms.pres2sg           |
| пересдади́м    | content/b1/02-raspisanie-i-ekzameny/unit.json#vocab[2].note                    |
| пересдади́те   | content/b1/02-raspisanie-i-ekzameny/unit.json#vocab[2].note                    |
| пересдаду́т    | content/b1/02-raspisanie-i-ekzameny/unit.json#vocab[2].forms.pres3pl           |
| пересдала́     | content/b1/02-raspisanie-i-ekzameny/unit.json#vocab[2].forms.pastF             |
| подскака́л     | content/library/a2/lib-kotyonok.json#paragraphs[9].ru                          |
| популя́рнее    | content/a2/18-chto-luchshe/unit.json#vocab[4].forms.comp                       |
| пристегни́тесь | content/b1/10-podekhat-k-domu/unit.json#vocab[12].examples[0].ru               |
| пристегну́лась | content/b1/10-podekhat-k-domu/unit.json#vocab[12].forms.pastF                  |
| пристегну́лись | content/b1/10-podekhat-k-domu/unit.json#vocab[12].forms.pastPl                 |
| пристегну́лся  | content/b1/10-podekhat-k-domu/unit.json#vocab[12].forms.pastM                  |
| пристегну́сь   | content/b1/10-podekhat-k-domu/unit.json#vocab[12].forms.pres1sg                |
| пристегну́тся  | content/b1/10-podekhat-k-domu/unit.json#vocab[12].forms.pres3pl                |
| пристегну́ться | content/b1/10-podekhat-k-domu/unit.json#vocab[12].ru                           |
| смотре́нье     | content/library/a2/lib-lev-i-sobachka.json#paragraphs[0].ru                    |
| специалите́т   | content/b1/04-moya-spetsialnost/unit.json#culture.blocks[0].text               |
| специалите́та  | content/lexicon/b1.json#entries[49].forms.genSg                                |
| съеде́нье      | content/library/a2/lib-lev-i-sobachka.json#paragraphs[1].ru                    |
| шумне́е        | content/a1/18-mne-nravitsya-moskva/unit.json#vocab[9].forms.comp               |

## 2. Bảng 6 cách

Mỗi ô so với ô cùng cách, cùng số của danh từ đó trong từng nguồn (không so với từ đồng tự khác).

| Kết quả                                           |     Số ô |  Tỉ lệ |
| ------------------------------------------------- | -------: | -----: |
| Khớp cả hai nguồn                                 |     2166 | 97.0 % |
| Khớp nguồn duy nhất có từ này                     |       52 |  2.3 % |
| Khớp một nguồn, nguồn kia ghi khác                |       14 |  0.6 % |
| Lệch, nguồn không thống nhất (nghi vấn, chưa sửa) |        0 |  0.0 % |
| Không có trong nguồn nào                          |        0 |  0.0 % |
| **Tổng**                                          | **2232** |        |

| Mục từ        | Ô                | Nội dung        | Kết quả | OpenRussian | Wiktionary             |
| ------------- | ---------------- | --------------- | ------- | ----------- | ---------------------- |
| lyudi         | số nhiều, cách 1 | лю́ди            | one     | —           | лю́ди                   |
| lyudi         | số nhiều, cách 2 | люде́й           | one     | —           | люде́й                  |
| lyudi         | số nhiều, cách 3 | лю́дям           | one     | —           | лю́дям, лю́дямъ          |
| lyudi         | số nhiều, cách 4 | люде́й           | one     | —           | люде́й                  |
| lyudi         | số nhiều, cách 5 | людьми́          | one     | —           | людьми́                 |
| lyudi         | số nhiều, cách 6 | лю́дях           | one     | —           | лю́дях, лю́дяхъ          |
| biografiya    | số ít, cách 1    | биогра́фия       | variant | биография   | биогра́фия              |
| biografiya    | số ít, cách 2    | биогра́фии       | variant | биографии   | биогра́фии              |
| biografiya    | số ít, cách 3    | биогра́фии       | variant | биографии   | биогра́фии              |
| biografiya    | số ít, cách 4    | биогра́фию       | variant | биографию   | биогра́фию              |
| biografiya    | số ít, cách 5    | биогра́фией      | variant | биографией  | биогра́фией, биогра́фиею |
| biografiya    | số ít, cách 6    | биогра́фии       | variant | биографии   | биогра́фии              |
| biografiya    | số nhiều, cách 1 | биогра́фии       | variant | биографии   | биогра́фии              |
| biografiya    | số nhiều, cách 2 | биогра́фий       | variant | биографий   | биогра́фий              |
| biografiya    | số nhiều, cách 3 | биогра́фиям      | variant | биографиям  | биогра́фиям             |
| biografiya    | số nhiều, cách 4 | биогра́фии       | variant | биографии   | биогра́фии              |
| biografiya    | số nhiều, cách 5 | биогра́фиями     | variant | биографиями | биогра́фиями            |
| biografiya    | số nhiều, cách 6 | биогра́фиях      | variant | биографиях  | биогра́фиях             |
| pozyvnoy      | số ít, cách 1    | позывно́й        | one     | —           | позывно́й               |
| pozyvnoy      | số ít, cách 2    | позывно́го       | one     | —           | позывно́го              |
| pozyvnoy      | số ít, cách 3    | позывно́му       | one     | —           | позывно́му              |
| pozyvnoy      | số ít, cách 4    | позывно́й        | one     | —           | позывно́й               |
| pozyvnoy      | số ít, cách 5    | позывны́м        | one     | —           | позывны́м               |
| pozyvnoy      | số ít, cách 6    | позывно́м        | one     | —           | позывно́м               |
| pozyvnoy      | số nhiều, cách 1 | позывны́е        | one     | —           | позывны́е               |
| pozyvnoy      | số nhiều, cách 2 | позывны́х        | one     | —           | позывны́х               |
| pozyvnoy      | số nhiều, cách 3 | позывны́м        | one     | —           | позывны́м               |
| pozyvnoy      | số nhiều, cách 4 | позывны́е        | one     | —           | позывны́е               |
| pozyvnoy      | số nhiều, cách 5 | позывны́ми       | one     | —           | позывны́ми              |
| pozyvnoy      | số nhiều, cách 6 | позывны́х        | one     | —           | позывны́х               |
| sobesedovanie | số ít, cách 1    | собесе́дование   | one     | —           | собесе́дование          |
| sobesedovanie | số ít, cách 2    | собесе́дования   | one     | —           | собесе́дования          |
| sobesedovanie | số ít, cách 3    | собесе́дованию   | one     | —           | собесе́дованию          |
| sobesedovanie | số ít, cách 4    | собесе́дование   | one     | —           | собесе́дование          |
| sobesedovanie | số ít, cách 5    | собесе́дованием  | one     | —           | собесе́дованием         |
| sobesedovanie | số ít, cách 6    | собесе́довании   | one     | —           | собесе́довании          |
| sobesedovanie | số nhiều, cách 1 | собесе́дования   | one     | —           | собесе́дования          |
| sobesedovanie | số nhiều, cách 2 | собесе́дований   | one     | —           | собесе́дований          |
| sobesedovanie | số nhiều, cách 3 | собесе́дованиям  | one     | —           | собесе́дованиям         |
| sobesedovanie | số nhiều, cách 4 | собесе́дования   | one     | —           | собесе́дования          |
| sobesedovanie | số nhiều, cách 5 | собесе́дованиями | one     | —           | собесе́дованиями        |
| sobesedovanie | số nhiều, cách 6 | собесе́дованиях  | one     | —           | собесе́дованиях         |
| grafik        | số ít, cách 1    | гра́фик          | variant | графтк      | гра́фик                 |
| grafik        | số ít, cách 2    | гра́фика         | one     | —           | гра́фика                |
| grafik        | số ít, cách 3    | гра́фику         | one     | —           | гра́фику                |
| grafik        | số ít, cách 4    | гра́фик          | one     | —           | гра́фик, гра́фика        |
| grafik        | số ít, cách 5    | гра́фиком        | one     | —           | гра́фиком               |
| grafik        | số ít, cách 6    | гра́фике         | one     | —           | гра́фике                |
| grafik        | số nhiều, cách 1 | гра́фики         | variant | графики     | гра́фики                |
| grafik        | số nhiều, cách 2 | гра́фиков        | one     | —           | гра́фиков               |
| grafik        | số nhiều, cách 3 | гра́фикам        | one     | —           | гра́фикам               |
| grafik        | số nhiều, cách 4 | гра́фики         | one     | —           | гра́фики, гра́фиков      |
| grafik        | số nhiều, cách 5 | гра́фиками       | one     | —           | гра́фиками              |
| grafik        | số nhiều, cách 6 | гра́фиках        | one     | —           | гра́фиках               |
| million       | số ít, cách 1    | миллио́н         | one     | миллио́н     | —                      |
| million       | số ít, cách 2    | миллио́на        | one     | миллио́на    | —                      |
| million       | số ít, cách 3    | миллио́ну        | one     | миллио́ну    | —                      |
| million       | số ít, cách 4    | миллио́н         | one     | миллио́н     | —                      |
| million       | số ít, cách 5    | миллио́ном       | one     | миллио́ном   | —                      |
| million       | số ít, cách 6    | миллио́не        | one     | миллио́не    | —                      |
| million       | số nhiều, cách 1 | миллио́ны        | one     | миллио́ны    | —                      |
| million       | số nhiều, cách 2 | миллио́нов       | one     | миллио́нов   | —                      |
| million       | số nhiều, cách 3 | миллио́нам       | one     | миллио́нам   | —                      |
| million       | số nhiều, cách 4 | миллио́ны        | one     | миллио́ны    | —                      |
| million       | số nhiều, cách 5 | миллио́нами      | one     | миллио́нами  | —                      |
| million       | số nhiều, cách 6 | миллио́нах       | one     | миллио́нах   | —                      |

<!-- verify:audio -->

## 3. Phát âm audio giọng máy (Whisper, chạy offline)

Mỗi file giọng máy được Whisper `small` chép lại; file lệch được nghe lại bằng `medium`, lấy kết quả tốt hơn. Đạt khi văn bản chép lại giống văn bản gốc ≥ 90 % (bỏ trọng âm, dấu câu, hoa/thường, е/ё; số Whisper viết bằng chữ số được đổi lại thành từ). Những khác biệt chỉ có trên chữ viết, không nghe ra được, cũng được bỏ qua: nguyên âm không nhấn bị giảm (мы́ло nghe như «мыла»), phụ âm hữu thanh cuối từ (код = кот). Phần phiên âm trong ngoặc vuông («вода́ [вада́]») được giọng máy đọc thành tiếng nên so như từ lặp lại; ghi chú tiếng Việt trong ngoặc tròn không được đọc nên bỏ khỏi văn bản gốc.

| Nhóm     |     File |      Đạt |      Tỉ lệ |
| -------- | -------: | -------: | ---------: |
| a0       |      340 |      326 |     95.9 % |
| a1       |     2660 |     2603 |     97.9 % |
| a2       |     3464 |     3379 |     97.5 % |
| b1       |     2334 |     2282 |     97.8 % |
| b2       |       30 |       27 |     90.0 % |
| common   |       51 |       50 |     98.0 % |
| **Tổng** | **8879** | **8667** | **97.6 %** |

### File Whisper vẫn nghe lệch (212)

Được đánh dấu ở `#/admin/audio` (bộ lọc «Máy báo lệch»). Phần lớn là từ đơn ngắn — Whisper nghe từ rời kém hơn câu, nên lệch không có nghĩa chắc chắn là đọc sai; cần người nghe hoặc thay bằng bản thu người thật.

| Văn bản                    | Whisper nghe được                                    | Độ giống | File              |
| -------------------------- | ---------------------------------------------------- | -------: | ----------------- |
| час                        | just                                                 |     0.00 | `57xn3nby9p.mp3`  |
| с                          |                                                      |     0.00 | `1efcuricoz5.mp3` |
| к                          |                                                      |     0.00 | `7vh2wviqfs.mp3`  |
| сам                        | Some.                                                |     0.00 | `1dgs1d6gx7a.mp3` |
| от                         |                                                      |     0.00 | `rzfeffrdqg.mp3`  |
| же                         | Ж.                                                   |     0.00 | `1cpyfqrpunh.mp3` |
| а́втор                      | After                                                |     0.00 | `9fvjgnyi21.mp3`  |
| в                          | Редактор субтитров Н.Закомолдина Корректор А.Егорова |     0.04 | `1bgehr9z7cx.mp3` |
| у                          | Бууууу                                               |     0.29 | `zt6yjuvm3m.mp3`  |
| певи́ца                     | Бегите!                                              |     0.33 | `1xbrl97a8yb.mp3` |
| щи                         | Чи?                                                  |     0.50 | `1r7x946prf4.mp3` |
| пьём                       | Диум!                                                |     0.50 | `124xhytixu4.mp3` |
| яйцо́                       | И то...                                              |     0.50 | `14vk5klb0z.mp3`  |
| фо                         | КО!                                                  |     0.50 | `ikq7tsuxd3.mp3`  |
| пе́нсия                     | Бенщик.                                              |     0.50 | `be2ien1mlo.mp3`  |
| про́ще                      | Короче...                                            |     0.55 | `yuhkcpd7v0.mp3`  |
| с я                        | Сьяк!                                                |     0.57 | `1srqqh4ef6m.mp3` |
| печь                       | Бич!                                                 |     0.57 | `1tm4l4713xa.mp3` |
| Режь                       | Риш!                                                 |     0.57 | `1ulkcu8agu7.mp3` |
| Вход                       | Фот.                                                 |     0.57 | `28qryx81v2u.mp3` |
| вход                       | Фот.                                                 |     0.57 | `tf9zrdecxd.mp3`  |
| режь                       | Риш!                                                 |     0.57 | `zednr9losh.mp3`  |
| тем                        | Всем!                                                |     0.57 | `h8j74nkh33.mp3`  |
| в пе́нсии                   | Бенси                                                |     0.61 | `2e9ekm1ha3a.mp3` |
| том                        | Тум!                                                 |     0.67 | `1rw4dum9lcf.mp3` |
| чай                        | Чей?                                                 |     0.67 | `2011eax4325.mp3` |
| а                          | Ах!                                                  |     0.67 | `2n6qdwf8sp.mp3`  |
| пар                        | Гар!                                                 |     0.67 | `6imydunyry.mp3`  |
| кот                        | Вот.                                                 |     0.67 | `g1cc64afx5.mp3`  |
| шкафу́                      | КАФО                                                 |     0.67 | `1ez5ro7j1xm.mp3` |
| пти́ца                      | кица                                                 |     0.67 | `1ndqo0u4nt9.mp3` |
| ка́рий                      | Гори.                                                |     0.67 | `20wkf35fzce.mp3` |
| пол                        | Бол!                                                 |     0.67 | `23s5jltfjnp.mp3` |
| неё                        | НЕ ЙОК                                               |     0.67 | `4w1332m9b0.mp3`  |
| в Хано́е                    | Хануя!                                               |     0.67 | `8iah8t80oq.mp3`  |
| це́лый                      | Силе!                                                |     0.67 | `27a2iq9cwf3.mp3` |
| вёз                        | Лёс!                                                 |     0.67 | `9bskag4ob0.mp3`  |
| у́зкий                      | Уски.                                                |     0.67 | `jr30fcuu92.mp3`  |
| по́зже                      | Божи!                                                |     0.67 | `kkagswgwvk.mp3`  |
| Пти́цы                      | Чицы                                                 |     0.67 | `u7qtw763uk.mp3`  |
| дала́                       | Да ладно.                                            |     0.67 | `yuwmnsv8te.mp3`  |
| По                         | А.                                                   |     0.67 | `z84l1u7whk.mp3`  |
| чат                        | Чет!                                                 |     0.67 | `o9ypj2k16e.mp3`  |
| уда́ться                    | Удачи!                                               |     0.67 | `1hbhmywa8df.mp3` |
| по-ру́сски                  | Погрузки.                                            |     0.71 | `1fvc5rii47f.mp3` |
| слы́шать                    | Слышите?                                             |     0.71 | `2bz6p4hn8bp.mp3` |
| повести́                    | Вывести!                                             |     0.71 | `21vfipnru43.mp3` |
| фи́льму                     | Фирму.                                               |     0.73 | `zlhvlfwc74.mp3`  |
| се́ссия                     | Сысье!                                               |     0.73 | `1cx4pvob35x.mp3` |
| отде́л                      | Поддел.                                              |     0.73 | `1n4pl319qjw.mp3` |
| кто́-то                     | Тоста!                                               |     0.73 | `cm49tfl34p.mp3`  |
| то́тчас                     | Точис!                                               |     0.73 | `kqb6zzzupm.mp3`  |
| бе́гают                     | Бегут.                                               |     0.73 | `s3r9tf457p.mp3`  |
| то́же                       | Ложи.                                                |     0.75 | `19c0dcade1b.mp3` |
| У ты                       | О, ты!                                               |     0.75 | `1u2by543mwf.mp3` |
| пьют                       | Бьют!                                                |     0.75 | `26mbrvza20e.mp3` |
| па́пу                       | Капу.                                                |     0.75 | `2dgfe5e6c0w.mp3` |
| пить                       | Бить!                                                |     0.75 | `bnfbt56qsz.mp3`  |
| ху́же                       | КУЖЕ                                                 |     0.75 | `19hfbcnaxj7.mp3` |
| путь                       | Пути!                                                |     0.75 | `1cpfcm8ui4v.mp3` |
| цена́                       | Сына!                                                |     0.75 | `1htoeb016ml.mp3` |
| уме́ю                       | Умил.                                                |     0.75 | `aekzys33op.mp3`  |
| ведь                       | Вить!                                                |     0.75 | `i81q8htncd.mp3`  |
| речь                       | Греч!                                                |     0.75 | `1b9veklgtoa.mp3` |
| пяти́                       | Пути!                                                |     0.75 | `1tf748vx8g1.mp3` |
| Там пар.                   | Кампор                                               |     0.77 | `19i6l1vr4xa.mp3` |
| Там сад.                   | Камсад                                               |     0.77 | `1ylardui2e9.mp3` |
| дава́ть                     | Давайте.                                             |     0.77 | `hbw265u4wy.mp3`  |
| спеши́ть                    | Пишите.                                              |     0.77 | `nb6jfo5rri.mp3`  |
| поверни́те                  | Куверните!                                           |     0.78 | `rfag43dihs.mp3`  |
| такси́                      | Покси!                                               |     0.80 | `1pfzatsqi9q.mp3` |
| гора́                       | Горать!                                              |     0.80 | `1wriexytin8.mp3` |
| Что                        | То...                                                |     0.80 | `4twcc1hola.mp3`  |
| кто                        | то...                                                |     0.80 | `c1dl5u9uw9.mp3`  |
| Кто                        | то...                                                |     0.80 | `l48tk7h9tf.mp3`  |
| что                        | То...                                                |     0.80 | `ntf63z6pef.mp3`  |
| о́сень                      | Осени.                                               |     0.80 | `u0q55dl4he.mp3`  |
| тетра́дь                    | Ты трать!                                            |     0.80 | `wcn5k99vhv.mp3`  |
| ры́жие                      | Грыжи                                                |     0.80 | `155zv2kodx0.mp3` |
| Хано́я                      | Хануя.                                               |     0.80 | `15vd0b7htva.mp3` |
| сто                        | То...                                                |     0.80 | `1cufxumq846.mp3` |
| столе́                      | Талет.                                               |     0.80 | `1iapgnd2vfb.mp3` |
| Чьи                        | Чи!                                                  |     0.80 | `1n4egcn7gms.mp3` |
| отдыха́ю                    | Поддыхаю.                                            |     0.80 | `1vdc2gese49.mp3` |
| тако́й                      | Какой!                                               |     0.80 | `1zrigbn0wol.mp3` |
| Чья                        | Чё?                                                  |     0.80 | `3ccobfsm4f.mp3`  |
| Ры́жие                      | Грыжи                                                |     0.80 | `d26lofjjg5.mp3`  |
| теа́тр                      | Киатр.                                               |     0.80 | `efetba86r9.mp3`  |
| Чьё                        | Чё?                                                  |     0.80 | `foaow13tgu.mp3`  |
| столы́                      | Талли.                                               |     0.80 | `jcwxy3yqih.mp3`  |
| боле́л                      | Валил.                                               |     0.80 | `q5trjegpik.mp3`  |
| Хано́е                      | Хануэ                                                |     0.80 | `u5x3fae2k9.mp3`  |
| хотя́т                      | Хочет!                                               |     0.80 | `w2z8koeyb.mp3`   |
| ру́ку                       | В руку.                                              |     0.80 | `1kqda35ghvw.mp3` |
| уда́ча                      | Удачи!                                               |     0.80 | `1la5n18wam6.mp3` |
| за                         | Зай!                                                 |     0.80 | `2bsaffj49io.mp3` |
| съесть                     | Есть!                                                |     0.80 | `38hkmorbq7.mp3`  |
| помо́й                      | Камой.                                               |     0.80 | `hlgzrlvjun.mp3`  |
| ли                         | ЛИТ                                                  |     0.80 | `m0mn7p60ya.mp3`  |
| ни                         | Нет.                                                 |     0.80 | `n1jnawtjn8.mp3`  |
| до́ме                       | В доме.                                              |     0.80 | `rnpktt9j4t.mp3`  |
| часть                      | Честь!                                               |     0.80 | `yyxv3gqnyn.mp3`  |
| кото́м                      | Потом.                                               |     0.80 | `1agwnagc95p.mp3` |
| щено́к                      | Чинок.                                               |     0.80 | `207vyezvahu.mp3` |
| но́вой                      | Новый.                                               |     0.80 | `3suotf9lre.mp3`  |
| вся́кий                     | Секи!                                                |     0.80 | `8zkxbagal2.mp3`  |
| зна́ют                      | Знает.                                               |     0.80 | `rsj2yue7b6.mp3`  |
| шко́лой                     | Колы.                                                |     0.80 | `y7zxkkvo23.mp3`  |
| поруче́ние                  | Кручение                                             |     0.82 | `1mczud0f07s.mp3` |
| отстава́ть                  | Вставать!                                            |     0.82 | `damvvfg0d1.mp3`  |
| Я родила́сь седьмо́го ию́ля.  | Я родилась с 7 июля.                                 |     0.83 | `21v05x25faz.mp3` |
| Вот щи.                    | Вот си.                                              |     0.83 | `1fl61vcn15x.mp3` |
| до́брые                     | Доброе!                                              |     0.83 | `148uldxhawm.mp3` |
| стене́                      | В стене!                                             |     0.83 | `2doy8f14njq.mp3` |
| по-кита́йски                | Как китайский?                                       |     0.83 | `6gdymnt8l.mp3`   |
| хоте́ть                     | Хотите?                                              |     0.83 | `6vua3r2dm2.mp3`  |
| что́-то                     | Тот-то                                               |     0.83 | `1dnch05w76j.mp3` |
| сторона́                    | Трана!                                               |     0.83 | `1kjyyoim2ru.mp3` |
| придти́                     | Прийти                                               |     0.83 | `29gnxwr8lb5.mp3` |
| семьёй                     | Семьюй                                               |     0.83 | `2bbvy89kmad.mp3` |
| общежи́тиями                | Общежить имею.                                       |     0.83 | `ccrtfuma7w.mp3`  |
| молоку́                     | Молоко.                                              |     0.83 | `fbduer66xa.mp3`  |
| увезти́                     | Увести!                                              |     0.83 | `1k2jouvbfzi.mp3` |
| отста́ть                    | Стать!                                               |     0.83 | `25k6y2xumc7.mp3` |
| черта́                      | Чертать!                                             |     0.83 | `29iddn2uhc9.mp3` |
| отстаю́т                    | Стают.                                               |     0.83 | `2ce8w61nslo.mp3` |
| обы́чай                     | Обычий.                                              |     0.83 | `dhfe9s6oub.mp3`  |
| откро́й                     | Покрой.                                              |     0.83 | `gztd0l6c3h.mp3`  |
| па́рень                     | Барень!                                              |     0.83 | `v1cjt9czyj.mp3`  |
| Вы́нь ключ из су́мки.        | Выключи сумки.                                       |     0.84 | `1y5i6p6xos7.mp3` |
| отдыха́ете                  | Поддыхайте!                                          |     0.84 | `186u3atrux3.mp3` |
| Нет, лёгкие.               | Нет лёвки.                                           |     0.84 | `2bkl3qish8r.mp3` |
| отдохну́ть                  | Поддохнуть.                                          |     0.84 | `1dx2vf8ypnc.mp3` |
| отправля́ть                 | Вправлять!                                           |     0.84 | `1ivutxbr6yi.mp3` |
| подсказа́ть                 | Отсказать                                            |     0.84 | `7bfha8v7b2.mp3`  |
| по-англи́йски               | а в английский                                       |     0.85 | `109fdat6o34.mp3` |
| стол                       | Тол.                                                 |     0.86 | `14ictsb73nt.mp3` |
| Там река́.                  | Амрика.                                              |     0.86 | `1z5tsmjhvn1.mp3` |
| бил                        | Билл                                                 |     0.86 | `110gq28is45.mp3` |
| е́зжу                       | Ежу!                                                 |     0.86 | `1aabz9g01k6.mp3` |
| пе́рвом                     | В первом.                                            |     0.86 | `1y7o7yodf8q.mp3` |
| в футбо́л                   | Футбол                                               |     0.86 | `28oyftzginj.mp3` |
| ма́я                        | Майя!                                                |     0.86 | `5tncp88h3p.mp3`  |
| счёт                       | Чет.                                                 |     0.86 | `fa5q09duz8.mp3`  |
| рад                        | Брат!                                                |     0.86 | `lo86dn0hw.mp3`   |
| ест                        | Есть!                                                |     0.86 | `tkd9dkj91p.mp3`  |
| всей                       | Все.                                                 |     0.86 | `176di1ut0t0.mp3` |
| Росси́ю                     | В Россию                                             |     0.86 | `1bkj7eag42b.mp3` |
| сто́роны                    | Второны                                              |     0.86 | `a2pknv0pli.mp3`  |
| литр                       | Лит.                                                 |     0.86 | `emmk97qui9.mp3`  |
| вниз                       | Вис!                                                 |     0.86 | `ifr29re45d.mp3`  |
| Откры́тку                   | Крытку.                                              |     0.86 | `j21h1n4gd5.mp3`  |
| А́на                        | Анна!                                                |     0.86 | `kqkkyoydqt.mp3`  |
| позвоню́                    | Козвоню!                                             |     0.86 | `mm11t8evqi.mp3`  |
| поку́пка                    | Кокупка                                              |     0.86 | `nn7w81bn84.mp3`  |
| под                        | ПАТЬ!                                                |     0.86 | `qm69eax5qr.mp3`  |
| та́почки                    | Капочки!                                             |     0.86 | `t6nu8b8otg.mp3`  |
| вкус                       | Кус!                                                 |     0.86 | `13nvk230c0v.mp3` |
| посте́ль                    | Костиль                                              |     0.86 | `1nq9gfhhri3.mp3` |
| ра́зных                     | В разных.                                            |     0.86 | `1pfnq06erlc.mp3` |
| попа́сть                    | Капасть!                                             |     0.86 | `23t5ge3qni2.mp3` |
| отвезти́                    | Отвести!                                             |     0.86 | `oqob49pp1h.mp3`  |
| по-друго́му                 | как другому.                                         |     0.86 | `qcgmrjc5i5.mp3`  |
| лотере́я                    | Ватерия!                                             |     0.86 | `tfrz6x41fi.mp3`  |
| Там мост.                  | Дом мост                                             |     0.88 | `1eqn1o8gqmi.mp3` |
| А тетра́дь                  | Тетрадь?                                             |     0.88 | `1l0ft683k5b.mp3` |
| В суббо́ту у Лан новосе́лье. | Суббота у Ланна Василья                              |     0.88 | `18lrqgpkhmo.mp3` |
| сто́рону                    | В сторону.                                           |     0.88 | `1a039fj7ycf.mp3` |
| А что э́то?                 | Что это?                                             |     0.88 | `1csov89w0zo.mp3` |
| матрёшка                   | Матрюшка?                                            |     0.88 | `1zp5zoecdbm.mp3` |
| ле́стнице                   | Лестница                                             |     0.88 | `20j2l5fqgsr.mp3` |
| зоопа́рке                   | За парки!                                            |     0.88 | `22hgvx59ahk.mp3` |
| сча́стьем                   | Часть им.                                            |     0.88 | `27a2hu3rf34.mp3` |
| прихо́жая                   | Прихожее.                                            |     0.88 | `guzvu5e7s.mp3`   |
| пла́ванию                   | Плаванью!                                            |     0.88 | `yql0yd9txy.mp3`  |
| парко́вка                   | Харковка!                                            |     0.88 | `15iaolzqvpd.mp3` |
| откры́тый                   | Покрытый.                                            |     0.88 | `1pp6y6qyrvw.mp3` |
| привезти́                   | Привести!                                            |     0.88 | `1tluuqgrurk.mp3` |
| прости́ть                   | Простите                                             |     0.88 | `saz6cerkqc.mp3`  |
| Пожела́йте ей сча́стья!      | Вы желайте ей счастья!                               |     0.88 | `thdb8k10vx.mp3`  |
| Вот щи и борщ.             | Вот чей борщ.                                        |     0.88 | `25wedu6tm3a.mp3` |
| гриб                       | Грипп.                                               |     0.89 | `bmyr6brs2w.mp3`  |
| о ней                      | А не...                                              |     0.89 | `19rfg6owav0.mp3` |
| очки́                       | Пачки!                                               |     0.89 | `1epdd5j3b30.mp3` |
| стои́т                      | Стой!                                                |     0.89 | `1q705mw91bh.mp3` |
| нога́                       | Нагай!                                               |     0.89 | `1sn0j6iukll.mp3` |
| шко́ле                      | Коля.                                                |     0.89 | `25e4c3pow0t.mp3` |
| факульте́т                  | Вокультет.                                           |     0.89 | `9y3bf95u8j.mp3`  |
| тобо́й                      | Абой!                                                |     0.89 | `1ew0piafq1y.mp3` |
| като́к                      | Аток!                                                |     0.89 | `1qe5trp7vmc.mp3` |
| уме́ет                      | Умит!                                                |     0.89 | `1wqn7bc9bhn.mp3` |
| да́ли                       | Далее.                                               |     0.89 | `1xyoy0wejpe.mp3` |
| сы́тый                      | Сити                                                 |     0.89 | `22v79f4h7w2.mp3` |
| я́года                      | Ягда!                                                |     0.89 | `2d0hzefybpr.mp3` |
| ре́жу                       | Грижу.                                               |     0.89 | `2fzxbe9nzkt.mp3` |
| по доро́ге                  | Ко дороге?                                           |     0.89 | `3gagmrim63.mp3`  |
| сосе́дкой                   | С соседкой.                                          |     0.89 | `3hy95td7tq.mp3`  |
| стать                      | Тать!                                                |     0.89 | `8x02cannli.mp3`  |
| жила́                       | Желаю!                                               |     0.89 | `eoq29n6lvf.mp3`  |
| свое́й                      | Свои.                                                |     0.89 | `ms5fs2zxho.mp3`  |
| сосе́днем                   | С соседним.                                          |     0.89 | `muczgw5457.mp3`  |
| побере́жье                  | Кабережье                                            |     0.89 | `p7evqxouk.mp3`   |
| Ма́шей                      | Маши                                                 |     0.89 | `ta1bltd0yh.mp3`  |
| ближа́йшая                  | Ближайшее                                            |     0.89 | `vnwvv3mf2e.mp3`  |
| Да́шей                      | Даши.                                                |     0.89 | `10xmwzdf3bu.mp3` |
| ссо́ра                      | Соро!                                                |     0.89 | `118s0ceyet2.mp3` |
| вслух                      | Слух!                                                |     0.89 | `17yysk20tzh.mp3` |
| смотри́, не…                | Смотрение                                            |     0.89 | `1uwmqum8iva.mp3` |
| пересда́ча                  | Перездача                                            |     0.89 | `1vzqxehgr4g.mp3` |
| неви́димой                  | Невидимый.                                           |     0.89 | `im7rjtsq5y.mp3`  |
| пересда́ть                  | Перездать.                                           |     0.89 | `kgabcki71b.mp3`  |
| штраф                      | Трав.                                                |     0.89 | `1c40cmsc8yu.mp3` |

## 4. Ngữ điệu ИК (Praat / parselmouth)

Câu luyện ngữ điệu (trường `ik` trong phần Phát âm) được chỉnh đường cao độ theo mẫu ИК rồi đo lại. **16 / 50** câu đạt mẫu trước khi chỉnh, **44 / 50** sau khi chỉnh.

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
| b1-01 | Меня́ зову́т Линь.                                            | ИК-1 (Линь)                                      |   ✓   |  ✓  | đạt sẵn, giữ audio gốc                                                                           |
| b1-01 | Отку́да вы прие́хали?                                         | ИК-2 (Отку́да)                                    |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| b1-01 | Вы изуча́ли ру́сский язы́к?                                    | ИК-3 (изуча́ли)                                   |   ✓   |  ✓  | đạt sẵn, giữ audio gốc                                                                           |
| b1-01 | Я из Вьетна́ма. А вы?                                        | ИК-1 (Вьетна́ма), ИК-4 (вы)                       |   ✗   |  ✗  | ИК-4: cuối câu không đi lên đủ (cần ≥ 3 nửa cung so với âm nhấn); chỉnh không đạt, giữ audio gốc |
| b1-01 | Како́й краси́вый го́род!                                       | ИК-5 (Како́й), ИК-5 (го́род)                       |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| b1-02 | Сего́дня двена́дцатое декабря́.                                | ИК-1 (декабря́)                                   |   ✗   |  ✗  | Whisper không nghe ra đủ từ để định mốc thời gian                                                |
| b1-02 | Экза́мен девя́того января́?                                    | ИК-3 (девя́того)                                  |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| b1-02 | Како́го числа́ консульта́ция?                                  | ИК-2 (Како́го)                                    |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| b1-02 | Мы занима́емся с десяти́ до двух.                             | ИК-1 (двух)                                      |   ✓   |  ✓  | đạt sẵn, giữ audio gốc                                                                           |
| b1-03 | Здесь нельзя́ кури́ть!                                        | ИК-2 (нельзя́)                                    |   ✓   |  ✓  | đạt sẵn, giữ audio gốc                                                                           |
| b1-03 | Вы́ключи свет!                                               | ИК-2 (Вы́ключи)                                   |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| b1-03 | Пра́вила на́до соблюда́ть!                                     | ИК-2 (на́до)                                      |   ✓   |  ✓  | đạt sẵn, giữ audio gốc                                                                           |
| b1-03 | Ночева́ть гостя́м запрещено́!                                  | ИК-2 (запрещено́)                                 |   ✓   |  ✓  | đạt sẵn, giữ audio gốc                                                                           |
| b1-04 | Э́то нау́ка, кото́рая мне нра́вится.                            | ИК-3 (нау́ка), ИК-1 (нра́вится)                    |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| b1-04 | Э́то специа́льность, кото́рую я вы́брала.                       | ИК-3 (специа́льность), ИК-1 (вы́брала)             |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| b1-04 | Мой па́па — инжене́р, кото́рый рабо́тает в мо́ре.                | ИК-3 (инжене́р), ИК-1 (мо́ре)                      |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| b1-04 | Нужны́ специали́сты, кото́рые зна́ют свою́ о́бласть.              | ИК-3 (специали́сты), ИК-1 (о́бласть)               |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| b1-05 | Кака́я у неё краси́вая улы́бка!                                | ИК-5 (Кака́я), ИК-5 (улы́бка)                      |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| b1-05 | Како́й он упря́мый!                                           | ИК-5 (Како́й), ИК-5 (упря́мый)                     |   ✓   |  ✓  | đạt sẵn, giữ audio gốc                                                                           |
| b1-05 | Кака́я она́ по хара́ктеру?                                     | ИК-2 (Кака́я)                                     |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| b1-05 | Как она́ замеча́тельно поёт!                                  | ИК-5 (Как), ИК-5 (поёт)                          |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| b1-07 | Пока́ други́е де́ти игра́ли, Со́ня чита́ла фо́рмулы.               | ИК-3 (игра́ли), ИК-1 (фо́рмулы)                    |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| b1-07 | Как то́лько она́ прие́хала в Стокго́льм, она́ начала́ рабо́тать.   | ИК-3 (Стокго́льм), ИК-1 (рабо́тать)                |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| b1-07 | Пе́ред тем как уе́хать, она́ попроща́лась с отцо́м.              | ИК-3 (уе́хать), ИК-1 (отцо́м)                      |   ✗   |  ✓  | chỉnh 100 %                                                                                      |
| b1-07 | По́сле того́ как я сдала́ экза́мены, я пое́хала домо́й.           | ИК-3 (экза́мены), ИК-1 (домо́й)                    |   ✗   |  ✗  | Whisper không nghe ra đủ từ để định mốc thời gian                                                |
| b1-08 | Вы живёте с роди́телями?                                     | ИК-3 (живёте)                                    |   ✓   |  ✓  | đạt sẵn, giữ audio gốc                                                                           |
| b1-08 | А вы?                                                       | ИК-4 (вы)                                        |   ✗   |  ✗  | ИК-4: cuối câu không đi lên đủ (cần ≥ 3 nửa cung so với âm nhấn); chỉnh không đạt, giữ audio gốc |
| b1-08 | Ты похо́жа на ба́бушку?                                       | ИК-3 (похо́жа)                                    |   ✓   |  ✓  | đạt sẵn, giữ audio gốc                                                                           |
| b1-08 | А твой брат?                                                | ИК-4 (брат)                                      |   ✗   |  ✗  | ИК-4: cuối câu không đi lên đủ (cần ≥ 3 nửa cung so với âm nhấn); chỉnh không đạt, giữ audio gốc |

## 5. Bản thu người thật (Wikimedia Commons / Lingua Libre)

Từ đầu mục một từ có audio giọng máy: 1593. Đã lấy tác giả và giấy phép của 0 file; file đã tải và kiểm: 0. **Đã thay giọng máy bằng bản thu người thật: 0 từ** (0 giọng nữ, 0 giọng nam; ưu tiên giọng nữ khi có).

Điều kiện nhận: giấy phép từng file là CC0 / CC BY / CC BY-SA; mục Wiktionary chứa file có đúng trọng âm của nội dung (không nhận file của từ đồng tự khác trọng âm); Whisper nghe đúng từ; dài 0,3–4 giây. Tác giả, giấy phép, nguồn của từng file: `content/audio/human.json` (mục `commons`) và trang «Giới thiệu & bản quyền».

<!-- verify:cross -->

## 6. Kiểm chéo câu (PLAN-B1 mục 8.2)

Máy chỉ **đánh dấu**, không tự sửa câu. Mỗi cảnh báo được sửa trong nội dung, hoặc ghi lý do giữ nguyên vào
file ngoại lệ có commit (`content/verify/*-ignore.json`). Cách chạy: `docs/VERIFY.md`.

| Bước                   | Đã kiểm                             | Cảnh báo chưa xử lý | Đã ghi lý do          |
| ---------------------- | ----------------------------------- | ------------------- | --------------------- |
| 6. LanguageTool        | 3857 câu                            | 0                   | 24 lần khớp (17 dòng) |
| 7. Kho câu Wikipedia   | 2169 cụm động từ + (giới từ) + cách | 0                   | 7                     |
| 8. Dịch ngược          | 3249 câu có bản dịch                | 0                   | 208                   |
| 9. Độ khó văn bản      | 212 văn bản                         | 0                   | 2                     |
| 2b. Dạng từ trong bảng | 6498 dạng                           | 0                   | 0                     |

### Chờ người đọc xác nhận

Đã ghi lý do giữ nguyên nhưng còn `needsReview`; các câu này nằm trong mẫu duyệt.

- «На праздник вся семья собирается вместе.» (LanguageTool Logical_sobiratsya_vmeste)
- «Вся семья собирается вместе. Мы украшаем дом ветками с цветами, а детям дарим деньги в красных конвертах.» (LanguageTool Logical_sobiratsya_vmeste)
- «Вся семья собирается вместе.» (LanguageTool Logical_sobiratsya_vmeste)
- «Каждое воскресенье вся семья собирается вместе.» (LanguageTool Logical_sobiratsya_vmeste)
- «А вокзал? Вокзал там?» (dịch ngược)
- «А бабушка? Бабушка там?» (dịch ngược)
- «А чай? Чашка тут?» (dịch ngược)

### Dịch ngược

chrF trung bình: Nga → Việt so với bản dịch của bài 46.0, Việt → Nga so với câu gốc 52.6. Đánh dấu khi **cả hai** hướng dưới 25.0.

### Độ khó văn bản

Năm văn bản có tỉ lệ từ đã biết thấp nhất:

| Văn bản            | Số từ | Câu TB | Từ đã biết |
| ------------------ | ----- | ------ | ---------- |
| a1-06 · bài nghe 3 | 3     | 3      | 66.7%      |
| a1-08 · bài nghe 3 | 3     | 3      | 66.7%      |
| a0-05 · hội thoại  | 25    | 2.5    | 92%        |
| a2-12 · bài nghe 1 | 37    | 5.3    | 94.6%      |
| a1-07 · hội thoại  | 57    | 2.4    | 94.7%      |

### Mẫu duyệt (PLAN-B1 mục 8.3)

Cỡ mẫu theo khối (`content/verify/review-blocks.json`):

- A2 · Cách số ít, đại từ: 73/242 câu
- A2 · Cách số nhiều, số đếm: 70/169 câu
- A2 · Thể động từ, mệnh lệnh, мочь / на́до: 81/206 câu
- A2 · Động từ chuyển động: 78/253 câu
- A2 · So sánh, câu phức, lời gián tiếp: 73/153 câu
- A2 · Thời gian, tiểu sử, -ся, ôn tập: 86/205 câu
- A2 · Thư viện đọc: 20/123 câu
- A2 · Thi thử Базовый: 45/45 câu
- B1 · Học tập: dự bị, lịch thi, nội quy, chuyên ngành: 87/240 câu
- B1 · Con người: ngoại hình, tình bạn, tiểu sử, gia đình: 82/241 câu
- B1 · Chuyển động có tiền tố: chỉ đường, taxi, mang dẫn chở: 96/266 câu
- B1 · Mệnh lệnh, phủ định, giả định, что́бы: 77/222 câu
- Tổng 868 câu: Unit đầu khối 556, thi thử 45, máy đánh dấu 4, ngẫu nhiên 263.

Kết quả đọc mẫu: `docs/REVIEW-LOG.md`.
