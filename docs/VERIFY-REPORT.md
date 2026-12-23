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

Chưa chạy (`scripts/verify/asr_check.py`).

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

Từ đầu mục một từ có audio: 955. File ứng viên đã kiểm: 0. **Đã thay giọng máy bằng bản thu người thật: 0 từ** (0 giọng nữ, 0 giọng nam; ưu tiên giọng nữ khi có).

Điều kiện nhận: giấy phép từng file là CC0 / CC BY / CC BY-SA; mục Wiktionary chứa file có đúng trọng âm của nội dung (không nhận file của từ đồng tự khác trọng âm); Whisper nghe đúng từ; dài 0,3–4 giây. Tác giả, giấy phép, nguồn của từng file: `content/audio/human.json` (mục `commons`) và trang «Giới thiệu & bản quyền».
