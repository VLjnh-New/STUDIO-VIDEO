"""Sửa miệng trong đoạn quay cho khớp giọng mới (MuseTalk 1.5, giấy phép MIT), chạy bằng CPU.
python mieng.py clip.mp4 giong.wav ra.mp4      (chạy trong thư mục MuseTalk đã tải mô hình)"""
import sys, time, subprocess, os
import cv2, numpy as np, torch, mediapipe as mp
sys.path.insert(0, os.getcwd())
from musetalk.models.vae import VAE
from musetalk.models.unet import UNet, PositionalEncoding
from musetalk.utils.audio_processor import AudioProcessor
from transformers import WhisperModel
clip, wav, ra = sys.argv[1:4]; FPS = 30; t0 = time.time(); torch.set_grad_enabled(False); torch.set_num_threads(os.cpu_count())
c = cv2.VideoCapture(clip); F = []
while True:
    ok, f = c.read()
    if not ok: break
    F.append(f)
H, W = F[0].shape[:2]; OVAL = [234, 93, 132, 58, 172, 136, 150, 149, 176, 148, 152, 377, 400, 378, 379, 365, 397, 288, 361, 323, 454]
M = []
with mp.solutions.face_mesh.FaceMesh(static_image_mode=False, refine_landmarks=True, min_detection_confidence=.4) as fm:
    for f in F:
        r = fm.process(cv2.cvtColor(f, cv2.COLOR_BGR2RGB)); M.append(np.array([[p.x * W, p.y * H] for p in r.multi_face_landmarks[0].landmark[:468]]) if r.multi_face_landmarks else None)
assert sum(m is None for m in M) < 5, 'không thấy mặt'
for i, m in enumerate(M):
    if m is None: M[i] = next(x for x in M[i:] + M[:i][::-1] if x is not None)
M = np.array(M); k = 5; P = np.pad(M, ((k // 2, k // 2), (0, 0), (0, 0)), 'edge'); M = np.mean([P[i:i + len(M)] for i in range(k)], 0)  # làm êm điểm mốc
def hop(m):
    g = m[195]; j = m[OVAL]; d = j[:, 1].max() - g[1]; return [int(max(0, j[:, 0].min())), int(max(0, g[1] - d)), int(min(W, j[:, 0].max())), int(min(H, j[:, 1].max() + 10))]
B = [hop(m) for m in M]; print('khung hình', len(F), 'hộp mặt', B[0], flush=True)
vae = VAE('models/sd-vae'); unet = UNet('models/musetalkV15/musetalk.json', 'models/musetalkV15/unet.pth', device='cpu'); unet.model.eval(); pe = PositionalEncoding(384)
ap = AudioProcessor('models/whisper'); wh = WhisperModel.from_pretrained('models/whisper').eval(); ft, n = ap.get_audio_feature(wav); A = ap.get_whisper_chunk(ft, 'cpu', torch.float32, wh, n, fps=FPS); N = len(A); print('cần', N, 'khung', f'{time.time() - t0:.0f}s', flush=True)
idx = [i % (2 * len(F) - 2) for i in range(N)]; idx = [i if i < len(F) else 2 * len(F) - 2 - i for i in idx]
torch.manual_seed(1); L = {}
for i in sorted(set(idx)):
    x1, y1, x2, y2 = B[i]; L[i] = vae.get_latents_for_unet(cv2.resize(F[i][y1:y2, x1:x2], (256, 256), interpolation=cv2.INTER_LANCZOS4))
print('mã hoá mặt xong', f'{time.time() - t0:.0f}s', flush=True)
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', wav, '-c:v', 'libx264', '-crf', '12', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', ra], stdin=subprocess.PIPE)
for a in range(0, N, 4):
    q = range(a, min(N, a + 4)); z = unet.model(torch.cat([L[idx[i]] for i in q]), torch.tensor([0]), encoder_hidden_states=pe(A[list(q)])).sample; R = vae.decode_latents(z)
    for i, r in zip(q, R):
        j = idx[i]; x1, y1, x2, y2 = B[j]; f = F[j].copy(); r = cv2.resize(r, (x2 - x1, y2 - y1), interpolation=cv2.INTER_LANCZOS4)
        # chỉ thay nửa dưới khuôn mặt, viền mờ dần để không lộ vết ghép
        m = M[j]; k = np.zeros((H, W), np.float32); poly = np.concatenate([m[OVAL], [[m[454][0], m[195][1]], [m[234][0], m[195][1]]]]); tam = poly.mean(0); cv2.fillPoly(k, [((poly - tam) * [.92, .97] + tam).astype(np.int32)], 1); s = max(9, int((x2 - x1) * .07) | 1); k = cv2.GaussianBlur(k, (2 * s + 1, 2 * s + 1), 0)[y1:y2, x1:x2, None]
        o = f[y1:y2, x1:x2].astype(np.float32); f[y1:y2, x1:x2] = np.clip(o * (1 - k) + r.astype(np.float32) * k, 0, 255).astype(np.uint8); p.stdin.write(f.tobytes())
    if a % 40 == 0: print(a, f'{time.time() - t0:.0f}s', flush=True)
p.stdin.close(); assert p.wait() == 0; print('XONG', f'{time.time() - t0:.0f}s', flush=True)
