# Vosk small-ru (Zipformer2)

Mô hình nhận dạng giọng nói tiếng Nga dùng cho tính năng thử nghiệm «Chấm phát âm» (chỉ tải khi người học bấm bật).

- Nguồn: https://huggingface.co/alphacep/vosk-model-small-ru (revision `4d68c4017bcfa44e2a79581f7933339e916a35da`),
  của Alpha Cephei (https://alphacephei.com/vosk), huấn luyện bằng k2-fsa/icefall.
- Giấy phép: Apache License 2.0 (theo model card), văn bản đầy đủ ở `LICENSE-Apache-2.0.txt`.
- Các file `encoder.int8.onnx`, `decoder.int8.onnx`, `joiner.int8.onnx`, `tokens.txt` giữ nguyên, không sửa đổi; tải lại và
  kiểm tra sha256 bằng `scripts/fetch-asr-model.sh`.
