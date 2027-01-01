/* VSUB_PRO_VFX_V13_SMOOTH_720P */
// Pro V13 Smooth 720p Cinema Studio: Native 1280x720 16:9 Widescreen Camera & VFX + Silky 24fps Anti-Stutter (Zero 3fps BG Freeze, Zero cat=1 Pose Snap, Cubic Ease-In-Out Walk, True 3D Breathing Camera, 55ms Crisp Hitstop, Zero Scene-Edge Pop-In) + 20 Painted Worlds + Endless Ice/Robot Pack + Broadcast Subtitles
(function () {
  'use strict';
  if (window.__VSUB_PRO_VFX_V3__) return;
  window.__VSUB_PRO_VFX_V3__ = true;

  // =========================================================================
  // 0. PRELOAD 20 NỀN ANIME VẼ TAY CHẤT LƯỢNG CAO (../tong_tai/nen/*.jpg — 0% CHỮ TRUNG!)
  // =========================================================================
  const _VSUB_BG_FILES = [
    'nha_kho_hoang', 'ham_xe', 'cong_biet_thu_mua', 'biet_thu_trong',
    'phong_tong_tai', 'phong_hop', 'dao_quan', 'dai_dien',
    'san_hoang_cung', 'pho_co', 'nha_lao_co', 'ngu_hoa_vien',
    'phong_benh_vip', 'quan_ca_phe', 'le_duong', 'sanh_tiec',
    'cua_khach_san', 'hieu_thuoc_nam', 'khue_phong', 'phong_co_dau',
  ];
  const _VSUB_MAP_BG = {
    hem_toi:       { file: 'nha_kho_hoang',     tint: 'rgba(10,18,36,0.20)',  dark: 1 },
    ham_xe:        { file: 'ham_xe',            tint: 'rgba(8,16,32,0.16)',   dark: 1 },
    cong_biet_thu: { file: 'cong_biet_thu_mua', tint: 'rgba(10,18,36,0.16)',  dark: 1 },
    biet_thu:      { file: 'biet_thu_trong',    tint: 'rgba(20,16,12,0.05)',  dark: 0 },
    phong_hop_vip: { file: 'phong_tong_tai',    tint: 'rgba(10,16,32,0.12)',  dark: 1 },
    van_phong:     { file: 'phong_hop',         tint: 'rgba(18,28,44,0.05)',  dark: 0 },
    tien_canh:     { file: 'dao_quan',          tint: 'rgba(255,210,130,0.07)', dark: 0 },
    nui_tien:      { file: 'dao_quan',          tint: 'rgba(130,205,255,0.08)', dark: 0 },
    cung_hac_am:   { file: 'dai_dien',          tint: 'rgba(6,30,24,0.48)',   dark: 1 },
    cung_vua:      { file: 'dai_dien',          tint: 'rgba(40,18,8,0.08)',   dark: 0 },
    dau_truong:    { file: 'san_hoang_cung',    tint: 'rgba(48,22,8,0.16)',   dark: 0 },
    san_rong:      { file: 'san_hoang_cung',    tint: 'rgba(20,14,10,0.05)',  dark: 0 },
    pho_co:        { file: 'pho_co',            tint: 'rgba(22,12,18,0.08)',  dark: 0 },
    huyet_nguc:    { file: 'nha_lao_co',        tint: 'rgba(76,8,16,0.48)',   dark: 1 },
    bi_canh:       { file: 'nha_lao_co',        tint: 'rgba(8,38,46,0.40)',   dark: 1 },
    hoa_vien:      { file: 'ngu_hoa_vien',      tint: 'rgba(255,220,160,0.05)', dark: 0 },
    benh_vien_ma:  { file: 'phong_benh_vip',    tint: 'rgba(4,34,26,0.56)',   dark: 1 },
    phong_benh:    { file: 'phong_benh_vip',    tint: 'rgba(20,36,48,0.04)',  dark: 0 },
    quan_ca_phe:   { file: 'quan_ca_phe',       tint: 'rgba(32,20,10,0.06)',  dark: 0 },
    le_duong:      { file: 'le_duong',          tint: 'rgba(255,235,200,0.05)', dark: 0 },
    sanh_tiec:     { file: 'sanh_tiec',         tint: 'rgba(42,28,12,0.06)',  dark: 0 },
    khach_san:     { file: 'cua_khach_san',     tint: 'rgba(18,14,24,0.08)',  dark: 1 },
    hieu_thuoc:    { file: 'hieu_thuoc_nam',    tint: 'rgba(32,20,10,0.06)',  dark: 0 },
    khue_phong:    { file: 'khue_phong',        tint: 'rgba(30,18,12,0.06)',  dark: 0 },
    phong_co_dau:  { file: 'phong_co_dau',      tint: 'rgba(255,230,220,0.05)', dark: 0 },
  };
  const _VSUB_BG_IMGS = {};
  let _VSUB_BG_PROMISE = null;
  function _preloadPaintedBgs() {
    if (_VSUB_BG_PROMISE) return _VSUB_BG_PROMISE;
    if (typeof Image === 'undefined') {
      _VSUB_BG_PROMISE = Promise.resolve();
      return _VSUB_BG_PROMISE;
    }
    const jobs = _VSUB_BG_FILES.map(key => new Promise(resolve => {
      try {
        const img = new Image();
        let done = false;
        const fin = () => { if (!done) { done = true; resolve(); } };
        img.onload = fin;
        img.onerror = fin;
        img.src = '../tong_tai/nen/' + key + '.jpg';
        _VSUB_BG_IMGS[key] = img;
        setTimeout(fin, 3200);
      } catch (_) {
        resolve();
      }
    }));
    _VSUB_BG_PROMISE = Promise.all(jobs);
    return _VSUB_BG_PROMISE;
  }
  _preloadPaintedBgs();
  window.__vsubReady = _preloadPaintedBgs;
  window.__VSUB_CUR_VFX = null;
  window.__VSUB_EYE_GLOW = null;
  window.__VSUB_SILHOUETTE = false;

  function darkenHex(hex, factor) {
    const h = String(hex || '').replace('#', '');
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return '#181c28';
    const f = typeof factor === 'number' ? factor : 0.48;
    const r = Math.max(0, Math.min(255, Math.round(parseInt(h.slice(0, 2), 16) * f)));
    const g = Math.max(0, Math.min(255, Math.round(parseInt(h.slice(2, 4), 16) * f)));
    const b = Math.max(0, Math.min(255, Math.round(parseInt(h.slice(4, 6), 16) * f)));
    return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
  }

  function hexToRgbStr(hex) {
    const h = String(hex || '').replace('#', '');
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return '56,189,248';
    return parseInt(h.slice(0, 2), 16) + ',' + parseInt(h.slice(2, 4), 16) + ',' + parseInt(h.slice(4, 6), 16);
  }

  const TAG_CLEAN_RE = /\[\s*(?:vui|buồn|giận|ngạc nhiên|dịu dàng|bình thường|cười|thở dài|hắng giọng|hành động|hanh dong|skill\s*:[^\]]*)\s*\]/gi;
  const SKILL_RE = /\[\s*skill\s*:\s*([^\]]+)\]/gi;

  function cleanSubtitleText(s) {
    return String(s || '').replace(TAG_CLEAN_RE, '').replace(/\s{2,}/g, ' ').trim();
  }

  function normSkillKey(raw) {
    const t = String(raw || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
    if (/tai tao|hoi phuc|te bao|bat tu|tai sinh|regen|dna|huyet thanh|thuoc tai tao/.test(t)) return 'tai_tao';
    if (/phao robot|robot ban|ten lua|laser robot|mecha|hoa luc|oanh kich/.test(t)) return 'phao_robot';
    if (/doi chuong|clash|va cham|beam clash|doi dau/.test(t)) return 'doi_chuong';
    if (/lien hoan|judgement|cat khong gian|van kiem|chem lien/.test(t)) return 'lien_hoan_tram';
    if (/lanh dia|domain|ket gioi|trien khai|khong gian rieng/.test(t)) return 'lanh_dia';
    if (/sam|set|dien|thor|lightning|thunder|loi/.test(t)) return 'sam_set';
    if (/lua|rong|chay|hoa|fire|flame|dragon/.test(t)) return 'lua_rong';
    if (/kiem|chem|dao|slash|sword|blade|tram/.test(t)) return 'kiem_khi';
    if (/hao quang|khi|aura|bien hinh|suc manh|power|saiyan|boc phat/.test(t)) return 'hao_quang';
    if (/nang luong|plasma|tia|beam|chua|laser|kame|doom/.test(t)) return 'nang_luong';
    if (/ma phap|phep|vong tron|magic|arcane|strange|rune/.test(t)) return 'ma_phap';
    if (/bang|tuyet|dong|ice|frost/.test(t)) return 'bang_gia';
    if (/bong toi|hac am|am anh|void|shadow|dark/.test(t)) return 'bong_toi';
    if (/no|vu no|chan dong|explosion|boom|huy diet|doomsday/.test(t)) return 'vu_no';
    if (/toc do|lao|luot|speed|dash|flash|dich chuyen/.test(t)) return 'toc_do';
    if (/khien|giap|chan|shield|barrier|do don/.test(t)) return 'khien';
    if (/sao bang|vu tru|thien thach|meteor|cosmic|da vu tru/.test(t)) return 'sao_bang';
    return 'hao_quang';
  }

  function autoDetectSkillFromLine(raw) {
    const m = SKILL_RE.exec(String(raw || ''));
    SKILL_RE.lastIndex = 0;
    if (m && m[1]) return { key: normSkillKey(m[1]), label: m[1].trim(), explicit: true };
    const t = String(raw || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
    if (/(tai tao|hoi phuc|1 te bao|mot te bao|bat tu|tai sinh|thuoc tai tao|huyet thanh)/.test(t)) return { key: 'tai_tao', label: '', explicit: false };
    if (/(phao robot|dan laser|ten lua robot|mecha|chien binh robot khai hoa|hoa luc)/.test(t)) return { key: 'phao_robot', label: '', explicit: false };
    if (/(doi chuong|hai luong|va cham)/.test(t)) return { key: 'doi_chuong', label: '', explicit: false };
    if (/(lien hoan|tram lien|hang tram nhat)/.test(t)) return { key: 'lien_hoan_tram', label: '', explicit: false };
    if (/(lanh dia|ket gioi|thau tom khong gian)/.test(t)) return { key: 'lanh_dia', label: '', explicit: false };
    if (/(sam set|tia set|giat dien|loi dinh)/.test(t)) return { key: 'sam_set', label: '', explicit: false };
    if (/(lua rong|bung chay|bien lua|hoa diem)/.test(t)) return { key: 'lua_rong', label: '', explicit: false };
    if (/(kiem khi|nhat chem|vung kiem|tram)/.test(t)) return { key: 'kiem_khi', label: '', explicit: false };
    if (/(doctor doom|doom|doomsday|phan dien|hac am|bong toi|am anh)/.test(t)) return { key: 'bong_toi', label: '', explicit: false };
    if (/(no tung|chan dong|huy diet|sup do|tan the)/.test(t)) return { key: 'vu_no', label: '', explicit: false };
    if (/(da vu tru|vu tru|khong gian|hanh tinh|thien ha)/.test(t)) return { key: 'sao_bang', label: '', explicit: false };
    if (/(ma phap|phep thuat|phu phep|chuyen dich)/.test(t)) return { key: 'ma_phap', label: '', explicit: false };
    if (/(lao toi|toc do|chop mat|ap sat)/.test(t)) return { key: 'toc_do', label: '', explicit: false };
    if (/(ky xao|hoanh trang|man nhan|bung no|suc manh|chien dau|avengers|sieu anh hung)/.test(t)) return { key: 'hao_quang', label: '', explicit: false };
    return null;
  }

  // === HỌC ĐƯỜNG NO-MAGIC: chỉ hành động vật lý đấm/né/đỡ/chạy/bước tới ===
  let _VSUB_NO_MAGIC = false;
  function _normVi(t) {
    return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  }
  function detectSchoolNoMagic(rawText) {
    const raw = String(rawText || '');
    if (/#\s*VSUB_NO_MAGIC\s*:/i.test(raw)) return true;
    const low = raw.toLowerCase();
    const school = /(cổng trường|sân trường|học sinh|lớp học|lớp trưởng|giám thị|hẻm sau trường|bụi phố|quán nước trước cổng|cặp sách|học đường)/.test(low);
    const magic = /(avengers|doctor doom|tu tiên|pháp sư|ma vương|siêu anh hùng|đa vũ trụ|kiếm sĩ|chiến trường đổ nát|cung điện hắc ám|cyberpunk|băng giá|chiến binh robot|tái tạo tế bào|bất tử|hầm trú ẩn)/.test(low);
    return school && !magic;
  }
  function detectPhysicalAction(raw) {
    const t = _normVi(String(raw || '').replace(/\|/g, ' '));
    if (/(phong lon|thanh kiem|rut kiem|vung kiem|cay gay|vung gay|go gay|hung khi|bo hung khi)/.test(t)) return 'weapon';
    if (/(ne sang|nghieng nguoi ne|ne don|tranh don|lach nguoi|chi do, gat|do, gat va ne|gat va ne)/.test(t)) return 'dodge';
    if (/(khoa.*co tay|do don|chan don|chup lay co ao|ghe sat tai|om co tay|gat tay|buong tay|dung lai|chan lai)/.test(t)) return 'block';
    if (/(lao toi|lao vao|xong vao|vung nam dam|tung nam dam|dam thang|dam vao mat|danh nhau|xong vao het|gio nam dam|tum co ao|dam nua)/.test(t)) return 'punch';
    if (/(lui lai|lui ve|buoc lui)/.test(t)) return 'retreat';
    if (/(buoc vao|buoc ra|di vao|tien vao|chay toi|duoi theo|buoc toi|den gan|dua cho|gio cao|chi tay len|dung bat day|rut lui|khuat han|buoc thang|chay tu|nhay len xe|phong vut|di bo|khoac ao buoc)/.test(t)) return 'walk';
    return null;
  }

  // =========================================================================
  // 1. ĐĂNG KÝ 8 ĐỘNG TÁC CHIẾN ĐẤU 3D THẬT VÀO CUCHI & CU_KHAC (dien_vien.js)
  // =========================================================================
  try {
    if (typeof CUCHI === 'object') {
      const S = Math.sin, C = Math.cos;
      // Tung chưởng / Bắn năng lượng: hai tay đẩy mạnh về trước + người lao tới + rung áp lực
      CUCHI['tung chiêu'] = (u) => {
        const k = Math.min(1, u * 4.5), vib = S(u * 38) * 0.015;
        return {
          T: [-0.14 + vib, 0.42 + vib, 0.44 + k * 0.14, -0.7, -0.5, -0.2],
          P: [0.14 - vib, 0.42 - vib, 0.44 + k * 0.14, 0.7, -0.5, -0.2],
          than: [0.18 * k, S(u * 12) * 0.04, 0],
          dau: [-0.08 * k, 0, 0],
          hong: 0.62
        };
      };
      // Vung kiếm / Chém uy lực: tay phải quét chéo góc rộng + xoay hông vai cực mượt
      CUCHI['vung kiếm'] = (u) => {
        const sw = S(u * 7.5), cw = C(u * 7.5);
        return {
          P: [0.32 * cw, 0.48 + 0.22 * sw, 0.36 + 0.16 * Math.abs(sw), 0.9, -0.4, -0.1],
          T: [-0.26, 0.26, 0.20, -0.9, -0.5, -0.2],
          than: [0.14, -0.34 * cw, 0.08 * sw],
          dau: [0.04, 0.18 * cw, 0],
          hong: 0.61
        };
      };
      // Liên hoàn đấm / Cận chiến tốc độ cao
      CUCHI['đấm'] = (u) => {
        const ph = S(u * 13);
        const rOut = Math.max(0, ph), lOut = Math.max(0, -ph);
        return {
          P: [0.18, 0.42 + rOut * 0.06, 0.22 + rOut * 0.34, 0.8, -0.5, -0.1],
          T: [-0.18, 0.42 + lOut * 0.06, 0.22 + lOut * 0.34, -0.8, -0.5, -0.1],
          than: [0.16, ph * 0.28, -ph * 0.06],
          hong: 0.60
        };
      };
      // Bay lơ lửng kiểu Doctor Doom / Gojo / Thần linh
      CUCHI['bay lên'] = (u) => ({
        y: 0.34 + 0.09 * S(u * 3.2),
        T: [-0.34, 0.44 + 0.04 * S(u * 3), 0.24, -0.95, -0.3, -0.1],
        P: [0.34, 0.44 + 0.04 * S(u * 3 + 1), 0.24, 0.95, -0.3, -0.1],
        than: [-0.08, 0.06 * S(u * 1.8), 0],
        dau: [0.06, 0, 0],
        hong: 0.68
      });
      // Tụ khí / Gồng bộc phát hào quang
      CUCHI['tụ khí'] = (u) => {
        const burst = u > 0.7 ? 1 : 0, vib = S(u * 42) * 0.014;
        return {
          T: [burst ? -0.36 : -0.14 + vib, burst ? 0.48 : 0.32, burst ? 0.22 : 0.30, -0.9, -0.4, -0.1],
          P: [burst ? 0.36 : 0.14 - vib, burst ? 0.48 : 0.32, burst ? 0.22 : 0.30, 0.9, -0.4, -0.1],
          than: [burst ? -0.14 : 0.20, 0, 0],
          dau: [burst ? -0.22 : 0.14, 0, 0],
          hong: burst ? 0.68 : 0.56,
          y: burst ? 0.16 : 0
        };
      };
      // Đỡ đòn / Dựng khiên
      CUCHI['đỡ đòn'] = (u) => ({
        T: [-0.05, 0.48, 0.36, -0.6, -0.6, 0.1],
        P: [0.05, 0.50, 0.38, 0.6, -0.6, 0.1],
        than: [-0.08, -0.18, 0],
        hong: 0.60
      });
      // Bị đánh bật lùi
      CUCHI['bị đánh'] = (u) => {
        const r = Math.exp(-u * 2.5);
        return {
          T: [-0.36, 0.48, 0.10, -0.9, -0.2, 0.2],
          P: [0.36, 0.52, 0.08, 0.9, -0.2, 0.2],
          than: [-0.32 * r - 0.08, 0.16 * r, -0.12 * r],
          dau: [-0.24 * r, 0.15 * r, 0],
          hz: -0.26 * r,
          hong: 0.60
        };
      };
      // Né đòn học đường: nghiêng người lách sang một bên + bước né (không phép)
      CUCHI['né đòn'] = (u) => {
        const k = Math.sin(Math.min(1, u) * Math.PI);
        return {
          T: [-0.30, 0.40, 0.22, -0.8, -0.5, -0.1],
          P: [0.26, 0.44, 0.28, 0.8, -0.5, -0.1],
          than: [0.10 * k, -0.22 * k, -0.30 * k],
          dau: [0.06 * k, -0.20 * k, -0.18 * k],
          hz: 0.10 * k,
          hong: 0.58
        };
      };
      // Kết ấn / Triệu hồi Lãnh Địa / Ma Pháp
      CUCHI['triệu hồi'] = (u) => {
        const lift = Math.min(1, u * 1.8);
        return {
          T: [-0.06, 0.42 + lift * 0.18, 0.36, -0.7, -0.5, 0],
          P: [0.06, 0.42 + lift * 0.18, 0.36, 0.7, -0.5, 0],
          than: [-0.05 * lift, 0, 0],
          dau: [-0.10 * lift, 0, 0],
          y: 0.10 * lift,
          phep: 1
        };
      };
      if (typeof CU_KHAC === 'object') {
        CU_KHAC['tung chiêu'] = ['bắn chưởng', 'tung skill', 'ra đòn', 'phóng năng lượng', 'đối chưởng'];
        CU_KHAC['vung kiếm'] = ['chém', 'rút kiếm', 'kiếm khí', 'liên hoàn trảm', 'tấn công'];
        CU_KHAC['đấm'] = ['đấm nhau', 'đánh nhau', 'giao chiến', 'cận chiến', 'lao vào đánh', 'vung nắm đấm', 'tung nắm đấm', 'lao tới', 'xông vào', 'đấm thẳng'];
        CU_KHAC['né đòn'] = ['né sang', 'né đòn', 'nghiêng người né', 'tránh đòn', 'lách người', 'lùi lại hai bước'];
        CU_KHAC['bay lên'] = ['lơ lửng', 'bay', 'giáng lâm', 'đáp xuống'];
        CU_KHAC['tụ khí'] = ['gồng sức', 'bộc phát', 'hào quang', 'biến hình', 'nổi giận'];
        CU_KHAC['đỡ đòn'] = ['dựng khiên', 'phòng thủ', 'chặn đòn', 'chỉ đỡ', 'đỡ, gạt', 'gạt và né', 'khóa cổ tay', 'khóa nhẹ cổ tay'];
        CU_KHAC['bị đánh'] = ['trúng đòn', 'văng ra', 'bật lùi', 'gục'];
        CU_KHAC['triệu hồi'] = ['kết ấn', 'lãnh địa', 'triển khai', 'ma pháp'];
      }
    }
  } catch (e) {
    console.warn('[vsub_pro_vfx] CUCHI warn:', e);
  }

  // =========================================================================
  // 2. ĐĂNG KÝ 18 NHÂN VẬT 3D KHO MỞ RỘNG (tự định nghĩa V() độc lập, KHÔNG phụ thuộc block-scope trong vai.js!)
  // =========================================================================
  try {
    if (typeof VAI === 'object') {
      const _defDa = ['#fac299', '#b87075'];
      const _defDen = ['#281d24', '#110d18'];
      const V = (id, ten, goi, o) => {
        VAI[id] = {
          ...(VAI[id] || {}),
          id, ten, goi,
          da: _defDa,
          toc_: _defDen,
          co: ['#d8dcdc', '#8a929e'],
          giay: ['#4a4458', '#221e2b'],
          quan: ['#3a3f5a', '#1b1e30'],
          ...o
        };
      };
      V('doom', 'Doctor Doom', [
        'doctor doom', 'doom', 'phan dien', 'phản diện', 'ac nhan', 'ác nhân',
        'ma vuong', 'ma vương', 'chua te', 'chúa tể', 'bong toi', 'bóng tối',
        'thanos', 'loki', 'trùm cuối', 'trum cuoi', 'đại phản diện', 'robert downey', 'sukuna'
      ], {
        toc: 4, bang: 0, taydai: 1,
        toc_: ['#12261c', '#07120c'],
        da: ['#b8c2c8', '#526068'],
        ao: ['#0f5434', '#072a1a'],
        aoK: 'giap_doom',
        vay: 0.44,
        quan: ['#1d262b', '#0d1216'],
        giay: ['#2a343b', '#12181c'],
        giong: 'Thanh Bình',
        sc: 1.10,
        mat: { mep: '#223028' }
      });

      V('ironman', 'Siêu anh hùng', [
        'iron man', 'nguoi sat', 'người sắt', 'sieu anh hung', 'siêu anh hùng',
        'avenger', 'avengers', 'anh hung', 'anh hùng', 'marvel', 'chien giap', 'chiến giáp',
        'captain', 'spider', 'hero', 'tony'
      ], {
        toc: 0, taydai: 1,
        toc_: ['#2b1d18', '#140c0a'],
        ao: ['#b81d24', '#6b0f14'],
        aoK: 'giap_hero',
        quan: ['#8f1820', '#4a0c10'],
        giay: ['#d4a438', '#7a5a18'],
        giong: 'Hải Đăng',
        sc: 1.06
      });

      V('than_sam', 'Chiến binh Thần Sấm', [
        'than sam', 'thần sấm', 'thor', 'chien binh', 'chiến binh', 'dung si', 'dũng sĩ',
        'ky si', 'kỵ sĩ', 'tuong quan', 'tướng quân'
      ], {
        toc: 2, taydai: 1,
        toc_: ['#d8b25a', '#7c5d20'],
        ao: ['#252c3d', '#111520'],
        aoK: 'giap_sam',
        vay: 0.34,
        quan: ['#1a1f2e', '#0c0f18'],
        giay: ['#3a2a20', '#1c120d'],
        giong: 'Phạm Tuyên',
        sc: 1.09
      });

      V('tu_tien', 'Kiếm sĩ Tu Tiên', [
        'tu tien', 'tu tiên', 'kiem si', 'kiếm sĩ', 'dai hiep', 'đại hiệp',
        'tien de', 'tiên đế', 'tong chu', 'tông chủ', 'tu si', 'tu sĩ', 'hiep khach', 'hiệp khách', 'gojo', 'jinwoo'
      ], {
        toc: 2, taydai: 1,
        toc_: ['#181c2e', '#0a0c18'],
        ao: ['#e8f2ff', '#8fb4dc'],
        aoK: 'ao_tien',
        vay: 0.44,
        quan: ['#263a5c', '#121d33'],
        giay: ['#2a3c5c', '#141e30'],
        giong: 'Quốc Tuấn',
        sc: 1.05
      });

      V('sat_thu', 'Sát thủ Bóng Đêm', [
        'sat thu', 'sát thủ', 'ninja', 'bong dem', 'bóng đêm', 'thich khach', 'thích khách', 'batman', 'shadow'
      ], {
        toc: 0, taydai: 1,
        toc_: ['#14161e', '#07080d'],
        ao: ['#1b1e29', '#0b0d14'],
        aoK: 'sat_thu',
        vay: 0.26,
        quan: ['#141722', '#080a10'],
        giay: ['#1f2430', '#0c0e14'],
        giong: 'Xuân Vĩnh',
        sc: 1.04
      });

      V('phap_su', 'Pháp sư Tối Thượng', [
        'phap su', 'pháp sư', 'doctor strange', 'strange', 'ma phap', 'ma pháp', 'phu thuy', 'phù thủy'
      ], {
        toc: 0, taydai: 1,
        toc_: ['#2c2838', '#14121c'],
        ao: ['#1f3a75', '#0e1d40'],
        aoK: 'phap_su',
        vay: 0.42,
        quan: ['#192544', '#0b1124'],
        giay: ['#3a261e', '#1a100c'],
        giong: 'Thiền Tâm Đức',
        sc: 1.05,
        mat: { mep: '#221c28' }
      });

      V('nu_chien_binh', 'Nữ Chiến Binh', [
        'nu chien binh', 'nữ chiến binh', 'nu anh hung', 'nữ anh hùng', 'tien nu', 'tiên nữ',
        'nu sat thu', 'nữ sát thủ', 'wanda', 'scarlet', 'black widow', 'nu chinh', 'nữ chính'
      ], {
        toc: 2, nu: 1, taydai: 1,
        toc_: ['#7a1f2b', '#380c12'],
        ao: ['#22273a', '#10131f'],
        aoK: 'giap_nu',
        vay: 0.28,
        quan: ['#181c2c', '#0b0d16'],
        giay: ['#b8283a', '#5a101a'],
        giong: 'Trúc Ly',
        sc: 0.96,
        mat: { nu: 1 }
      });

      V('cyborg', 'Cyborg Tương Lai', [
        'cyborg', 'robot', 'nguoi may', 'người máy', 'cyberpunk', 'ai', 'tuong lai', 'tương lai'
      ], {
        toc: 0, taydai: 1,
        toc_: ['#28d8f0', '#0c5c70'],
        da: ['#cfd9e2', '#6e7e8c'],
        ao: ['#1d2838', '#0d131c'],
        aoK: 'cyborg',
        quan: ['#16202e', '#0a0f18'],
        giay: ['#243447', '#101822'],
        giong: 'Minh Đức',
        sc: 1.06
      });

      // === +10 NHÂN VẬT KHO 3D MỞ RỘNG (Tận Thế, Tu Tiên Ma Tôn, Học Đường, Tổng Tài, Công An, Linh Dị) ===
      V('linh_tan_the', 'Chiến Binh Tận Thế', [
        'tan the', 'tận thế', 'sinh ton', 'sinh tồn', 'linh tan the', 'thợ săn zombie', 'tho san', 'chien binh tan the', 'survivor', 'biet doi'
      ], {
        toc: 0, taydai: 1,
        toc_: ['#262320', '#110f0d'],
        ao: ['#4a4235', '#242018'],
        aoK: 'tan_the',
        vay: 0.24,
        quan: ['#2e2a24', '#161411'],
        giay: ['#211c17', '#0e0b09'],
        giong: 'Hải Đăng',
        sc: 1.07
      });

      V('zombie_boss', 'Chúa Tể Xác Sống', [
        'zombie', 'xac song', 'xác sống', 'tang thi', 'tang thi vuong', 'tang thi chua', 'quai vat', 'quái vật', 'bien di', 'biến dị', 'quai di'
      ], {
        toc: 4, taydai: 1,
        toc_: ['#1b291e', '#0a120c'],
        da: ['#7da37e', '#3a543c'],
        ao: ['#2c222e', '#140f16'],
        aoK: 'zombie_boss',
        quan: ['#1f1c24', '#0e0c12'],
        giay: ['#1b181f', '#0a080d'],
        giong: 'Thanh Bình',
        sc: 1.12,
        mat: { mep: '#3b1525' }
      });

      V('ma_ton', 'Ma Tôn Huyết Ảnh', [
        'ma ton', 'ma tôn', 'huyet ma', 'huyết ma', 'ma dao', 'ma đạo', 'yeu vuong', 'yêu vương', 'huyet de', 'huyết đế', 'ta tu'
      ], {
        toc: 2, taydai: 1,
        toc_: ['#e2e8f0', '#64748b'],
        ao: ['#2b0d14', '#120508'],
        aoK: 'ma_ton',
        vay: 0.46,
        quan: ['#1c090e', '#0a0305'],
        giay: ['#291015', '#100507'],
        giong: 'Phạm Tuyên',
        sc: 1.09
      });

      V('tien_nu', 'Tiên Nữ Thánh Tông', [
        'tien nu', 'tiên nữ', 'thanh nu', 'thánh nữ', 'nu tu tien', 'nữ tu tiên', 'su ty', 'sư tỷ', 'su muoi', 'sư muội', 'ngoc nu'
      ], {
        toc: 2, nu: 1, taydai: 1,
        toc_: ['#1a2038', '#0a0d1a'],
        ao: ['#e0f7f4', '#7cc7be'],
        aoK: 'tien_nu',
        vay: 0.50,
        quan: ['#bae6fd', '#60a5fa'],
        giay: ['#f1f5f9', '#94a3b8'],
        giong: 'Ngọc Huyền',
        sc: 0.96,
        mat: { nu: 1 }
      });

      V('tong_tai', 'Tổng Tài Hào Môn', [
        'tong tai', 'tổng tài', 'chu tich', 'chủ tịch', 'giam doc', 'giám đốc', 'hao mon', 'hào môn', 'dai gia', 'đại gia', 'ceo', 'doanh nhan'
      ], {
        toc: 0, taydai: 1,
        toc_: ['#18181b', '#09090b'],
        ao: ['#14161f', '#07080c'],
        aoK: 'vest_vip',
        quan: ['#11131a', '#050608'],
        giay: ['#1f1c18', '#0c0a08'],
        giong: 'Minh Đức',
        sc: 1.07
      });

      V('nu_tong_tai', 'Nữ Tổng Tài / Tiểu Thư', [
        'nu tong tai', 'nữ tổng tài', 'tieu thu', 'tiểu thư', 'thien kim', 'thiên kim', 'nu giam doc', 'phu nhan', 'phú nhân'
      ], {
        toc: 2, nu: 1, taydai: 1,
        toc_: ['#3b1f18', '#1a0c08'],
        ao: ['#f8fafc', '#cbd5e1'],
        aoK: 'nu_vip',
        vay: 0.30,
        quan: ['#1e293b', '#0f172a'],
        giay: ['#991b1b', '#450a0a'],
        giong: 'Quỳnh Anh',
        sc: 0.96,
        mat: { nu: 1 }
      });

      V('nam_hoc_sinh', 'Nam Học Sinh Học Đường', [
        'hoc sinh nam', 'học sinh nam', 'nam sinh', 'hoc sinh moi', 'học sinh mới', 'hoc sinh chuyen truong', 'cao thu hoc duong', 'hoc duong'
      ], {
        toc: 0, taydai: 1,
        toc_: ['#1c1917', '#0c0a09'],
        ao: ['#f8fafc', '#cbd5e1'],
        aoK: 'hoc_sinh_nam',
        quan: ['#1e293b', '#0f172a'],
        giay: ['#f1f5f9', '#64748b'],
        giong: 'Quốc Tuấn',
        sc: 1.02
      });

      V('nu_hoc_sinh', 'Nữ Lớp Trưởng Học Đường', [
        'lop truong', 'lớp trưởng', 'nu sinh', 'nữ sinh', 'hoc sinh nu', 'học sinh nữ', 'ban nu hoc duong'
      ], {
        toc: 2, nu: 1, taydai: 1,
        toc_: ['#271c19', '#100a08'],
        ao: ['#f8fafc', '#cbd5e1'],
        aoK: 'hoc_sinh_nu',
        vay: 0.30,
        quan: ['#1e3a5f', '#0f1d33'],
        giay: ['#292524', '#100e0d'],
        giong: 'Trúc Ly',
        sc: 0.95,
        mat: { nu: 1 }
      });

      V('cong_an', 'Công An / Đặc Nhiệm', [
        'cong an', 'công an', 'canh sat', 'cảnh sát', 'dac nhiem', 'đặc nhiệm', 'quan doi', 'quân đội', 'thanh tra', 'doi truong'
      ], {
        toc: 0, taydai: 1,
        toc_: ['#18181b', '#09090b'],
        ao: ['#2d4a36', '#16261b'],
        aoK: 'cong_an',
        quan: ['#243b2b', '#101d14'],
        giay: ['#18181b', '#09090b'],
        giong: 'Xuân Vĩnh',
        sc: 1.07
      });

      V('tu_seo', 'Tú Sẹo Boy Phố', [
        'tu seo', 'tú sẹo', 'boy pho', 'boy phố', 'hoc sinh lop tren', 'học sinh lớp trên'
      ], {
        toc: 0, taydai: 1,
        toc_: ['#7f1d1d', '#1c0a0a'],
        ao: ['#6b7280', '#374151'],
        aoK: 'so_mi',
        quan: ['#1f2937', '#0b0f16'],
        giay: ['#f1f5f9', '#64748b'],
        giong: 'Adam bựa',
        sc: 1.04
      });

      V('dai_ca_rau', 'Đại Ca Râu Bụi Phố', [
        'dai ca rau', 'đại ca râu', 'dai ca bui pho', 'đại ca bụi phố', 'ke cam dau', 'kẻ cầm đầu'
      ], {
        toc: 2, taydai: 1,
        toc_: ['#17130f', '#090604'],
        ao: ['#17181c', '#07080a'],
        aoK: 'so_mi',
        quan: ['#111318', '#050608'],
        giay: ['#1f1c18', '#0c0a08'],
        giong: 'Thanh Bình',
        sc: 1.12,
        bung: 0.10
      });

      V('chi_hang', 'Chị Hằng Chủ Quán Nước', [
        'chi hang', 'chị hằng', 'chi chu quan nuoc', 'chị chủ quán nước', 'chu quan nuoc', 'chủ quán nước'
      ], {
        toc: 2, nu: 1, taydai: 1,
        toc_: ['#3a2417', '#1a0f08'],
        ao: ['#f97316', '#c2410c'],
        aoK: 'hoa',
        quan: ['#312e4a', '#17142b'],
        giay: ['#f1f5f9', '#64748b'],
        giong: 'Mai Anh',
        sc: 0.97,
        mat: { nu: 1 }
      });

      V('thay_dung', 'Thầy Dũng Giám Thị', [
        'thay dung', 'thầy dũng', 'thay giam thi', 'thầy giám thị', 'giam thi', 'giám thị'
      ], {
        toc: 6, taydai: 1,
        toc_: ['#8a8f98', '#4b5563'],
        ao: ['#bfdbfe', '#7aa7d9'],
        aoK: 'vest',
        quan: ['#374151', '#171d29'],
        giay: ['#1f1c18', '#0c0a08'],
        giong: 'Thiền Tâm Đức',
        sc: 1.03,
        mat: { kinh: 1 }
      });

      V('binh_hoc_sinh', 'Bình Học Sinh Nhỏ Con', [
        'hoc sinh nho con', 'học sinh nhỏ con', 'nam sinh nho con', 'nam sinh nhỏ con'
      ], {
        toc: 5, taydai: 1,
        toc_: ['#4a3220', '#241407'],
        ao: ['#f8fafc', '#cbd5e1'],
        aoK: 'hoc_sinh_nam',
        quan: ['#5b6b7a', '#2c3947'],
        giay: ['#f1f5f9', '#64748b'],
        giong: 'Minh Đức',
        sc: 0.92,
        mat: { kinh: 1 }
      });

      V('dao_si', 'Đạo Sĩ Trừ Tà Linh Dị', [
        'dao si', 'đạo sĩ', 'thay phap', 'thầy pháp', 'tru ta', 'trừ tà', 'linh di', 'linh dị', 'phong thuy', 'am duong su', 'âm dương sư'
      ], {
        toc: 2, taydai: 1,
        toc_: ['#1f2937', '#0a0f18'],
        ao: ['#d97706', '#78350f'],
        aoK: 'dao_si',
        vay: 0.44,
        quan: ['#1f2937', '#0f172a'],
        giay: ['#292524', '#12100e'],
        giong: 'Thiền Tâm Đức',
        sc: 1.05
      });

      // === +6 NHÂN VẬT 3D SINH TỒN BĂNG GIÁ / KHOA HỌC / CHIẾN BINH ROBOT / BẤT TỬ TÁI TẠO ===
      V('nha_khoa_hoc_bang', 'Nhà Khoa Học Sinh Tồn Băng Giá', [
        'nguoi song sot', 'người sống sót', 'nha khoa hoc', 'nhà khoa học', 'ky su', 'kỹ sư',
        'bac si sinh hoc', 'bác sĩ sinh học', 'tho san bang', 'thợ săn băng', 'nha nghien cuu', 'nhà nghiên cứu'
      ], {
        toc: 0, taydai: 1,
        toc_: ['#1e293b', '#0b1120'],
        ao: ['#e2e8f0', '#64748b'],
        aoK: 'ao_bang_sinh_ton',
        vay: 0.26,
        quan: ['#1e293b', '#0f172a'],
        giay: ['#334155', '#0f172a'],
        giong: 'Hải Đăng',
        sc: 1.05,
        mat: { kinh: 1 }
      });

      V('lao_khoa_hoc', 'Lão Khoa Học Gia (Tuổi Già Trước Tái Sinh)', [
        'nha khoa hoc gia', 'nhà khoa học già', 'ong lao khoa hoc', 'ông lão khoa học',
        'lao tien si', 'lão tiến sĩ', 've gia', 'về già', 'tuoi gia', 'tuổi già', 'bac hoc gia'
      ], {
        toc: 6, taydai: 1,
        toc_: ['#e2e8f0', '#94a3b8'],
        ao: ['#cbd5e1', '#64748b'],
        aoK: 'ao_lab_gia',
        vay: 0.34,
        quan: ['#1e293b', '#0f172a'],
        giay: ['#1f2937', '#090d16'],
        giong: 'Thiền Tâm Đức',
        sc: 1.02,
        mat: { gia: 1, kinh: 1 }
      });

      V('bat_tu_tai_sinh', 'Thể Bất Tử Tái Tạo Tế Bào', [
        'bat tu', 'bất tử', 'the bat tu', 'thể bất tử', 'tai sinh', 'tái sinh',
        'tai tao', 'tái tạo', 'sieu nhan sinh hoc', 'te bao hoan my', 'huyet thanh bat tu'
      ], {
        toc: 2, taydai: 1,
        toc_: ['#0f172a', '#020617'],
        ao: ['#0f292e', '#051418'],
        aoK: 'giap_bat_tu',
        vay: 0.32,
        quan: ['#0f1d24', '#050b10'],
        giay: ['#14b8a6', '#0f524c'],
        giong: 'Quốc Tuấn',
        sc: 1.07
      });

      V('chien_binh_robot', 'Chiến Binh Robot Băng Giá', [
        'chien binh robot', 'chiến binh robot', 'robot chien dau', 'robot chiến đấu',
        'nguoi may chien dau', 'người máy chiến đấu', 'mecha', 'quan doan robot', 'quân đoàn robot', 'robot can ve', 'android'
      ], {
        toc: 0, taydai: 1,
        toc_: ['#38bdf8', '#0c4a6e'],
        da: ['#dbeafe', '#64748b'],
        ao: ['#cbd5e1', '#475569'],
        aoK: 'giap_robot_bang',
        quan: ['#334155', '#0f172a'],
        giay: ['#0284c7', '#0c4a6e'],
        giong: 'Minh Đức',
        sc: 1.10
      });

      V('robot_khong_lo', 'Siêu Robot Titan Hạng Nặng', [
        'robot khong lo', 'robot khổng lồ', 'sieu robot', 'siêu robot', 'titan',
        'robot hang nang', 'robot hạng nặng', 'trum robot', 'trùm robot', 'co may huy diet'
      ], {
        toc: 4, taydai: 1,
        toc_: ['#ef4444', '#7f1d1d'],
        da: ['#94a3b8', '#334155'],
        ao: ['#334155', '#0f172a'],
        aoK: 'giap_titan',
        quan: ['#1e293b', '#090d16'],
        giay: ['#b91c1c', '#450a0a'],
        giong: 'Thanh Bình',
        sc: 1.18
      });

      V('quai_thu_bang', 'Quái Vật Băng Giá / Dị Thú Tuyết', [
        'quai vat bang', 'quái vật băng', 'di thu bang', 'dị thú băng', 'quai thu tuyet', 'quái thú tuyết',
        'sinh vat bang gia', 'sinh vật băng giá', 'vua bang', 'vua băng', 'tuyet quai', 'tuyết quái', 'gau tuyet dot bien'
      ], {
        toc: 4, taydai: 1,
        toc_: ['#bae6fd', '#0284c7'],
        da: ['#93c5fd', '#1e3a8a'],
        ao: ['#1e3a5f', '#0a192f'],
        aoK: 'quai_bang',
        quan: ['#172554', '#080e24'],
        giay: ['#38bdf8', '#0c4a6e'],
        giong: 'Phạm Tuyên',
        sc: 1.14,
        mat: { mep: '#0369a1' }
      });
    }
  } catch (e) {
    console.warn('[vsub_pro_vfx] VAI register warn:', e);
  }

  // Hung khí đời thường + Vũ khí 3D WebGL chiến đấu cầm tay (phong_lon, kiem_quang, bua_sam, khien_3d)
  try {
    if (typeof vat === 'function' && typeof VAT === 'object') {
      if (!VAT.phong_lon) {
        vat('phong_lon', 'phóng lợn', ['cây phóng lợn', 'phóng lợn dài'], 'dai', L => {
          L.ong([0, -0.78, 0], [0, 0.62, 0], 0.024, 0.020, '#5b3a22', 3, 9);
          L.hop(-0.030, 0.62, -0.008, 0.030, 1.02, 0.008, '#dfe6f2');
          L.mat([[-0.030, 1.02, 0], [0.030, 1.02, 0], [0, 1.16, 0], [0, 1.16, 0]], '#eef3fa');
          L.hop(-0.045, 0.56, -0.045, 0.045, 0.64, 0.045, '#7f1d1d');
        });
      }
      if (!VAT.kiem_quang) {
        vat('kiem_quang', 'kiếm quang năng lượng', ['kiếm ánh sáng', 'linh kiếm', 'thần kiếm', 'kiếm phát sáng'], 'dai', L => {
          // Lưỡi kiếm năng lượng phát sáng (m=6) + chuôi vàng đen sắc nét
          L.hop(-0.032, 0.09, -0.010, 0.032, 0.88, 0.010, '#7dd3fc', 6);
          L.hop(-0.014, 0.10, -0.013, 0.014, 0.86, 0.013, '#ffffff', 6);
          L.mat([[-0.032, 0.88, 0], [0.032, 0.88, 0], [0, 1.02, 0], [0, 1.02, 0]], '#e0f2fe', 6);
          L.hop(-0.13, 0.05, -0.032, 0.13, 0.10, 0.032, '#eab308');
          L.ong([0, -0.18, 0], [0, 0.06, 0], 0.024, 0.024, '#1e293b', 0, 10);
          L.mem(0, -0.20, 0, 0.038, 0.038, 0.038, '#38bdf8', 6, 1);
        });
      }
      if (!VAT.bua_sam) {
        vat('bua_sam', 'búa sấm sét', ['búa thần', 'chiến chùy', 'mjolnir', 'stormbreaker'], 'dai', L => {
          L.ong([0, -0.24, 0], [0, 0.44, 0], 0.025, 0.028, '#5c3d2e', 3, 10);
          L.hop(-0.16, 0.34, -0.10, 0.16, 0.56, 0.10, '#475569');
          L.hop(-0.17, 0.41, -0.106, 0.17, 0.49, 0.106, '#38bdf8', 6);
          L.mem(0, -0.26, 0, 0.04, 0.04, 0.04, '#cbd5e1', 0, 1);
        });
      }
      if (!VAT.khien_3d) {
        vat('khien_3d', 'khiên năng lượng', ['khiên chiến đấu', 'khiên ánh sáng', 'lá chắn'], 'mot', L => {
          L.tien(0, 0.08, -0.05, [[0, 0], [0.28, 0.02], [0.30, 0.04], [0, 0.05]], '#0284c7', 6, { n: 6 });
          L.tien(0, 0.08, -0.065, [[0, 0], [0.14, 0.015], [0, 0.025]], '#e0f2fe', 6, { n: 6 });
        });
      }
    }
  } catch (e) {
    console.warn('[vsub_pro_vfx] 3D weapon warn:', e);
  }

  // Texture áo giáp/áo choàng 2048x1024 sắc nét (truy cập trực tiếp lexical VAI, KHÔNG dùng window.VAI!)
  if (typeof aoCua === 'function' && typeof cvs === 'function') {
    const _origAoCua = aoCua;
    const _PRO_AO = {};
    window.aoCua = function (id) {
      const v = (typeof VAI !== 'undefined' && VAI[id]) || {};
      const k = v.aoK || '';
      const isCustomVault = k.indexOf('vcustom_') === 0 && v.__vsubCustom;
      if (!isCustomVault && !/^(giap_doom|giap_hero|giap_sam|ao_tien|sat_thu|phap_su|giap_nu|cyborg|tan_the|zombie_boss|ma_ton|tien_nu|vest_vip|nu_vip|hoc_sinh_nam|hoc_sinh_nu|cong_an|dao_si|ao_bang_sinh_ton|ao_lab_gia|giap_bat_tu|giap_robot_bang|giap_titan|quai_bang)$/.test(k)) {
        return _origAoCua(id);
      }
      const cacheKey = isCustomVault ? (k + '_' + (v.__vsubCustom.ao || '') + '_' + (v.__vsubCustom.ac || '')) : k;
      if (_PRO_AO[cacheKey]) return _PRO_AO[cacheKey];
      const c = cvs(2048, 1024), g = c.getContext('2d');
      g.save();
      if (isCustomVault) {
        // Tự vẽ trang phục 3D 2048x1024 riêng cho nhân vật AI mới sáng tạo từ Kho Asset Vault!
        const vc = v.__vsubCustom;
        const baseCol = vc.ao || '#1e3a5f';
        const darkCol = darkenHex(baseCol, 0.52);
        const accCol = vc.ac || '#38bdf8';
        const accRgb = hexToRgbStr(accCol);
        g.fillStyle = baseCol; g.fillRect(0, 0, 2048, 1024);
        // Áo khoác / mảng giáp ngực hai bên vai tạo độ khối sắc nét
        g.fillStyle = darkCol;
        g.fillRect(190, 90, 210, 610);
        g.fillRect(624, 90, 210, 610);
        // Viền chữ V phát sáng + họa tiết ngực phong cách anime hiện đại
        g.strokeStyle = accCol; g.lineWidth = 26;
        g.beginPath(); g.moveTo(290, 95); g.lineTo(512, 540); g.lineTo(734, 95); g.stroke();
        // Lõi năng lượng / huy hiệu ngực phát sáng
        const cg = g.createRadialGradient(512, 330, 8, 512, 330, 110);
        cg.addColorStop(0, '#ffffff');
        cg.addColorStop(0.35, accCol);
        cg.addColorStop(1, 'rgba(' + accRgb + ',0)');
        g.fillStyle = cg; g.beginPath(); g.arc(512, 330, 110, 0, 7); g.fill();
        g.strokeStyle = accCol; g.lineWidth = 10;
        g.beginPath(); g.arc(512, 330, 42, 0, 7); g.stroke();
        // Thắt lưng + khóa nổi bật
        g.fillStyle = '#0f172a'; g.fillRect(150, 690, 724, 94);
        g.fillStyle = accCol; g.fillRect(454, 684, 116, 106);
      } else if (k === 'giap_doom') {
        g.fillStyle = '#0c442b'; g.fillRect(0, 0, 2048, 1024);
        g.fillStyle = '#6f7c85'; g.beginPath(); g.roundRect(265, 165, 494, 525, 44); g.fill();
        g.strokeStyle = '#1b262c'; g.lineWidth = 14; g.stroke();
        // Hoa văn rãnh giáp thép
        g.strokeStyle = '#33414a'; g.lineWidth = 10;
        g.beginPath(); g.moveTo(512, 180); g.lineTo(512, 680); g.moveTo(280, 380); g.lineTo(744, 380); g.stroke();
        for (const x of [348, 676]) {
          g.fillStyle = '#e5b84b'; g.beginPath(); g.arc(x, 222, 44, 0, 7); g.fill();
          g.lineWidth = 8; g.strokeStyle = '#4a3210'; g.stroke();
        }
        g.strokeStyle = '#e5b84b'; g.lineWidth = 14;
        g.beginPath(); g.moveTo(392, 222); g.quadraticCurveTo(512, 298, 632, 222); g.stroke();
        const grd = g.createRadialGradient(512, 420, 12, 512, 420, 130);
        grd.addColorStop(0, '#a7f3d0'); grd.addColorStop(0.35, '#10b981'); grd.addColorStop(1, 'rgba(16,185,129,0)');
        g.fillStyle = grd; g.fillRect(350, 270, 324, 300);
        g.fillStyle = '#1a2228'; g.fillRect(150, 695, 724, 92);
        g.fillStyle = '#d4a644'; g.fillRect(452, 688, 120, 106);
      } else if (k === 'giap_hero') {
        g.fillStyle = '#a81820'; g.fillRect(0, 0, 2048, 1024);
        g.fillStyle = '#e0b03c';
        g.beginPath(); g.moveTo(255, 135); g.lineTo(769, 135); g.lineTo(680, 445); g.lineTo(344, 445); g.closePath(); g.fill();
        g.strokeStyle = '#3a0a0e'; g.lineWidth = 12; g.stroke();
        g.fillStyle = '#202630'; g.fillRect(340, 460, 344, 240);
        const ag = g.createRadialGradient(512, 338, 10, 512, 338, 120);
        ag.addColorStop(0, '#ffffff'); ag.addColorStop(0.35, '#38bdf8'); ag.addColorStop(1, 'rgba(56,189,248,0)');
        g.fillStyle = ag; g.beginPath(); g.arc(512, 338, 120, 0, 7); g.fill();
        g.fillStyle = '#e0f7ff'; g.beginPath(); g.arc(512, 338, 40, 0, 7); g.fill();
        g.strokeStyle = '#0284c7'; g.lineWidth = 10; g.stroke();
      } else if (k === 'giap_sam') {
        g.fillStyle = '#1f2636'; g.fillRect(0, 0, 2048, 1024);
        for (const [x, y] of [[370, 260], [654, 260], [385, 440], [639, 440], [410, 610], [614, 610]]) {
          g.fillStyle = '#b9d4ee'; g.beginPath(); g.arc(x, y, 48, 0, 7); g.fill();
          g.strokeStyle = '#38bdf8'; g.lineWidth = 9; g.stroke();
        }
        g.fillStyle = '#b91c1c'; g.fillRect(150, 700, 724, 84);
      } else if (k === 'ao_tien') {
        g.fillStyle = '#eef5ff'; g.fillRect(0, 0, 2048, 1024);
        g.strokeStyle = '#2563eb'; g.lineWidth = 42;
        g.beginPath(); g.moveTo(310, 80); g.lineTo(660, 560); g.moveTo(714, 80); g.lineTo(480, 380); g.stroke();
        g.strokeStyle = '#f59e0b'; g.lineWidth = 10;
        g.beginPath(); g.moveTo(310, 80); g.lineTo(660, 560); g.stroke();
        g.fillStyle = '#1e3a8a'; g.fillRect(150, 690, 724, 96);
        g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(512, 738, 42, 0, 7); g.fill();
      } else if (k === 'sat_thu') {
        g.fillStyle = '#12151e'; g.fillRect(0, 0, 2048, 1024);
        g.fillStyle = '#b91c1c'; g.fillRect(220, 100, 584, 120);
        g.strokeStyle = '#475569'; g.lineWidth = 34;
        g.beginPath(); g.moveTo(280, 150); g.lineTo(740, 760); g.moveTo(740, 150); g.lineTo(280, 760); g.stroke();
      } else if (k === 'phap_su') {
        g.fillStyle = '#182e5c'; g.fillRect(0, 0, 2048, 1024);
        g.strokeStyle = '#b91c1c'; g.lineWidth = 54;
        g.beginPath(); g.moveTo(260, 100); g.lineTo(720, 720); g.stroke();
        const eg = g.createRadialGradient(512, 310, 8, 512, 310, 90);
        eg.addColorStop(0, '#fef08a'); eg.addColorStop(0.5, '#10b981'); eg.addColorStop(1, 'rgba(16,185,129,0)');
        g.fillStyle = eg; g.beginPath(); g.arc(512, 310, 90, 0, 7); g.fill();
        g.strokeStyle = '#f59e0b'; g.lineWidth = 10; g.beginPath(); g.ellipse(512, 310, 48, 28, 0, 0, 7); g.stroke();
      } else if (k === 'giap_nu') {
        g.fillStyle = '#1e2236'; g.fillRect(0, 0, 2048, 1024);
        g.strokeStyle = '#f43f5e'; g.lineWidth = 24;
        g.beginPath(); g.moveTo(310, 180); g.lineTo(512, 560); g.lineTo(714, 180); g.stroke();
        g.fillStyle = '#f59e0b'; g.fillRect(180, 690, 664, 72);
      } else if (k === 'cyborg') {
        g.fillStyle = '#17202e'; g.fillRect(0, 0, 2048, 1024);
        g.strokeStyle = '#22d3ee'; g.lineWidth = 12;
        for (const y of [240, 380, 520, 660]) {
          g.beginPath(); g.moveTo(260, y); g.lineTo(764, y); g.stroke();
        }
        g.fillStyle = '#22d3ee'; g.beginPath(); g.arc(512, 380, 48, 0, 7); g.fill();
      } else if (k === 'tan_the') {
        g.fillStyle = '#3f382e'; g.fillRect(0, 0, 2048, 1024);
        g.fillStyle = '#5c4b37'; g.fillRect(240, 180, 544, 480);
        g.strokeStyle = '#92400e'; g.lineWidth = 28;
        g.beginPath(); g.moveTo(240, 160); g.lineTo(780, 720); g.stroke();
        g.fillStyle = '#f59e0b'; g.fillRect(460, 420, 104, 52);
        g.fillStyle = '#1f2937'; g.fillRect(150, 680, 724, 96);
      } else if (k === 'zombie_boss') {
        g.fillStyle = '#241b29'; g.fillRect(0, 0, 2048, 1024);
        g.strokeStyle = '#a855f7'; g.lineWidth = 16;
        for (let i = 0; i < 6; i++) {
          g.beginPath(); g.moveTo(280 + i * 90, 160); g.lineTo(310 + i * 82, 720); g.stroke();
        }
        const zg = g.createRadialGradient(512, 410, 10, 512, 410, 120);
        zg.addColorStop(0, '#c084fc'); zg.addColorStop(0.5, '#7e22ce'); zg.addColorStop(1, 'rgba(126,34,206,0)');
        g.fillStyle = zg; g.beginPath(); g.arc(512, 410, 120, 0, 7); g.fill();
      } else if (k === 'ma_ton') {
        g.fillStyle = '#1f080e'; g.fillRect(0, 0, 2048, 1024);
        g.strokeStyle = '#dc2626'; g.lineWidth = 36;
        g.beginPath(); g.moveTo(280, 90); g.lineTo(720, 680); g.moveTo(744, 90); g.lineTo(304, 680); g.stroke();
        g.fillStyle = '#991b1b'; g.fillRect(150, 690, 724, 96);
        g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(512, 738, 40, 0, 7); g.fill();
      } else if (k === 'tien_nu') {
        g.fillStyle = '#ecfeff'; g.fillRect(0, 0, 2048, 1024);
        g.strokeStyle = '#14b8a6'; g.lineWidth = 34;
        g.beginPath(); g.moveTo(300, 90); g.lineTo(660, 580); g.moveTo(724, 90); g.lineTo(440, 440); g.stroke();
        g.fillStyle = '#2dd4bf'; g.fillRect(160, 685, 704, 84);
        g.fillStyle = '#fef08a'; g.beginPath(); g.arc(512, 727, 36, 0, 7); g.fill();
      } else if (k === 'vest_vip') {
        g.fillStyle = '#12151f'; g.fillRect(0, 0, 2048, 1024);
        g.fillStyle = '#f8fafc';
        g.beginPath(); g.moveTo(410, 80); g.lineTo(614, 80); g.lineTo(512, 460); g.closePath(); g.fill();
        g.fillStyle = '#991b1b';
        g.beginPath(); g.moveTo(494, 110); g.lineTo(530, 110); g.lineTo(540, 420); g.lineTo(512, 470); g.lineTo(484, 420); g.closePath(); g.fill();
        g.fillStyle = '#eab308'; g.fillRect(580, 270, 68, 16);
      } else if (k === 'nu_vip') {
        g.fillStyle = '#f8fafc'; g.fillRect(0, 0, 2048, 1024);
        g.strokeStyle = '#d4a644'; g.lineWidth = 22;
        g.beginPath(); g.moveTo(380, 90); g.lineTo(512, 480); g.lineTo(644, 90); g.stroke();
        g.fillStyle = '#1e293b'; g.fillRect(180, 695, 664, 68);
        g.fillStyle = '#eab308'; g.fillRect(464, 690, 96, 78);
      } else if (k === 'hoc_sinh_nam') {
        g.fillStyle = '#f8fafc'; g.fillRect(0, 0, 2048, 1024);
        g.fillStyle = '#1d4ed8';
        g.beginPath(); g.moveTo(490, 110); g.lineTo(534, 110); g.lineTo(544, 440); g.lineTo(512, 490); g.lineTo(480, 440); g.closePath(); g.fill();
        g.fillStyle = '#1e293b'; g.fillRect(220, 130, 150, 560); g.fillRect(654, 130, 150, 560);
        g.fillStyle = '#e2e8f0'; g.fillRect(590, 260, 54, 18);
      } else if (k === 'hoc_sinh_nu') {
        g.fillStyle = '#f8fafc'; g.fillRect(0, 0, 2048, 1024);
        g.fillStyle = '#1e3a8a'; g.fillRect(240, 80, 544, 175);
        g.fillStyle = '#e11d48';
        g.beginPath(); g.moveTo(450, 220); g.lineTo(574, 220); g.lineTo(512, 340); g.closePath(); g.fill();
        g.fillStyle = '#1e3a8a'; g.fillRect(180, 690, 664, 80);
      } else if (k === 'cong_an') {
        g.fillStyle = '#2d4a36'; g.fillRect(0, 0, 2048, 1024);
        g.fillStyle = '#b91c1c'; g.fillRect(260, 100, 140, 46); g.fillRect(624, 100, 140, 46);
        g.fillStyle = '#facc15'; g.beginPath(); g.arc(600, 270, 32, 0, 7); g.fill();
        g.fillStyle = '#142419'; g.fillRect(150, 690, 724, 92);
        g.fillStyle = '#facc15'; g.fillRect(462, 686, 100, 100);
      } else if (k === 'dao_si') {
        g.fillStyle = '#d97706'; g.fillRect(0, 0, 2048, 1024);
        g.strokeStyle = '#111827'; g.lineWidth = 44;
        g.beginPath(); g.moveTo(290, 80); g.lineTo(680, 610); g.moveTo(734, 80); g.lineTo(440, 460); g.stroke();
        g.strokeStyle = '#fef08a'; g.lineWidth = 12;
        g.beginPath(); g.arc(512, 410, 96, 0, 7); g.stroke();
        g.fillStyle = '#111827'; g.fillRect(150, 690, 724, 96);
      } else if (k === 'ao_bang_sinh_ton') {
        // Áo khoác parka chống rét dày + viền lông trắng + bảng nhiệt kế phát sáng trên ngực
        g.fillStyle = '#1e3a5f'; g.fillRect(0, 0, 2048, 1024);
        g.fillStyle = '#e2e8f0'; g.fillRect(180, 70, 664, 110);
        g.fillStyle = '#0f172a'; g.fillRect(486, 160, 52, 560);
        g.strokeStyle = '#38bdf8'; g.lineWidth = 12;
        g.strokeRect(300, 260, 140, 120); g.strokeRect(584, 260, 140, 120);
        g.fillStyle = '#f97316'; g.beginPath(); g.arc(370, 320, 28, 0, 7); g.fill();
        g.fillStyle = '#334155'; g.fillRect(150, 680, 724, 96);
        g.fillStyle = '#38bdf8'; g.fillRect(460, 676, 104, 104);
      } else if (k === 'ao_lab_gia') {
        // Áo blouse phòng thí nghiệm bạc màu + ống huyết thanh xanh ngọc ở túi ngực
        g.fillStyle = '#e2e8f0'; g.fillRect(0, 0, 2048, 1024);
        g.fillStyle = '#334155';
        g.beginPath(); g.moveTo(410, 80); g.lineTo(614, 80); g.lineTo(512, 420); g.closePath(); g.fill();
        g.strokeStyle = '#64748b'; g.lineWidth = 14;
        g.beginPath(); g.moveTo(512, 420); g.lineTo(512, 820); g.stroke();
        g.fillStyle = '#10b981'; g.fillRect(610, 240, 36, 110);
        g.fillStyle = '#a7f3d0'; g.fillRect(618, 250, 20, 65);
        g.strokeStyle = '#0f172a'; g.lineWidth = 8; g.strokeRect(590, 310, 110, 110);
      } else if (k === 'giap_bat_tu') {
        // Chiến giáp sinh học bất tử với mạch tế bào tái tạo phát sáng xanh ngọc + lõi DNA!
        g.fillStyle = '#0b1c24'; g.fillRect(0, 0, 2048, 1024);
        g.strokeStyle = '#10b981'; g.lineWidth = 14;
        for (const [x1, y1, x2, y2] of [[280, 160, 512, 360], [744, 160, 512, 360], [260, 560, 512, 360], [764, 560, 512, 360]]) {
          g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
        }
        const bg = g.createRadialGradient(512, 360, 10, 512, 360, 145);
        bg.addColorStop(0, '#ecfdf5'); bg.addColorStop(0.35, '#34d399'); bg.addColorStop(1, 'rgba(16,185,129,0)');
        g.fillStyle = bg; g.beginPath(); g.arc(512, 360, 145, 0, 7); g.fill();
        g.strokeStyle = '#38bdf8'; g.lineWidth = 10; g.beginPath(); g.arc(512, 360, 56, 0, 7); g.stroke();
        g.fillStyle = '#0f172a'; g.fillRect(150, 690, 724, 90);
        g.fillStyle = '#34d399'; g.fillRect(452, 684, 120, 102);
      } else if (k === 'giap_robot_bang') {
        // Giáp chiến binh robot thép trắng-xanh + lò phản ứng băng phát sáng
        g.fillStyle = '#cbd5e1'; g.fillRect(0, 0, 2048, 1024);
        g.fillStyle = '#334155'; g.fillRect(240, 160, 544, 490);
        g.fillStyle = '#94a3b8'; g.fillRect(270, 190, 220, 200); g.fillRect(534, 190, 220, 200);
        const rg = g.createRadialGradient(512, 360, 8, 512, 360, 115);
        rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.4, '#38bdf8'); rg.addColorStop(1, 'rgba(56,189,248,0)');
        g.fillStyle = rg; g.beginPath(); g.arc(512, 360, 115, 0, 7); g.fill();
        g.strokeStyle = '#0284c7'; g.lineWidth = 12; g.beginPath(); g.arc(512, 360, 48, 0, 7); g.stroke();
        g.fillStyle = '#1e293b'; g.fillRect(160, 680, 704, 100);
        g.fillStyle = '#38bdf8'; g.fillRect(320, 710, 384, 34);
      } else if (k === 'giap_titan') {
        // Giáp Siêu Robot Titan thép đen + khe lò phản ứng đỏ cam
        g.fillStyle = '#1e293b'; g.fillRect(0, 0, 2048, 1024);
        g.fillStyle = '#475569'; g.fillRect(220, 140, 584, 520);
        g.strokeStyle = '#0f172a'; g.lineWidth = 18; g.strokeRect(220, 140, 584, 520);
        const tg = g.createRadialGradient(512, 360, 12, 512, 360, 130);
        tg.addColorStop(0, '#fef08a'); tg.addColorStop(0.4, '#ef4444'); tg.addColorStop(1, 'rgba(239,68,68,0)');
        g.fillStyle = tg; g.beginPath(); g.arc(512, 360, 130, 0, 7); g.fill();
        g.fillStyle = '#f97316'; g.fillRect(280, 220, 140, 34); g.fillRect(604, 220, 140, 34);
      } else if (k === 'quai_bang') {
        // Quái thú băng giá: lớp vảy tinh thể băng + vết nứt năng lượng xanh lam
        g.fillStyle = '#172554'; g.fillRect(0, 0, 2048, 1024);
        g.strokeStyle = '#7dd3fc'; g.lineWidth = 18;
        for (let i = 0; i < 7; i++) {
          g.beginPath(); g.moveTo(240 + i * 90, 140); g.lineTo(290 + i * 78, 460); g.lineTo(240 + i * 90, 740); g.stroke();
        }
        const qg = g.createRadialGradient(512, 390, 10, 512, 390, 135);
        qg.addColorStop(0, '#e0f2fe'); qg.addColorStop(0.5, '#38bdf8'); qg.addColorStop(1, 'rgba(56,189,248,0)');
        g.fillStyle = qg; g.beginPath(); g.arc(512, 390, 135, 0, 7); g.fill();
      }
      g.restore();
      return _PRO_AO[cacheKey] = c;
    };
  }

  // =========================================================================
  // 3. 6 BỐI CẢNH 3D HÀNH ĐỘNG ĐIỆN ẢNH
  // =========================================================================
  try {
    if (typeof KHO === 'object' && typeof NOI_ === 'object') {
      KHO.chien_truong = {
        ten: 'Chiến trường đổ nát', kenh: 'hanhdong', buoi: ['dem'], ngoaiTroi: 1, toi: 1,
        den: [0.4, 3.8, 1.5], sang: 1.85, troi: 1, loc: 'dem', nui: 1,
        cam: { y: 1.38, z: -1.1 }, hat: ['bui'],
        quang: [[0.0, 2.2, 5.5, 2.8, '245,80,45', 0.50], [-1.8, 1.6, 4.2, 1.6, '16,220,140', 0.40]],
        dung(L) {
          L.hop(-8, -0.2, -2, 8, 0, 14, '#16121e');
          for (const [x, z, h, w] of [[-2.4, 4.6, 3.2, 0.55], [2.5, 5.0, 2.6, 0.5], [-1.6, 7.2, 4.2, 0.7], [1.9, 7.8, 3.6, 0.65]]) {
            L.hop(x - w, 0, z - w, x + w, h, z + w, '#272132');
            L.hop(x - w * 1.1, 0, z - w * 1.1, x + w * 1.1, 0.35, z + w * 1.1, '#3b3248');
          }
          L.hop(-0.18, 0.01, 2.0, 0.18, 0.03, 9.5, '#ff5232', 6);
          L.hop(-2.4, 0.01, 5.6, 2.4, 0.03, 5.9, '#10b981', 6);
        }
      };
      NOI_.chien_truong = ['chien truong', 'chiến trường', 'do nat', 'đổ nát', 'tan the', 'tận thế', 'doomsday', 'huy diet', 'hủy diệt', 'chien tranh', 'chiến tranh', 'phe tich', 'phế tích'];

      KHO.cung_hac_am = {
        ten: 'Cung điện Hắc Ám', kenh: 'hanhdong', buoi: ['dem'], toi: 1,
        den: [0.0, 3.4, 2.2], sang: 1.9, troi: 0, loc: 'dem', nui: 0,
        cam: { y: 1.42 }, hat: ['bui'],
        quang: [[0.0, 2.4, 5.2, 2.4, '16,185,129', 0.55], [-2.1, 2.1, 4.2, 1.2, '16,185,129', 0.45], [2.1, 2.1, 4.2, 1.2, '16,185,129', 0.45]],
        dung(L) {
          if (typeof phongHop === 'function') phongHop(L, { x: 3.4, z: 6.5, h: 4.2, t: '#10131d', s: '#0b0e16', sm: 0 });
          else L.hop(-4, -0.1, -1, 4, 0, 8, '#0e121a');
          L.hop(-0.75, 0.01, 0.5, 0.75, 0.025, 5.8, '#0f5132');
          L.hop(-0.82, 0.01, 0.5, -0.75, 0.028, 5.8, '#d4a644', 6);
          L.hop(0.75, 0.01, 0.5, 0.82, 0.028, 5.8, '#d4a644', 6);
          L.hop(-1.2, 0, 4.6, 1.2, 0.4, 6.2, '#1f2633');
          L.hop(-0.55, 0.4, 5.2, 0.55, 2.4, 5.8, '#283142');
          for (const x of [-2.4, 2.4]) {
            for (const z of [3.2, 5.4]) {
              L.hop(x - 0.28, 0, z - 0.28, x + 0.28, 4.0, z + 0.28, '#1d2432');
              L.hop(x - 0.12, 2.2, z - 0.34, x + 0.12, 2.7, z - 0.28, '#34d399', 6);
            }
          }
        }
      };
      NOI_.cung_hac_am = ['cung dien hac am', 'cung điện hắc ám', 'ngai vang', 'ngai vàng', 'lau dai', 'lâu đài', 'ma gioi', 'ma giới', 'bong toi', 'bóng tối', 'latveria', 'phong toi'];

      KHO.vu_tru = {
        ten: 'Đa vũ trụ / Không gian', kenh: 'hanhdong', buoi: ['dem'], ngoaiTroi: 1, toi: 1,
        den: [0.2, 3.6, 1.2], sang: 2.0, troi: 1, loc: 'dem', nui: 0,
        cam: { y: 1.38 }, hat: ['bui'],
        quang: [[0.0, 2.5, 6.0, 3.2, '56,189,248', 0.48], [1.8, 2.0, 5.5, 2.2, '168,85,247', 0.45]],
        dung(L) {
          L.tien(0, 0, 3.2, [[2.8, 0], [2.9, 0.12], [2.6, 0.14], [0, 0.14]], '#182238', 0, { n: 36 });
          L.tien(0, 0.145, 3.2, [[2.55, 0], [2.65, 0.02], [2.45, 0.02]], '#38bdf8', 6, { n: 36 });
          for (const [x, y, z] of [[-2.6, 1.8, 6.2], [2.8, 2.2, 6.8], [-1.4, 3.0, 8.0], [1.6, 1.5, 7.5]]) {
            L.mem(x, y, z, 0.45, 0.35, 0.45, '#2b3a55', 0, 0.6);
          }
        }
      };
      NOI_.vu_tru = ['vu tru', 'vũ trụ', 'khong gian', 'không gian', 'da vu tru', 'đa vũ trụ', 'thien ha', 'thiên hà', 'hanh tinh', 'hành tinh', 'marvel', 'avengers'];

      KHO.dau_truong = {
        ten: 'Đấu trường quyết chiến', kenh: 'hanhdong', buoi: ['chieu', 'dem'], ngoaiTroi: 1,
        den: [0.5, 4.0, 1.0], sang: 2.3, troi: 1, loc: 'chieu', nui: 1,
        cam: { y: 1.40 }, hat: ['bui'],
        quang: [[0.0, 2.2, 4.8, 2.4, '245,158,11', 0.42]],
        dung(L) {
          L.tien(0, 0, 3.2, [[3.6, 0], [3.6, 0.15], [0, 0.15]], '#4a3f38', 0, { n: 40 });
          L.tien(0, 0.155, 3.2, [[3.0, 0], [3.12, 0.02], [2.9, 0.02]], '#f59e0b', 6, { n: 40 });
          for (let i = 0; i < 6; i++) {
            const a = -2.4 + i * 0.96, x = Math.sin(a) * 4.2, z = 3.2 + Math.cos(a) * 4.2;
            L.hop(x - 0.32, 0, z - 0.32, x + 0.32, 3.2, z + 0.32, '#5a4d44');
          }
        }
      };
      NOI_.dau_truong = ['dau truong', 'đấu trường', 'vo dai', 'võ đài', 'loi dai', 'lôi đài', 'quyet dau', 'quyết đấu', 'ty thi', 'tỷ thí'];

      KHO.cyberpunk = {
        ten: 'Thành phố Cyberpunk', kenh: 'hanhdong', buoi: ['dem'], ngoaiTroi: 1, toi: 1,
        den: [0.0, 3.5, 1.0], sang: 2.0, troi: 1, loc: 'dem', nui: 0,
        cam: { y: 1.38 }, hat: ['bui'],
        quang: [[-2.0, 2.2, 4.5, 1.8, '34,211,238', 0.48], [2.0, 2.2, 4.5, 1.8, '244,63,94', 0.48]],
        dung(L) {
          L.hop(-7, -0.1, -2, 7, 0, 12, '#0b1020');
          L.hop(-0.08, 0.01, 0, 0.08, 0.025, 10, '#22d3ee', 6);
          for (const x of [-2.8, 2.8]) {
            L.hop(x - 0.8, 0, 3.0, x + 0.8, 5.0, 8.5, '#121a30');
            L.hop(x - 0.82, 1.4, 3.5, x + 0.82, 1.52, 8.0, x < 0 ? '#22d3ee' : '#f43f5e', 6);
            L.hop(x - 0.82, 2.8, 3.5, x + 0.82, 2.92, 8.0, x < 0 ? '#a855f7' : '#22d3ee', 6);
          }
        }
      };
      NOI_.cyberpunk = ['cyberpunk', 'tuong lai', 'tương lai', 'can cu', 'căn cứ', 'phong thi nghiem', 'phòng thí nghiệm', 'thanh pho neon', 'cong nghe'];

      KHO.tien_canh = {
        ten: 'Đỉnh Núi Tiên Cảnh', kenh: 'hanhdong', buoi: ['chieu', 'sang'], ngoaiTroi: 1,
        den: [0.6, 4.2, 1.5], sang: 2.4, troi: 1, loc: 'chieu', nui: 1,
        cam: { y: 1.42 }, hat: ['bui'],
        quang: [[0.0, 2.8, 5.5, 2.8, '251,191,36', 0.45]],
        dung(L) {
          L.tien(0, 0, 3.2, [[3.4, 0], [3.5, 0.2], [0, 0.2]], '#cbd5e1', 0, { n: 36 });
          L.tien(0, 0.205, 3.2, [[2.4, 0], [2.5, 0.02], [2.3, 0.02]], '#fbbf24', 6, { n: 36 });
          for (const x of [-2.4, 2.4]) {
            L.hop(x - 0.22, 0.2, 5.2, x + 0.22, 3.4, 5.64, '#b91c1c');
            L.hop(x - 0.4, 3.35, 5.0, x + 0.4, 3.55, 5.8, '#fbbf24');
          }
        }
      };
      NOI_.tien_canh = ['tien canh', 'tiên cảnh', 'nui tien', 'núi tiên', 'dinh nui', 'đỉnh núi', 'tong mon', 'tông môn', 'kiem vuc', 'kiếm vực', 'may mu', 'mây mù'];

      // === +8 BỐI CẢNH / MAP 3D MỞ RỘNG (Tận Thế, Học Đường, Hẻm Tối, Sân Bóng, Huyết Ngục, Bí Cảnh, Penthouse VIP, Bệnh Viện Ma) ===
      KHO.tan_the = {
        ten: 'Thành Phố Tận Thế', kenh: 'hanhdong', buoi: ['chieu', 'dem'], ngoaiTroi: 1, toi: 1,
        den: [0.5, 3.6, 1.2], sang: 1.9, troi: 1, loc: 'chieu', nui: 1,
        cam: { y: 1.40, z: -1.1 }, hat: ['bui'],
        quang: [[0.0, 2.4, 6.2, 3.0, '234,88,12', 0.55], [-2.2, 1.4, 4.5, 1.8, '239,68,68', 0.42]],
        dung(L) {
          L.hop(-8, -0.2, -2, 8, 0, 14, '#241e1c');
          L.hop(-1.8, 0.01, -1, 1.8, 0.03, 12, '#332c29');
          // Tòa nhà sập nghiêng 2 bên đường + xe cháy bốc lửa
          for (const [x, z, h, w] of [[-3.1, 4.8, 4.6, 0.95], [3.2, 5.4, 3.9, 0.9], [-2.6, 8.2, 5.2, 1.1], [2.7, 8.8, 4.4, 1.0]]) {
            L.hop(x - w, 0, z - w, x + w, h, z + w, '#38302e');
            L.hop(x - w * 0.7, 0.8, z - w - 0.04, x + w * 0.7, h - 0.6, z - w, '#1a1514');
          }
          // Xe hỏng bốc cháy
          L.hop(-1.4, 0, 4.8, -0.2, 0.68, 6.4, '#4b3b36');
          L.hop(-1.2, 0.65, 5.0, -0.4, 0.85, 5.8, '#f97316', 6);
        }
      };
      NOI_.tan_the = ['thanh pho tan the', 'thành phố tận thế', 'tan the', 'tận thế', 'zombie', 'xac song', 'xác sống', 'pho hoang', 'phố hoang', 'do thi sup do'];

      KHO.cong_truong = {
        ten: 'Cổng Trường / Sân Trường', kenh: 'hanhdong', buoi: ['sang', 'chieu'], ngoaiTroi: 1,
        den: [0.6, 4.2, 1.4], sang: 2.35, troi: 1, loc: 'sang', nui: 0,
        cam: { y: 1.38 }, hat: [],
        quang: [[0.0, 2.8, 5.2, 2.2, '253,224,71', 0.30]],
        dung(L) {
          L.hop(-8, -0.1, -2, 8, 0, 14, '#8b929e');
          // Hai trụ cổng trường vàng + vòm cổng + dãy nhà lớp học phía sau
          for (const x of [-2.0, 2.0]) {
            L.hop(x - 0.34, 0, 4.2, x + 0.34, 2.9, 4.88, '#e8c468');
            L.hop(x - 0.42, 2.85, 4.12, x + 0.42, 3.05, 4.96, '#991b1b');
          }
          L.hop(-2.4, 2.95, 4.25, 2.4, 3.45, 4.8, '#1e3a8a');
          L.hop(-5.5, 0, 4.4, -2.3, 1.8, 4.65, '#d6b25e');
          L.hop(2.3, 0, 4.4, 5.5, 1.8, 4.65, '#d6b25e');
          L.hop(-5.0, 0, 7.8, 5.0, 4.2, 9.8, '#f1dc9e');
          L.hop(-5.2, 4.15, 7.6, 5.2, 4.6, 10.0, '#b91c1c');
        }
      };
      NOI_.cong_truong = ['cong truong', 'cổng trường', 'san truong', 'sân trường', 'truong hoc', 'trường học', 'hanh lang truong'];
      if (NOI_.lop_hoc) NOI_.lop_hoc = Array.from(new Set([...(NOI_.lop_hoc || []), 'lop hoc', 'lớp học', 'phong hoc', 'phòng học']));

      KHO.hem_toi = {
        ten: 'Hẻm Sau Trường / Kho Bãi Đêm', kenh: 'hanhdong', buoi: ['dem'], ngoaiTroi: 1, toi: 1,
        den: [0.0, 3.5, 1.8], sang: 1.75, troi: 1, loc: 'dem', nui: 0,
        cam: { y: 1.36 }, hat: ['bui'],
        quang: [[-1.6, 2.4, 4.4, 1.8, '251,191,36', 0.48], [1.8, 1.8, 5.6, 1.5, '239,68,68', 0.32]],
        dung(L) {
          L.hop(-6, -0.1, -2, 6, 0, 12, '#1b1e26');
          L.hop(-3.6, 0, -1, -2.4, 4.4, 10, '#2a2e38');
          L.hop(2.4, 0, -1, 3.6, 4.4, 10, '#262a33');
          L.hop(-2.4, 0, 8.8, 2.4, 3.8, 9.4, '#1f232c');
          // Thùng container & thùng hàng kho bãi + đèn đường vàng
          L.hop(-2.3, 0, 4.8, -1.1, 1.4, 6.6, '#7f1d1d');
          L.hop(1.2, 0, 5.2, 2.3, 1.1, 6.5, '#78350f');
          L.hop(-2.35, 3.1, 4.2, -1.6, 3.22, 4.45, '#fde047', 6);
        }
      };
      NOI_.hem_toi = ['hem sau truong', 'hẻm sau trường', 'hem toi', 'hẻm tối', 'kho bai', 'kho bãi', 'nha kho', 'nhà kho', 'quan game', 'quán game', 'ngo hem', 'ngo nho', 'ngõ nhỏ'];

      KHO.san_bong = {
        ten: 'Sân Bóng Đá Đêm', kenh: 'hanhdong', buoi: ['dem', 'chieu'], ngoaiTroi: 1, toi: 1,
        den: [0.0, 4.4, 1.6], sang: 2.15, troi: 1, loc: 'dem', nui: 0,
        cam: { y: 1.42 }, hat: ['bui'],
        quang: [[-2.6, 3.6, 6.5, 2.4, '224,242,254', 0.55], [2.6, 3.6, 6.5, 2.4, '224,242,254', 0.55]],
        dung(L) {
          L.hop(-8, -0.1, -2, 8, 0, 14, '#166534');
          L.hop(-4.2, 0.01, 2.8, 4.2, 0.03, 2.94, '#f8fafc', 6);
          L.hop(-1.8, 0, 7.6, -1.68, 2.1, 7.72, '#f8fafc');
          L.hop(1.68, 0, 7.6, 1.8, 2.1, 7.72, '#f8fafc');
          L.hop(-1.8, 2.0, 7.6, 1.8, 2.14, 7.72, '#f8fafc');
          for (const x of [-3.6, 3.6]) {
            L.hop(x - 0.1, 0, 6.8, x + 0.1, 4.6, 7.0, '#475569');
            L.hop(x - 0.55, 4.3, 6.6, x + 0.55, 4.7, 7.0, '#e0f2fe', 6);
          }
        }
      };
      NOI_.san_bong = ['san bong', 'sân bóng', 'san van dong', 'sân vận động', 'khan dai', 'khán đài', 'chung ket', 'chung kết', 'ban ket'];

      KHO.huyet_nguc = {
        ten: 'Ma Giới / Huyết Ngục', kenh: 'hanhdong', buoi: ['dem'], ngoaiTroi: 1, toi: 1,
        den: [0.0, 3.4, 1.8], sang: 1.85, troi: 1, loc: 'dem', nui: 1,
        cam: { y: 1.40 }, hat: ['bui'],
        quang: [[0.0, 2.6, 6.2, 3.2, '220,38,38', 0.60], [-2.0, 1.5, 4.5, 1.8, '147,51,234', 0.40]],
        dung(L) {
          L.hop(-8, -0.2, -2, 8, 0, 14, '#14080c');
          L.hop(-0.4, 0.01, 1.2, 0.4, 0.03, 11.0, '#ef4444', 6);
          for (const [x, z, h] of [[-2.8, 4.8, 4.2], [2.9, 5.2, 3.8], [-1.9, 7.6, 5.0], [2.1, 8.0, 4.8]]) {
            L.hop(x - 0.55, 0, z - 0.55, x + 0.55, h, z + 0.55, '#2b0f17');
            L.hop(x - 0.14, 0.5, z - 0.58, x + 0.14, h - 0.4, z - 0.55, '#dc2626', 6);
          }
        }
      };
      NOI_.huyet_nguc = ['huyet nguc', 'huyết ngục', 'ma gioi', 'ma giới', 'dia nguc', 'địa ngục', 'dung nham', 'ma vuc', 'ma vực', 'huyet hai'];

      KHO.bi_canh = {
        ten: 'Bí Cảnh Cổ Mộ / Di Tích', kenh: 'hanhdong', buoi: ['dem'], ngoaiTroi: 1, toi: 1,
        den: [0.0, 3.5, 1.8], sang: 1.8, troi: 1, loc: 'dem', nui: 1,
        cam: { y: 1.38 }, hat: ['bui'],
        quang: [[0.0, 2.2, 5.2, 2.4, '45,212,191', 0.50], [-2.2, 2.0, 4.6, 1.4, '56,189,248', 0.40]],
        dung(L) {
          L.hop(-8, -0.1, -2, 8, 0, 14, '#131d21');
          for (const x of [-2.2, 2.2]) {
            L.hop(x - 0.35, 0, 4.6, x + 0.35, 3.6, 5.3, '#26383e');
            L.hop(x - 0.1, 1.6, 4.55, x + 0.1, 2.8, 4.6, '#2dd4bf', 6);
          }
          L.hop(-2.6, 3.5, 4.5, 2.6, 4.0, 5.4, '#1f2e34');
        }
      };
      NOI_.bi_canh = ['bi canh', 'bí cảnh', 'co mo', 'cổ mộ', 'di tich', 'di tích', 'den tho', 'đền thờ', 'nghia trang', 'nghĩa trang', 'rung ma'];

      KHO.phong_hop_vip = {
        ten: 'Penthouse / Phòng Chủ Tịch VIP', kenh: 'hanhdong', buoi: ['dem'], toi: 1,
        den: [0.0, 3.6, 2.0], sang: 2.1, troi: 0, loc: 'dem', nui: 0,
        cam: { y: 1.40 }, hat: [],
        quang: [[0.0, 2.8, 4.8, 2.2, '251,191,36', 0.42], [2.2, 2.0, 5.5, 1.6, '56,189,248', 0.35]],
        dung(L) {
          if (typeof phongHop === 'function') phongHop(L, { x: 3.8, z: 6.4, h: 3.8, t: '#181c26', s: '#11141c', sm: 0 });
          else L.hop(-4, -0.1, -1, 4, 0, 8, '#11141c');
          L.hop(-1.8, 0, 4.2, 1.8, 0.85, 5.1, '#1e293b');
          L.hop(-1.85, 0.83, 4.18, 1.85, 0.90, 5.12, '#eab308', 6);
          L.hop(-2.8, 0.8, 6.2, 2.8, 3.4, 6.35, '#0f172a');
          for (let i = -2; i <= 2; i++) {
            L.hop(i * 1.0 - 0.18, 1.1, 6.18, i * 1.0 + 0.18, 2.6 + (i % 2) * 0.4, 6.22, '#38bdf8', 6);
          }
        }
      };
      NOI_.phong_hop_vip = ['phong chu tich', 'phòng chủ tịch', 'penthouse', 'tap doan', 'tập đoàn', 'phong tong tai', 'phòng tổng tài', 'phong giam doc', 'phòng giám đốc'];

      KHO.benh_vien_ma = {
        ten: 'Hành Lang Linh Dị / Bệnh Viện Hoang', kenh: 'hanhdong', buoi: ['dem'], toi: 1,
        den: [0.0, 3.2, 2.0], sang: 1.65, troi: 0, loc: 'dem', nui: 0,
        cam: { y: 1.38 }, hat: ['bui'],
        quang: [[0.0, 2.8, 4.5, 2.0, '52,211,153', 0.45], [0.0, 2.6, 7.2, 1.8, '16,185,129', 0.35]],
        dung(L) {
          if (typeof phongHop === 'function') phongHop(L, { x: 2.4, z: 8.5, h: 3.4, t: '#16211e', s: '#0f1715', sm: 0 });
          else L.hop(-3, -0.1, -1, 3, 0, 9, '#0f1715');
          for (const z of [3.2, 5.6, 7.6]) {
            L.hop(-0.7, 3.15, z, 0.7, 3.25, z + 0.16, '#6ee7b7', 6);
          }
        }
      };
      NOI_.benh_vien_ma = ['benh vien ma', 'bệnh viện ma', 'benh vien hoang', 'bệnh viện hoang', 'hanh lang toi', 'hành lang tối', 'linh di', 'linh dị', 'nha hoang', 'nhà hoang'];

      KHO.phong_giam_thi = {
        ten: 'Phòng Giám Thị', kenh: 'hanhdong', buoi: ['sang'], ngoaiTroi: 0, toi: 0,
        den: [0.3, 3.8, 1.5], sang: 2.2, troi: 0, loc: 'sang', cam: { y: 1.40, z: -1.0 }, hat: [],
        quang: [[0.0, 2.5, 5.4, 2.6, '255,240,200', 0.45]],
        dung(L) {
          if (typeof phongHop === 'function') phongHop(L, { x: 3.6, z: 6.8, h: 3.8, t: '#d8cfc0', s: '#8a7a68', sm: 0 });
          else L.hop(-4.2, -0.1, -1, 4.2, 0, 8.5, '#8a7a68');
          L.hop(-1.9, 0, 4.7, 1.9, 0.85, 5.6, '#6b4a2f');
          L.hop(-1.95, 0.85, 4.65, 1.95, 0.93, 5.65, '#8a6238', 6);
          L.hop(-0.7, 0.93, 4.95, 0.1, 0.97, 5.35, '#f8fafc', 6);
        }
      };
      NOI_.phong_giam_thi = ['phong giam thi', 'phòng giám thị', 'ban giam hieu', 'ban giám hiệu'];
      if (typeof o_ === 'function' && typeof cu === 'function') {
        KHO.phong_giam_thi.anh = function (g) {
          o_(g, 0, 0, 1500, 560, '#334155');
          o_(g, 24, 24, 1452, 512, '#475569');
          cu(g, 'PHÒNG GIÁM THỊ', 750, 200, 92, '#f8fafc', 'T', 900);
          cu(g, 'Kỷ luật · Trung thực · Bảo vệ bạn yếu thế', 750, 340, 52, '#fde68a', 'T', 700);
        };
      }

      // === +13 BỐI CẢNH ANIME VẼ TAY ĐỘ PHÂN GIẢI CAO (tong_tai/nen/*.jpg — 0% CHỮ TRUNG + 3D FALLBACK!) ===
      const _regPaintedMap = (id, ten, buoi, dark, ngoai, goi, flCol, wlCol) => {
        KHO[id] = {
          ten, kenh: 'hanhdong', buoi, ngoaiTroi: ngoai ? 1 : 0, toi: dark ? 1 : 0, bongDat: 1,
          den: [0.2, 3.6, 1.6], sang: dark ? 1.95 : 2.35, troi: ngoai ? 1 : 0, loc: dark ? 'dem' : 'sang', nui: 0,
          thu: ['nam', 0, 3.0, 0], cam: { y: 1.38, z: -1.1, hor: 980 }, hat: dark ? ['bui'] : [],
          dung(L) {
            if (!ngoai && typeof phongHop === 'function') phongHop(L, { x: 3.6, z: 6.8, h: 3.8, t: wlCol || '#2a2f3d', s: flCol || '#1a1e28', sm: 0 });
            else L.hop(-8, -0.1, -2, 8, 0, 14, flCol || '#1e2430');
          }
        };
        NOI_[id] = goi;
      };
      _regPaintedMap('ham_xe', 'Hầm Xe Ngầm', ['dem'], 1, 0, ['ham xe', 'hầm xe', 'bai do xe', 'bãi đỗ xe', 'tang ham', 'tầng hầm', 'nha xe', 'nhà xe'], '#181c24', '#262c38');
      _regPaintedMap('cong_biet_thu', 'Cổng Biệt Thự Đêm Mưa', ['dem'], 1, 1, ['cong biet thu', 'cổng biệt thự', 'truoc biet thu', 'trước biệt thự', 'cong dinh thu', 'cổng dinh thự'], '#1d222c', '#2a3040');
      _regPaintedMap('biet_thu', 'Biệt Thự Hào Môn', ['sang', 'dem'], 0, 0, ['biet thu', 'biệt thự', 'dinh thu', 'dinh thự', 'hao mon', 'hào môn', 'phong khach biet thu', 'nha giau'], '#b59d7c', '#dfd5c3');
      _regPaintedMap('pho_co', 'Phố Cổ Đèn Lồng', ['chieu', 'dem', 'sang'], 0, 1, ['pho co', 'phố cổ', 'tran co', 'trấn cổ', 'cho co', 'chợ cổ', 'tuu lau', 'tửu lầu', 'kinh thanh', 'kinh thành'], '#6e5c4c', '#8a6b52');
      _regPaintedMap('hoa_vien', 'Ngự Hoa Viên', ['sang', 'chieu'], 0, 1, ['hoa vien', 'hoa viên', 'ngu hoa vien', 'ngự hoa viên', 'vuon hoa', 'vườn hoa', 'hau hoa vien', 'cong vien', 'công viên'], '#587846', '#7c9a68');
      _regPaintedMap('phong_benh', 'Phòng Bệnh Viện VIP', ['sang', 'dem'], 0, 0, ['phong benh', 'phòng bệnh', 'benh vien', 'bệnh viện', 'phong cap cuu', 'phòng cấp cứu', 'phong hoi suc'], '#cbd5e1', '#e2e8f0');
      _regPaintedMap('quan_ca_phe', 'Quán Cà Phê Hiện Đại', ['sang', 'chieu', 'dem'], 0, 0, ['quan ca phe', 'quán cà phê', 'quan cafe', 'quán cafe', 'tiem ca phe', 'tiệm cà phê', 'tra sua', 'trà sữa', 'quan nuoc', 'quán nước'], '#6b4f3a', '#d6c4ae');
      _regPaintedMap('le_duong', 'Lễ Đường Hôn Lễ', ['sang'], 0, 0, ['le duong', 'lễ đường', 'dam cuoi', 'đám cưới', 'hon le', 'hôn lễ', 'tiec cuoi', 'tiệc cưới', 'huy hon', 'hủy hôn'], '#d6cbb8', '#f1ebe0');
      _regPaintedMap('sanh_tiec', 'Sảnh Tiệc Thượng Lưu', ['dem', 'sang'], 0, 0, ['sanh tiec', 'sảnh tiệc', 'tiec ruou', 'tiệc rượu', 'da tiec', 'dạ tiệc', 'yen tiec', 'yến tiệc', 'hoi truong', 'hội trường'], '#c4a97a', '#dfd0b4');
      _regPaintedMap('khach_san', 'Cửa Khách Sạn 5 Sao', ['dem', 'chieu'], 1, 1, ['khach san', 'khách sạn', 'cua khach san', 'cửa khách sạn', 'sanh khach san', 'nha hang sang trong'], '#362f3b', '#4d4454');
      _regPaintedMap('hieu_thuoc', 'Hiệu Thuốc Nam / Đan Phòng', ['sang', 'dem'], 0, 0, ['hieu thuoc', 'hiệu thuốc', 'y quan', 'y quán', 'tiem thuoc', 'tiệm thuốc', 'dan phong', 'đan phòng', 'luyen dan', 'luyện đan'], '#7c5c3e', '#a8845c');
      _regPaintedMap('khue_phong', 'Khuê Phòng Cổ Trang', ['dem', 'sang'], 0, 0, ['khue phong', 'khuê phòng', 'tam cung', 'tẩm cung', 'phong tieu thu', 'phòng tiểu thư', 'phong co trang'], '#8c6648', '#c8a882');
      _regPaintedMap('phong_co_dau', 'Phòng Cô Dâu / Hậu Trường', ['sang'], 0, 0, ['phong co dau', 'phòng cô dâu', 'phong trang diem', 'phòng trang điểm', 'hau truong', 'hậu trường'], '#d8c8be', '#f4ebe4');

      // === +6 BỐI CẢNH 3D SINH TỒN BĂNG GIÁ VÔ TẬN / PHÒNG LAB TÁI TẠO / XƯỞNG CHIẾN BINH ROBOT ===
      KHO.bang_nguyen = {
        ten: 'Băng Nguyên Vô Tận / Bão Tuyết', kenh: 'hanhdong', buoi: ['dem', 'sang', 'chieu'], ngoaiTroi: 1, toi: 1,
        den: [0.2, 4.2, 1.5], sang: 2.05, troi: 1, loc: 'dem', nui: 1,
        cam: { y: 1.40, z: -1.1 }, hat: ['bui'],
        quang: [[0.0, 3.0, 6.5, 3.2, '125,211,252', 0.45], [-2.0, 2.2, 5.0, 2.0, '56,189,248', 0.36]],
        dung(L) {
          L.hop(-9, -0.2, -2, 9, 0, 15, '#dbeafe');
          // Các cột băng pha lê & tảng đá phủ tuyết hai bên
          for (const [x, z, h, w] of [[-2.9, 4.8, 3.4, 0.72], [3.0, 5.2, 3.8, 0.78], [-2.2, 8.2, 5.0, 0.95], [2.4, 8.6, 4.5, 0.90]]) {
            L.hop(x - w, 0, z - w, x + w, h, z + w, '#93c5fd');
            L.hop(x - w * 0.55, 0.4, z - w - 0.05, x + w * 0.55, h - 0.3, z - w, '#e0f2fe', 6);
          }
          // Vết nứt sông băng phát sáng xanh
          L.hop(-0.35, 0.01, 2.0, 0.35, 0.035, 11.0, '#38bdf8', 6);
        }
      };
      NOI_.bang_nguyen = ['bang nguyen', 'băng nguyên', 'bao tuyet', 'bão tuyết', 'dong bang', 'đồng băng', 'vung bang gia', 'vùng băng giá', 'mua dong vinh cuu', 'mùa đông vĩnh cửu', 'nui tuyet', 'núi tuyết', 'song bang', 'sông băng', 'rung tuyet', 'rừng tuyết', 'cuc bac', 'cực bắc', 'mat dat dong bang', 'the gioi bang gia'];

      KHO.ham_tru_an = {
        ten: 'Hầm Trú Ẩn / Lò Nhiệt Sinh Tồn', kenh: 'hanhdong', buoi: ['dem'], toi: 1,
        den: [0.0, 3.4, 2.4], sang: 2.0, troi: 0, loc: 'dem', nui: 0,
        cam: { y: 1.38 }, hat: ['bui'],
        quang: [[0.0, 1.9, 5.2, 2.6, '249,115,22', 0.62], [-2.2, 2.4, 4.0, 1.6, '56,189,248', 0.32]],
        dung(L) {
          if (typeof phongHop === 'function') phongHop(L, { x: 3.6, z: 6.8, h: 3.6, t: '#1e293b', s: '#0f172a', sm: 0 });
          else L.hop(-4, -0.1, -1, 4, 0, 8, '#0f172a');
          // Lò sưởi lõi nhiệt trung tâm phát sáng cam rực giữa hầm thép băng giá!
          L.tien(0, 0, 5.3, [[1.05, 0], [0.95, 0.4], [0.85, 2.4], [1.1, 2.8], [0, 2.9]], '#334155', 0, { n: 24 });
          L.tien(0, 0.55, 5.22, [[0.55, 0], [0.58, 1.4], [0.48, 1.6]], '#f97316', 6, { n: 20 });
          // Cửa hầm chống lạnh & ống dẫn nhiệt hai bên
          for (const x of [-2.7, 2.7]) {
            L.hop(x - 0.35, 0, 2.6, x + 0.35, 3.4, 3.2, '#475569');
            L.hop(x - 0.12, 0.6, 2.55, x + 0.12, 2.8, 2.62, '#38bdf8', 6);
          }
        }
      };
      NOI_.ham_tru_an = ['ham tru an', 'hầm trú ẩn', 'can cu ngam', 'căn cứ ngầm', 'lo suoi', 'lò sưởi', 'lo nhiet', 'lò nhiệt', 'phao dai bang', 'pháo đài băng', 'khu tru an', 'khu trú ẩn', 'tram tru an', 'trạm trú ẩn', 'nha go tuyet', 'leu tuyet'];

      KHO.phong_lab_sinh_hoc = {
        ten: 'Phòng Lab Sinh Học & Tái Tạo Tế Bào', kenh: 'hanhdong', buoi: ['dem'], toi: 1,
        den: [0.0, 3.5, 2.2], sang: 2.15, troi: 0, loc: 'dem', nui: 0,
        cam: { y: 1.40 }, hat: ['bui'],
        quang: [[0.0, 2.2, 5.0, 2.6, '16,185,129', 0.58], [-2.1, 2.0, 4.4, 1.8, '56,189,248', 0.48], [2.1, 2.0, 4.4, 1.8, '56,189,248', 0.48]],
        dung(L) {
          if (typeof phongHop === 'function') phongHop(L, { x: 3.8, z: 6.8, h: 3.8, t: '#0f1d28', s: '#08121a', sm: 0 });
          else L.hop(-4.2, -0.1, -1, 4.2, 0, 8, '#08121a');
          // 3 ống lồng nuôi cấy tế bào & huyết thanh bất tử phát sáng xanh ngọc!
          for (const x of [-2.0, 0.0, 2.0]) {
            L.tien(x, 0, 5.2, [[0.52, 0], [0.55, 0.35], [0.44, 0.4]], '#334155', 0, { n: 24 });
            L.tien(x, 0.4, 5.2, [[0.38, 0], [0.38, 2.25]], x === 0 ? '#10b981' : '#38bdf8', 6, { n: 24 });
            L.tien(x, 2.65, 5.2, [[0.55, 0], [0.52, 0.35], [0, 0.38]], '#334155', 0, { n: 24 });
          }
          // Bàn điều chế thuốc tái tạo
          L.hop(-1.4, 0, 3.6, 1.4, 0.85, 4.2, '#1e293b');
          L.hop(-1.2, 0.86, 3.65, 1.2, 0.92, 4.15, '#34d399', 6);
        }
      };
      NOI_.phong_lab_sinh_hoc = ['phong lab', 'phòng lab', 'phong nghien cuu', 'phòng nghiên cứu', 'vien nghien cuu', 'viện nghiên cứu', 'phong thi nghiem sinh hoc', 'phong che tao thuoc', 'buong tai tao', 'buồng tái tạo', 'buong dong lanh', 'khoang sinh hoc'];

      KHO.xuong_robot = {
        ten: 'Xưởng Chế Tạo Chiến Binh Robot', kenh: 'hanhdong', buoi: ['dem'], toi: 1,
        den: [0.0, 3.9, 2.0], sang: 2.1, troi: 0, loc: 'dem', nui: 0,
        cam: { y: 1.42 }, hat: ['bui'],
        quang: [[-2.2, 2.4, 4.8, 2.0, '56,189,248', 0.50], [2.2, 2.4, 4.8, 2.0, '245,158,11', 0.50]],
        dung(L) {
          if (typeof phongHop === 'function') phongHop(L, { x: 4.2, z: 7.4, h: 4.4, t: '#18202c', s: '#101620', sm: 0 });
          else L.hop(-4.5, -0.1, -1, 4.5, 0, 8.5, '#101620');
          // 2 khoang treo khung giáp Robot + đường ray phát sáng
          L.hop(-0.18, 0.01, 0.5, 0.18, 0.03, 6.8, '#38bdf8', 6);
          for (const x of [-2.4, 2.4]) {
            L.hop(x - 0.65, 0, 4.4, x + 0.65, 0.25, 5.8, '#334155');
            L.hop(x - 0.45, 0.25, 4.8, x + 0.45, 2.6, 5.4, '#475569');
            L.hop(x - 0.18, 1.35, 4.74, x + 0.18, 1.75, 4.8, '#38bdf8', 6);
            L.hop(x - 0.72, 3.4, 4.2, x + 0.72, 3.6, 5.9, '#f59e0b', 6);
          }
        }
      };
      NOI_.xuong_robot = ['xuong robot', 'xưởng robot', 'xuong co khi', 'xưởng cơ khí', 'nha may robot', 'nhà máy robot', 'khoang lap rap', 'khoang lắp ráp', 'can cu robot', 'căn cứ robot', 'xuong che tao', 'xưởng chế tạo', 'bai robot'];

      KHO.thanh_pho_dong_bang = {
        ten: 'Thành Phố Đóng Băng Đổ Nát', kenh: 'hanhdong', buoi: ['dem', 'sang'], ngoaiTroi: 1, toi: 1,
        den: [0.3, 4.0, 1.4], sang: 2.0, troi: 1, loc: 'dem', nui: 1,
        cam: { y: 1.40, z: -1.1 }, hat: ['bui'],
        quang: [[0.0, 2.8, 6.4, 3.2, '147,197,253', 0.48], [-2.2, 1.8, 4.8, 1.8, '56,189,248', 0.35]],
        dung(L) {
          L.hop(-9, -0.2, -2, 9, 0, 15, '#cbd5e1');
          L.hop(-1.8, 0.01, -1, 1.8, 0.03, 13, '#94a3b8');
          for (const [x, z, h, w] of [[-3.1, 4.8, 5.2, 0.95], [3.2, 5.4, 4.6, 0.90], [-2.6, 8.6, 6.0, 1.1], [2.7, 9.0, 5.2, 1.0]]) {
            L.hop(x - w, 0, z - w, x + w, h, z + w, '#475569');
            L.hop(x - w * 1.04, h - 0.35, z - w * 1.04, x + w * 1.04, h + 0.15, z + w * 1.04, '#e0f2fe');
            L.hop(x - w * 0.65, 1.1, z - w - 0.04, x + w * 0.65, h - 0.8, z - w, '#bae6fd', 6);
          }
        }
      };
      NOI_.thanh_pho_dong_bang = ['thanh pho dong bang', 'thành phố đóng băng', 'do thi bang gia', 'đô thị băng giá', 'phe tich bang', 'phế tích băng', 'thanh pho tuyet', 'thành phố tuyết', 'thanh pho mua dong', 'pho tuyet'];

      KHO.dong_bang_co = {
        ten: 'Hang Băng Pha Lê / Lõi Địa Nhiệt', kenh: 'hanhdong', buoi: ['dem'], ngoaiTroi: 0, toi: 1,
        den: [0.0, 3.6, 2.0], sang: 1.95, troi: 0, loc: 'dem', nui: 0,
        cam: { y: 1.38 }, hat: ['bui'],
        quang: [[0.0, 2.2, 5.4, 2.8, '56,189,248', 0.56], [0.0, 0.8, 6.2, 2.2, '249,115,22', 0.42]],
        dung(L) {
          L.hop(-8, -0.2, -2, 8, 0, 14, '#0c2138');
          L.hop(-0.4, 0.01, 2.2, 0.4, 0.035, 11.0, '#f97316', 6);
          for (const [x, z, h] of [[-2.6, 4.4, 4.4], [2.7, 4.8, 4.2], [-1.8, 7.2, 5.2], [2.0, 7.5, 4.8]]) {
            L.hop(x - 0.52, 0, z - 0.52, x + 0.52, h, z + 0.52, '#38bdf8');
            L.hop(x - 0.16, 0.6, z - 0.56, x + 0.16, h - 0.4, z - 0.52, '#e0f2fe', 6);
          }
        }
      };
      NOI_.dong_bang_co = ['hang bang', 'hang băng', 'dong bang co', 'động băng', 'vuc bang', 'vực băng', 'hem nui bang', 'hẻm núi băng', 'loi dia nhiet', 'lõi địa nhiệt', 'mo bang', 'ho dong bang', 'hồ đóng băng'];

      // === XÓA SẠCH 100% CHỮ TRUNG ĐÀI LOAN KHỎI TOÀN BỘ 12 MAP GỐC + PHỐ ĐÊM NGOÀI CỬA SỔ ===
      if (typeof o_ === 'function' && typeof cu === 'function') {
        if (KHO.lop_hoc) {
          KHO.lop_hoc.anh = function (g) {
            o_(g, 0, 0, 1500, 560, '#1f4d3d');
            o_(g, 24, 24, 1452, 512, '#245946');
            cu(g, 'LỚP 11A1 — ĐOÀN KẾT & BẢN LĨNH', 750, 175, 76, '#f6f3e4', 'T', 800);
            cu(g, 'Không im lặng trước cái xấu', 750, 310, 54, '#fde68a', 'T', 700);
            cu(g, 'HỌC TẬP · RÈN LUYỆN · BẢO VỆ BẠN BÈ', 750, 445, 42, '#bbf7d0', 'T', 700);
            g.fillStyle = '#fff'; g.beginPath(); g.arc(200, 800, 190, 0, 7); g.fill();
            g.lineWidth = 22; g.strokeStyle = '#3a4256'; g.stroke();
            for (let i = 0; i < 12; i++) { const a = i * 0.5236; o_(g, 200 + Math.cos(a) * 150 - 6, 800 + Math.sin(a) * 150 - 6, 12, 12, '#3a4256'); }
            g.lineWidth = 14; g.beginPath(); g.moveTo(200, 800); g.lineTo(200, 690); g.moveTo(200, 800); g.lineTo(290, 840); g.stroke();
            o_(g, 420, 600, 600, 420, '#e8dcc0');
            for (let i = 0; i < 8; i++) {
              o_(g, 440 + (i % 4) * 142, 620 + (i / 4 | 0) * 200, 124, 180, ['#fff', '#ffe4e0', '#e4f0ff', '#f0ffe0'][i % 4]);
              for (let k = 0; k < 4; k++) o_(g, 455 + (i % 4) * 142, 650 + (i / 4 | 0) * 200 + k * 30, 90, 8, '#9a94b0');
            }
          };
        }
        if (KHO.pho_dem) {
          // Khớp chính xác UV của canh_duhoc.js: 8 biển dọc (x=i*250, y=0, 240x1000) + 6 biển ngang (x=(i%2)*1000, y=1020+(i/2|0)*220, 990x210)
          KHO.pho_dem.anh = function (g) {
            [['TRÀ', 'CHANH', '#ff5a8a'], ['PHỞ', 'ĐÊM', '#ffb13d'], ['GAME', '24H', '#5ff0ff'], ['NHÀ', 'THUỐC', '#7dff9a'], ['LẨU', 'NƯỚNG', '#ff5a4a'], ['HÁT', 'LIVE', '#c98aff'], ['BÚN', 'CHẢ', '#ffd35a'], ['QUÁN', 'NƯỚC', '#5fb8ff']].forEach(([a, b, c], i) => {
              const x = i * 250;
              o_(g, x, 0, 240, 1000, '#14112c');
              g.lineWidth = 14; g.strokeStyle = c; g.strokeRect(x + 12, 12, 216, 976);
              cu(g, a, x + 120, 380, 68, c, 'T', 900);
              cu(g, b, x + 120, 560, 64, '#ffffff', 'T', 900);
              cu(g, '24H', x + 120, 740, 54, c, 'T', 800);
            });
            [['PHỐ ĐÊM VIỆT NAM', '#d8362c', '#ffe08a'], ['TRÀ CHANH · ĂN VẶT', '#f0a020', '#3a1408'], ['SIÊU THỊ MINI 24H', '#1f9a6a', '#ffffff'], ['PHỞ BÒ · BÚN CHẢ', '#b5322c', '#fff2d0'], ['TRÁI CÂY TƯƠI', '#4c9a3a', '#fff6a0'], ['NHÀ SÁCH · VĂN PHÒNG', '#2f6fb8', '#ffffff']].forEach(([s, a, b], i) => {
              const x = (i % 2) * 1000, y = 1020 + (i / 2 | 0) * 220;
              o_(g, x, y, 990, 210, a);
              cu(g, s, x + 495, y + 108, 76, b, 'T', 900);
            });
          };
        }
        if (KHO.ga_tau) {
          KHO.ga_tau.anh = function (g) {
            o_(g, 0, 0, 1500, 300, '#1c2a48');
            o_(g, 0, 250, 1500, 50, '#d8362c');
            cu(g, 'NHÀ GA TRUNG TÂM', 750, 122, 108, '#fff', 'T', 900);
            cu(g, 'CENTRAL STATION · TUYẾN SỐ 1', 750, 212, 46, '#cfe0ff', 'T', 700);
            o_(g, 0, 320, 700, 240, '#0c1424');
            cu(g, 'CHUYẾN KẾ · 2 PHÚT', 350, 440, 62, '#ffb13d', 'T', 900);
            o_(g, 720, 320, 500, 700, '#fff'); o_(g, 720, 320, 500, 130, '#d8362c'); cu(g, 'METRO', 970, 388, 84, '#fff', 'T', 900);
            g.lineWidth = 16;
            [['#d8362c', 560, 900], ['#2f6fb8', 640, 860], ['#1f9a6a', 760, 940], ['#e8a02c', 850, 780]].forEach(([c, y, x], i) => {
              g.strokeStyle = c; g.beginPath(); g.moveTo(760, y); g.lineTo(x, y); g.lineTo(x + 120, y + (i % 2 ? 120 : -60)); g.lineTo(1180, y + (i % 2 ? 120 : -60)); g.stroke();
            });
            o_(g, 0, 580, 600, 440, '#1e3a5f');
            cu(g, 'AN TOÀN', 300, 730, 88, '#fde047', 'T', 900);
            cu(g, 'VĂN MINH ĐÔ THỊ', 300, 855, 48, '#e2e8f0', 'T', 700);
          };
        }
        if (KHO.san_bay) {
          KHO.san_bay.anh = function (g) {
            o_(g, 0, 0, 1400, 620, '#10182c');
            cu(g, 'KHỞI HÀNH · DEPARTURES', 700, 60, 58, '#ffd35a', 'T', 900);
            [['VN 218', 'HÀ NỘI', '09:35', 'BOARDING'], ['VN 512', 'TP.HCM', '10:20', 'CỔNG 5'], ['VN 168', 'ĐÀ NẴNG', '11:05', 'ĐÚNG GIỜ'], ['KE 456', 'SEOUL', '11:50', 'ĐÚNG GIỜ'], ['JL 752', 'TOKYO', '12:30', 'CỔNG 9']].forEach((r, i) => r.forEach((s, j) => {
              g.textAlign = 'left';
              cu(g, s, [50, 320, 780, 1020][j], 160 + i * 96, 50, j === 3 ? '#7dff9a' : '#f2f6ff', 'T', 700);
            }));
            g.textAlign = 'center';
            o_(g, 0, 640, 900, 200, '#ffd035'); cu(g, '✈  CỔNG 5 – 12', 450, 745, 96, '#20222e', 'T', 900);
            o_(g, 0, 860, 600, 200, '#1f56a8'); cu(g, 'LÀM THỦ TỤC', 300, 960, 72, '#fff', 'T', 900);
          };
        }
        if (KHO.cua_hang) {
          KHO.cua_hang.anh = function (g) {
            o_(g, 0, 0, 1500, 200, '#1f9a6a'); o_(g, 0, 150, 1500, 30, '#ff8a2c');
            cu(g, 'SIÊU THỊ MINI · 24 GIỜ', 750, 82, 92, '#fff', 'T', 900);
            const C = ['#e2453a', '#f0a030', '#3f8fd0', '#4caf6a', '#8a5ac0', '#f2d23a', '#e87aa0', '#2f6f8a'];
            const LBL = ['TRÀ', 'MÌ', 'KẸO', 'SỮA', 'CƠM', 'BÁNH', 'NƯỚC', 'KEM'];
            for (let r = 0; r < 4; r++) for (let i = 0; i < 14; i++) {
              const x = i * 106, y = 220 + r * 170, c = C[(i * 3 + r) % 8];
              o_(g, x + 4, y + 14, 98, 152, c); o_(g, x + 14, y + 58, 78, 54, '#fff');
              cu(g, LBL[(i + r * 2) % 8], x + 53, y + 86, 26, c, 'T', 900);
            }
            for (let i = 0; i < 14; i++) {
              const x = i * 106; o_(g, x, 920, 104, 300, '#dff4ff');
              g.fillStyle = C[(i * 5) % 8]; g.beginPath(); g.roundRect(x + 22, 980, 60, 230, 18); g.fill();
              o_(g, x + 36, 945, 32, 40, '#fff'); o_(g, x + 22, 1060, 60, 70, '#fff');
            }
            o_(g, 0, 1240, 700, 300, '#d8362c'); cu(g, 'GIẢM 40%', 350, 1390, 112, '#ffe08a', 'T', 900);
            o_(g, 720, 1240, 700, 300, '#fff'); cu(g, 'MÌ NÓNG 25K', 1070, 1390, 92, '#b5322c', 'T', 900);
          };
        }
        if (KHO.xuong) {
          KHO.xuong.anh = function (g) {
            o_(g, 0, 0, 1200, 220, '#1f8a5a'); cu(g, 'AN TOÀN LAO ĐỘNG', 600, 112, 88, '#fff', 'T', 900);
            o_(g, 0, 240, 500, 500, '#ffd035');
            g.fillStyle = '#20222e'; g.beginPath(); g.moveTo(250, 290); g.lineTo(450, 630); g.lineTo(50, 630); g.fill();
            cu(g, '!', 250, 520, 210, '#ffd035', 'T', 900); cu(g, 'CẨN THẬN', 250, 695, 58, '#20222e', 'T', 900);
            o_(g, 520, 240, 500, 500, '#c79a62'); o_(g, 730, 240, 80, 500, '#e4cf9a');
            cu(g, '↑↑', 620, 640, 100, '#5a3a24', 'T', 900); cu(g, 'DỄ VỠ', 900, 640, 64, '#5a3a24', 'T', 900);
            o_(g, 0, 760, 1200, 120, '#ffd035'); g.fillStyle = '#20222e';
            for (let i = -1; i < 20; i++) { g.beginPath(); g.moveTo(i * 80, 880); g.lineTo(i * 80 + 40, 880); g.lineTo(i * 80 + 100, 760); g.lineTo(i * 80 + 60, 760); g.fill(); }
          };
        }
        if (KHO.van_phong) {
          KHO.van_phong.anh = function (g) {
            o_(g, 0, 0, 1500, 300, '#1e293b'); cu(g, 'VĂN PHÒNG ĐIỀU HÀNH', 750, 125, 104, '#f8fafc', 'T', 900);
            cu(g, 'Tập Đoàn Công Nghệ & Đầu Tư', 750, 232, 56, '#fbbf24', 'T', 700);
            o_(g, 0, 320, 900, 620, '#dbeafe'); cu(g, 'BẢN ĐỒ CHIẾN LƯỢC', 450, 620, 58, '#1e3a8a', 'T', 900);
            o_(g, 920, 320, 700, 440, '#f8fbff'); cu(g, 'KẾ HOẠCH', 1270, 390, 62, '#1e3a8a', 'T', 900);
            ['1. Khảo sát thực địa', '2. Phân tích dữ liệu', '3. Phương án tối ưu', '4. Triển khai dự án'].forEach((s, i) => cu(g, s, 1270, 470 + i * 66, 38, '#334155', 'T', 700));
          };
        }
        if (KHO.quan_mi) {
          KHO.quan_mi.anh = function (g) {
            o_(g, 0, 0, 1500, 330, '#8e1f22'); g.lineWidth = 16; g.strokeStyle = '#f0c25a'; g.strokeRect(22, 22, 1456, 286);
            cu(g, 'QUÁN PHỞ & MÌ ĐÊM', 750, 172, 118, '#ffe08a', 'T', 900);
            [['PHỞ BÒ', '45K'], ['BÚN CHẢ', '40K'], ['MÌ XÀO', '35K'], ['CƠM RANG', '35K'], ['HỦ TIẾU', '40K'], ['TRÀ ĐÁ', '5K']].forEach(([a, b], i) => {
              const x = i * 200; o_(g, x, 350, 190, 560, '#f1dcae'); g.strokeStyle = '#8a5a30'; g.lineWidth = 12; g.strokeRect(x + 8, 358, 174, 544);
              const ws = a.split(' ');
              ws.forEach((w, j) => cu(g, w, x + 95, 480 + j * 115, 46, '#2f1c1c', 'T', 900));
              cu(g, b, x + 95, 830, 62, '#c5302a', 'T', 900);
            });
            o_(g, 0, 930, 800, 560, '#23403a'); g.strokeStyle = '#a8713f'; g.lineWidth = 26; g.strokeRect(13, 943, 774, 534);
            cu(g, 'MÓN ĐẶC BIỆT', 400, 1045, 76, '#f6f3e4', 'T', 900);
            cu(g, 'GIẢM 10% HỌC SINH', 400, 1170, 58, '#ffd98a', 'T', 800);
            cu(g, 'MỞ CỬA ĐẾN 2H SÁNG', 400, 1290, 54, '#f6f3e4', 'T', 800);
            o_(g, 820, 930, 200, 260, '#c5302a'); o_(g, 820, 990, 200, 130, '#ffe9b8'); cu(g, 'CAY', 920, 1058, 56, '#c5302a', 'T', 900);
          };
        }
        if (KHO.phong_giat) {
          KHO.phong_giat.anh = function (g) {
            o_(g, 0, 0, 1400, 220, '#1f8fa8'); o_(g, 0, 186, 1400, 20, '#ffd35a');
            cu(g, 'GIẶT SẤY TỰ ĐỘNG 24H', 700, 98, 86, '#fff', 'T', 900);
            o_(g, 0, 240, 460, 620, '#fff'); o_(g, 0, 240, 460, 110, '#e2483a'); cu(g, 'CÁCH DÙNG', 230, 297, 56, '#fff', 'T', 900);
            ['1. Bỏ đồ vào', '2. Đóng cửa', '3. Bỏ xu', '4. Bấm nút'].forEach((s, i) => cu(g, s, 230, 430 + i * 105, 48, '#2a2c40', 'T', 700));
            for (let i = 0; i < 4; i++) {
              const x = 480 + i * 150;
              o_(g, x, 240, 140, 200, ['#3f8fd0', '#e87aa0', '#4caf6a', '#f0a030'][i]);
              o_(g, x + 14, 300, 112, 86, '#fff');
              cu(g, ['GIẶT', 'XẢ', 'TRẮNG', 'THƠM'][i], x + 70, 345, 30, ['#1f56a8', '#b03a6a', '#2a6a3a', '#a85a10'][i], 'T', 900);
            }
            o_(g, 480, 470, 420, 170, '#1a2230'); cu(g, '0:35', 690, 560, 124, '#7dff9a', 'T', 900);
            o_(g, 480, 660, 420, 170, '#1a2230'); cu(g, 'SẤY', 690, 750, 96, '#ff6a5a', 'T', 900);
          };
        }
        if (KHO.nha_ba_chu) {
          const _origNbcAnh = KHO.nha_ba_chu.anh;
          KHO.nha_ba_chu.anh = function (g, b) {
            if (typeof _origNbcAnh === 'function') _origNbcAnh(g, b);
            o_(g, 0, 0, 420, 900, '#e9d8b0'); o_(g, 30, 60, 360, 780, '#fdf8ea');
            cu(g, 'BÌNH', 210, 250, 108, '#2a1c22', 'T', 900);
            cu(g, 'AN', 210, 440, 116, '#2a1c22', 'T', 900);
            cu(g, 'HẠNH PHÚC', 210, 670, 58, '#b5322c', 'T', 900);
          };
        }
        if (KHO.nha_que_trong) {
          const _origNqtAnh = KHO.nha_que_trong.anh;
          KHO.nha_que_trong.anh = function (g, b) {
            if (typeof _origNqtAnh === 'function') _origNqtAnh(g, b);
            o_(g, 120, 820, 360, 360, '#a02a28');
            cu(g, 'PHÚC', 300, 1000, 108, '#ffd35a', 'T', 900);
          };
        }
        if (KHO.cung_vua) {
          const _origCvAnh = KHO.cung_vua.anh;
          KHO.cung_vua.anh = function (g, b) {
            if (typeof _origCvAnh === 'function') _origCvAnh(g, b);
            o_(g, 1220, 0, 800, 300, '#7a1a18');
            g.lineWidth = 16; g.strokeStyle = '#f0c25a'; g.strokeRect(1236, 16, 768, 268);
            cu(g, 'CHÍNH ĐẠI', 1620, 112, 86, '#ffe08a', 'T', 900);
            cu(g, 'QUANG MINH', 1620, 212, 76, '#ffe08a', 'T', 900);
          };
        }
        if (KHO.san_rong) {
          KHO.san_rong.anh = function (g) {
            o_(g, 0, 0, 900, 220, '#1f4a8a');
            g.lineWidth = 10; g.strokeStyle = '#f0c25a'; g.strokeRect(14, 14, 872, 192);
            cu(g, 'ĐIỆN THÁI HÒA', 450, 115, 96, '#ffe08a', 'T', 900);
          };
        }
      }

      // Xóa chữ Trung ngoài cửa sổ phòng trọ/quán đêm (phoDem trong phongtro.js)
      if (typeof window.phoDem === 'function' && typeof cvs === 'function') {
        window.phoDem = function () {
          const w = 1700, h = 1700, c = cvs(w, h), g = c.getContext('2d');
          const R = typeof sr === 'function' ? sr(12) : () => Math.random();
          const G = g.createLinearGradient(0, 0, 0, h);
          G.addColorStop(0, '#0f1440'); G.addColorStop(0.5, '#2a2a72'); G.addColorStop(1, '#7a3f86');
          g.fillStyle = G; g.fillRect(0, 0, w, h);
          for (let l = 0; l < 3; l++) {
            let x = -40;
            while (x < w) {
              const bw = 90 + R() * 130, bh = [760, 560, 380][l] * (0.7 + 0.6 * R()), y = h - bh - 250 + l * 150;
              g.fillStyle = ['#262a66', '#1b1d4e', '#12123a'][l]; g.fillRect(x, y, bw, h);
              for (let a = x + 12; a < x + bw - 18; a += 24) for (let b = y + 16; b < h; b += 34) if (R() < 0.42) {
                g.fillStyle = ['#ffd27a', '#ffb35a', '#9fd8ff', '#ffe9b0'][(R() * 4) | 0];
                g.globalAlpha = 0.35 + 0.6 * R(); g.fillRect(a, b, 13, 18);
              }
              g.globalAlpha = 1; x += bw + 6;
            }
          }
          const bienV = (x, y, bw, bh, m, lines) => {
            g.save(); g.shadowColor = m; g.shadowBlur = 40;
            g.fillStyle = '#170f33'; g.fillRect(x, y, bw, bh);
            g.lineWidth = 8; g.strokeStyle = m; g.strokeRect(x, y, bw, bh);
            g.fillStyle = m; g.font = '900 34px T, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
            lines.forEach((ln, idx) => g.fillText(ln, x + bw / 2, y + bh / (lines.length + 1) * (idx + 1)));
            g.restore();
          };
          bienV(210, 900, 140, 380, '#ff4f8f', ['PHỞ', 'ĐÊM', '24H']);
          bienV(520, 1040, 120, 240, '#5ff0ff', ['NHÀ', 'THUỐC']);
          bienV(860, 960, 130, 330, '#ffb13d', ['TRÀ', 'SỮA']);
          bienV(1440, 900, 140, 360, '#ff5a4a', ['CÀ', 'PHÊ', '24H']);
          for (let i = 0; i < 65; i++) {
            g.globalAlpha = 0.16 + 0.3 * R();
            g.fillStyle = ['#ffcf6a', '#ff6f9a', '#7fe0ff', '#ffa04a'][(R() * 4) | 0];
            g.beginPath(); g.arc(R() * w, h - 520 + R() * 460, 8 + R() * 28, 0, 7); g.fill();
          }
          g.globalAlpha = 1;
          return c;
        };
      }
    }
  } catch (e) {
    console.warn('[vsub_pro_vfx] KHO register warn:', e);
  }

  // =========================================================================
  // 3B. HOOK moCanh + veCanh + matNguoi: NỀN ANIME VẼ TAY PARALLAX + DEPTH-SANDWICH LUA/DAI + WEBGL RIM + MẮT PHÁT SÁNG + GỠ BALO THỪA
  // =========================================================================
  const _origMoCanh = window.moCanh;
  if (typeof _origMoCanh === 'function') {
    window.moCanh = function (id, buoi) {
      const S = _origMoCanh(id, buoi);
      if (S) {
        S.__id = id;
        if (_VSUB_MAP_BG[id]) {
          S.__bgCfg = _VSUB_MAP_BG[id];
          S.bongDat = 1;
        }
      }
      return S;
    };
  }

  function _drawPaintedParallaxBg(q, img, cam, t, cfg, W_, H_) {
    const iw = img.naturalWidth || img.width || 2420;
    const ih = img.naturalHeight || img.height || 1351;
    // Khóa vùng cắt tối đa 84% bên trái -> 100% loại bỏ dấu sparkle nhỏ ở góc dưới phải!
    const safeW = iw * 0.84;
    const aspect = W_ / Math.max(1, H_);
    const baseF = aspect > 1.2 ? 840 : 1300;
    const zoom = Math.min(1.42, Math.max(1.03, ((cam && cam.f) || baseF) / baseF));
    let sh = Math.min(ih, ih / zoom);
    let sw = sh * aspect;
    if (sw > safeW * 0.96) {
      sw = safeW * 0.96;
      sh = Math.min(ih, sw / aspect);
    }
    const maxSx = Math.max(0, safeW - sw);
    const camX = (cam && typeof cam.x === 'number') ? cam.x : 0;
    const sway = Math.sin(t * 0.72) * (aspect > 1.2 ? 12 : 14);
    const sx = Math.max(0, Math.min(maxSx, (safeW - sw) * 0.5 + camX * (aspect > 1.2 ? 110 : 160) + sway));
    const horCenter = H_ * 0.5;
    const horShift = (cam && typeof cam.hor === 'number') ? (cam.hor - horCenter) * 0.14 : 0;
    const sy = Math.max(0, Math.min(ih - sh, (ih - sh) * 0.5 - horShift + Math.cos(t * 0.58) * 5));
    q.drawImage(img, sx, sy, sw, sh, 0, 0, W_, H_);
    if (cfg && cfg.tint) {
      q.save();
      q.fillStyle = cfg.tint;
      q.fillRect(0, 0, W_, H_);
      q.restore();
    }
  }

  // =========================================================================
  // 3C. ANTI-STUTTER & WIDESCREEN 720p (1280x720) HOOKS: nenTroi + mayQuay + tuThe + dien_
  // =========================================================================
  const _origNenTroi = window.nenTroi;
  if (typeof _origNenTroi === 'function') {
    window.nenTroi = function (g, cam, S, mo, t) {
      const W_ = typeof W === 'number' ? W : 1280;
      const H_ = typeof H === 'number' ? H : 720;
      if (W_ <= H_ || typeof troiBuoi !== 'function' || typeof BUOI !== 'object') {
        return _origNenTroi(g, cam, S, mo, t);
      }
      const locKey = (BUOI[S.b] && BUOI[S.b].loc) || S.loc || 'chieu';
      const K = troiBuoi(locKey);
      const h = cam.hor;
      const z = Math.pow(Math.max(400, cam.f) / 1350, 0.52);
      const lw = typeof LW === 'number' ? LW : 2600;
      const ct = typeof CT === 'number' ? CT : 1500;
      g.save();
      if (mo) g.filter = `blur(${mo}px)`;
      g.drawImage(K.t, 0, 0, W_, H_);
      const lop = (c, d, s, dy, dr = 0) => {
        const w = lw * s;
        const x = ((-cam.x * cam.f / d - w / 2 + W_ / 2 + ((S.dx || 0) + dr) * s) % w + w) % w;
        for (const qx of [x - w, x]) {
          if (qx < W_ && qx + w > 0) g.drawImage(c, qx, h + dy - ct * s, w, 1700 * s);
        }
      };
      if (S.may !== 0) lop(K.m, 260, 0.85 * z, 18, t * 7);
      if (S.nui !== 0) lop(K.n, 120, 0.72 * z, 6);
      if (S.lang) lop(K.l, 52, 0.65 * z, 10);
      const col = (BUOI[locKey] && BUOI[locKey].mauSuong) || [0.75, 0.82, 0.92];
      const rgba = a => `rgba(${col.map(v => (v * 255) | 0)},${a})`;
      const G = g.createLinearGradient(0, h - 180 * z, 0, h + 30);
      G.addColorStop(0, rgba(0));
      G.addColorStop(1, rgba(0.55));
      g.fillStyle = G;
      g.fillRect(0, Math.max(0, h - 180 * z), W_, H_);
      g.restore();
    };
  }

  // True 3D Widescreen (1280x720) Camera + Silky Continuous 3D Breathing/Push-In (ZERO blurry 2D self-blit, ZERO 0.15s pop!)
  const _origMayQuay = window.mayQuay;
  if (typeof _origMayQuay === 'function') {
    window.mayQuay = function (s, c, D, P, t) {
      const W_ = typeof W === 'number' ? W : 1280;
      const H_ = typeof H === 'number' ? H : 720;
      const isWide = W_ > H_;
      const u = Math.max(0, t - (s.t0 || 0));
      const durS = Math.max(0.65, (s.t1 || u + 1) - (s.t0 || 0));
      const ease = _easeInOutCubic(Math.min(1, u / durS));
      const ramp = _easeInOutCubic(Math.min(1, u / 0.36));
      const seed = (s.i || 0) * 1.37;
      let cam;
      if (isWide) {
        const dCam = (D && D.cam) || {};
        const goc = {
          x: typeof dCam.x === 'number' ? dCam.x : 0,
          y: typeof dCam.y === 'number' ? Math.min(1.36, dCam.y) : 1.24,
          z: typeof dCam.z === 'number' ? dCam.z : -1.15,
          f: 760,
          hor: 392,
        };
        const dau = p => {
          const q_ = typeof dien_ === 'function' ? dien_(p, s.t0 + 0.05) : { x: p.cho ? p.cho.x : 0, z: p.cho ? p.cho.z : 3 };
          const v = q_.van ? q_.van(s.k === 'rong' ? t : s.t1) : q_;
          let gv = 0;
          for (const e of (p.ev || [])) {
            if (e.t > s.t1 - 0.2) break;
            gv = e.cu && e.cu.includes('quỳ') ? 0.31 : (e.cu && e.cu.includes('ngồi') ? 0.24 : 0);
          }
          const sc = (typeof VAI !== 'undefined' && VAI[p.vai] && VAI[p.vai].sc) || 1;
          return { x: v.x, z: v.z, y: (1.50 - gv) * sc };
        };
        if (s.k === 'rong' || !P || !P.length) {
          const h = (P || []).map(dau);
          const mx = h.length ? h.reduce((a, b) => a + b.x, 0) / h.length : 0;
          cam = {
            ...goc,
            x: goc.x + mx * 0.35 * (0.65 + 0.35 * ease) + (s.x0 || 0) * 0.08 * (ease - 0.5),
            z: goc.z + 0.14 + 0.34 * ease,
            f: goc.f * (1 + 0.025 * ease),
          };
        } else {
          const N = s.ai ? P.filter(p => s.ai.includes(p.ten)) : P;
          let H_pts = (N.length ? N : P).map(dau);
          if (s.k === 'nhom' && H_pts.length < 2) H_pts = P.map(dau);
          const xa = Math.min(...H_pts.map(h => h.x));
          const xb = Math.max(...H_pts.map(h => h.x));
          const cx = (xa + xb) * 0.5;
          const cz = H_pts.reduce((a, b) => a + b.z, 0) / H_pts.length;
          const yy = H_pts.reduce((a, b) => a + b.y, 0) / H_pts.length;
          let f, sc_, Y, cy;
          if (s.k === 'can' && H_pts.length === 1) {
            f = 1120; sc_ = 515; Y = 258; cy = 1.32;
          } else if (s.k === 'trung' && H_pts.length === 1) {
            f = 920; sc_ = 365; Y = 232; cy = 1.28;
          } else {
            f = 840; sc_ = Math.min(325, W_ / (xb - xa + 1.45)); Y = 238; cy = 1.24;
          }
          const dz = f / sc_;
          const push = 1 + (s.k === 'can' ? 0.055 : 0.032) * ease;
          const hor = Y + (yy - cy) * sc_;
          cam = { x: cx, y: cy, z: cz - dz, f: f * push, hor, tinh: 1 };
        }
      } else {
        cam = _origMayQuay(s, c, D, P, t);
        if (cam && cam.tinh) {
          cam = { ...cam, f: cam.f * (1 + (s.k === 'can' ? 0.048 : 0.026) * ease) };
        }
      }
      if (cam) {
        // Thở máy quay 3D siêu mượt liên tục ở 24 FPS (tăng dần từ 0 tại s.t0 -> 0% giật/khựng!)
        cam.x += Math.sin(t * 0.85 + seed) * 0.016 * ramp;
        cam.y += Math.cos(t * 0.68 + seed) * 0.009 * ramp;
      }
      return cam;
    };
  }

  // Khử lỗi giật/nhảy tay tức thời (`cat: 1` khiến x = u + 0.24 nhảy phóc 82% ngay khung đầu!)
  const _origTuThe = window.tuThe;
  if (typeof _origTuThe === 'function') {
    window.tuThe = function (P, t) {
      if (P && Array.isArray(P.ev) && P.ev.length > 1) {
        let needsSmooth = false;
        for (let i = 1; i < P.ev.length; i++) {
          const ev = P.ev[i];
          if (ev && ev.cat && !(Array.isArray(ev.cu) && ev.cu.some(k => k === 'ngồi' || k === 'quỳ'))) {
            needsSmooth = true;
            break;
          }
        }
        if (needsSmooth) {
          const smoothEv = P.ev.map((ev, idx) => {
            if (idx > 0 && ev && ev.cat && !(Array.isArray(ev.cu) && ev.cu.some(k => k === 'ngồi' || k === 'quỳ'))) {
              return { ...ev, cat: 0 };
            }
            return ev;
          });
          return _origTuThe({ ...P, ev: smoothEv }, t);
        }
      }
      return _origTuThe(P, t);
    };
  }

  // Khử chạy/đi tuyến tính bị khựng đầu-cuối: nâng cấp `q.van(t)` sang gia tốc cubic ease-in-out êm ái!
  const _origDien_ = window.dien_;
  if (typeof _origDien_ === 'function') {
    window.dien_ = function (p, t) {
      const q = _origDien_(p, t);
      if (q && q.van && p && Array.isArray(p.di) && p.di.length) {
        const D = [...p.di].reverse().find(d => t >= d.t - (d.het ? 0 : 0.3) && !(d.het && t >= d.het));
        if (D) {
          q.van = function (tt) {
            const u = tt - D.t;
            const T = Math.max(0.18, D.d || 0.5);
            const L = Math.abs(D.x1 - D.x0);
            const s = D.x1 > D.x0 ? -1 : 1;
            const raw = Math.max(0, Math.min(1, u / T));
            const k = _easeInOutCubic(raw);
            const x = D.x0 + (D.x1 - D.x0) * k;
            const rampIn = Math.min(1, Math.max(0, u / Math.min(0.24, T * 0.32)));
            const rampOut = Math.min(1, Math.max(0, (T - u) / Math.min(0.24, T * 0.32)));
            const w = L < 0.05 ? 0 : _easeInOutCubic(rampIn) * _easeInOutCubic(rampOut);
            return { x, z: q.z, w, phi: L * k / (D.chay ? 0.87 : 0.667), yaw: s * 1.12, chay: D.chay };
          };
        }
      }
      return q;
    };
  }

  function _skillRimAndPalette(skKey) {
    if (skKey === 'lua_rong' || skKey === 'vu_no') {
      return {
        rim: [1.0, 0.56, 0.14], eye: '#fb923c',
        fire: ['#ff4810', '#ffa828', '#fff5cc', '#6a1208'],
        rib: ['#ffd23a', '#ffffff', '#ff5a2a', '#fff3c0', '#ff2f6e'],
      };
    }
    if (skKey === 'nang_luong' || skKey === 'doi_chuong') {
      return {
        rim: [0.18, 1.0, 0.64], eye: '#34d399',
        fire: ['#059669', '#34d399', '#ecfdf5', '#064e3b'],
        rib: ['#34d399', '#ffffff', '#38bdf8', '#a7f3d0', '#10b981'],
      };
    }
    if (skKey === 'lanh_dia' || skKey === 'bong_toi' || skKey === 'sao_bang') {
      return {
        rim: [0.95, 0.28, 0.68], eye: '#f43f5e',
        fire: ['#9333ea', '#f43f5e', '#fdf2f8', '#3b0764'],
        rib: ['#f43f5e', '#ffffff', '#a855f7', '#fbcfe8', '#38bdf8'],
      };
    }
    if (skKey === 'hao_quang' || skKey === 'ma_phap') {
      return {
        rim: [1.0, 0.88, 0.30], eye: '#fde047',
        fire: ['#d97706', '#fbbf24', '#fefce8', '#78350f'],
        rib: ['#fde047', '#ffffff', '#fbbf24', '#fef9c3', '#34d399'],
      };
    }
    return {
      rim: [0.28, 0.92, 1.0], eye: '#38bdf8',
      fire: ['#0284c7', '#38bdf8', '#f0f9ff', '#0c4a6e'],
      rib: ['#38bdf8', '#ffffff', '#7dd3fc', '#e0f2fe', '#a855f7'],
    };
  }

  const _origVeCanh = window.veCanh;
  if (typeof _origVeCanh === 'function') {
    window.veCanh = function (S, g, cam, nguoi, t, o = {}) {
      const cfg = S && S.__bgCfg;
      const bgImg = cfg && _VSUB_BG_IMGS[cfg.file];
      const usePainted = !!(bgImg && bgImg.complete && (bgImg.naturalWidth || bgImg.width) > 0);
      const allowBalo = /^(san_bay|ga_tau)$/.test((S && S.__id) || '') && !_VSUB_NO_MAGIC;
      const cleanNguoi = Array.isArray(nguoi) ? nguoi.map(n => (n && n.balo && !allowBalo) ? { ...n, balo: 0 } : n) : [];
      const curVfx = (!_VSUB_NO_MAGIC && window.__VSUB_CUR_VFX) ? window.__VSUB_CUR_VFX : null;
      const inSil = !!window.__VSUB_SILHOUETTE;
      const hasDepthFx = !!(curVfx && typeof pj === 'function' && (typeof lua === 'function' || typeof dai === 'function'));

      // Khử lỗi giật nền 3 FPS của may.js (`giu: Math.floor(u*3)`): luôn vẽ nền mượt toàn tốc 24 FPS!
      const smoothO = (o && o.giu) ? { ...o, giu: undefined } : o;
      // Nếu không dùng painted bg VÀ không có skill depth-sandwich -> gọi bản gốc với cleanNguoi + smoothO (gỡ balo thừa + mượt 24fps!)
      if (!usePainted && !hasDepthFx && !inSil) {
        return _origVeCanh(S, g, cam, cleanNguoi, t, smoothO);
      }

      const W_ = typeof W === 'number' ? W : 1280;
      const H_ = typeof H === 'number' ? H : 720;
      const B = {
        ...((typeof BUOI !== 'undefined' && BUOI[S.b]) || {}),
        ...(S.chinh || {}),
        ...((S.theo || {})[S.b] || {}),
      };
      const pal = curVfx ? _skillRimAndPalette(curVfx.key) : null;
      const dynRim = pal ? pal.rim : (B.RIM || [1, 0.85, 0.65]);
      const q = (S.a || (S.a = cvs(W_, H_))).getContext('2d');
      q.setTransform(1, 0, 0, 1, 0, 0);
      q.filter = 'none';
      q.globalAlpha = 1;

      if (usePainted) {
        _drawPaintedParallaxBg(q, bgImg, cam, t, cfg, W_, H_);
        if (o.mo) {
          const m = S.am_ || (S.am_ = cvs(W_ / 2, H_ / 2)), y = m.getContext('2d');
          y.filter = `blur(${o.mo / 2}px)`;
          y.drawImage(S.a, -7, -7, W_ / 2 + 14, H_ / 2 + 14);
          y.filter = 'none';
          g.drawImage(S.am_, 0, 0, W_, H_);
        } else {
          g.drawImage(S.a, 0, 0, W_, H_);
        }
      } else {
        // Luôn vẽ nền 3D theo góc máy thở 3D mới nhất mỗi khung hình (KHÔNG cache giật 3 FPS!)
        S.giu = undefined;
        if (S.nen) S.nen(q, cam, t, S);
        else if (S.troi && typeof nenTroi === 'function') nenTroi(q, cam, S.troi === 1 ? S : { ...S, ...S.troi }, 0, t);
        else { q.fillStyle = '#171233'; q.fillRect(0, 0, W_, H_); }
        if (S.ngoai && S.cua && typeof pj === 'function') {
          const [a0, b1, a1, b0, z] = S.cua, c = pj(cam, [(a0 + a1) / 2, 1.5, z + 5]), sz = 6.4 * c[2], w0 = pj(cam, [a0, b1, z]), w1 = pj(cam, [a1, b0, z]);
          q.save(); q.beginPath(); q.rect(w0[0] - 4, w0[1] - 4, w1[0] - w0[0] + 8, w1[1] - w0[1] + 8); q.clip();
          q.drawImage(S.ngoai, c[0] - sz / 2, c[1] - sz * 0.72, sz, sz); q.restore();
        }
        if (S.P && typeof S.P.ve === 'function') {
          const bong = typeof cauNguoi === 'function' ? cleanNguoi.flatMap(n => cauNguoi(n.d)).slice(0, 40) : [];
          const hs_ = (v, b) => (typeof v === 'object' && v && !Array.isArray(v)) ? v[b] : v;
          q.drawImage(S.P.ve(cam, bong, {
            neo: 0, cw: S.cw || [0, 1.8, 4], cs: hs_(S.cs, S.b) ?? 0,
            den: (hs_(S.sang, S.b) ?? (S.den && S.b !== 'sang' && S.b !== 'chieu' ? 1 : 0)) * (B.trung ? 0 : 1),
            vien: o.vienNen || 2, t, ngoai: S.ngoaiTroi || B.trung || 0,
            huong: B.huong, nang: B.nang, amb: B.amb, mauSuong: B.mauSuong, mauTroi: B.mauTroi,
            suong: S.ngoaiTroi ? B.suong : (S.suong || 0),
          }), 0, 0);
        }
        if (o.mo) {
          const m = S.am_ || (S.am_ = cvs(W_ / 2, H_ / 2)), y = m.getContext('2d');
          y.filter = `blur(${o.mo / 2}px)`; y.drawImage(S.a, -7, -7, W_ / 2 + 14, H_ / 2 + 14); y.filter = 'none';
        }
        g.drawImage(o.mo ? S.am_ : S.a, 0, 0, W_, H_);
      }

      // DEPTH-SANDWICH LAYER A: Lửa vẽ cọ lua() + Dải năng lượng dai(..., false) PHÍA SAU nhân vật 3D!
      let fxPx = W_ * 0.5, fxPy = H_ * 0.52, fxGroundY = H_ * 0.78, fxScale = 1;
      if (hasDepthFx && cleanNguoi.length) {
        const focusN = cleanNguoi[0];
        if (focusN && focusN.d && focusN.d.vt) {
          const vt = focusN.d.vt;
          const pMid = pj(cam, [vt[0], (vt[1] || 0) + 0.95, vt[2]]);
          const pBot = pj(cam, [vt[0], vt[1] || 0, vt[2]]);
          fxPx = pMid[0]; fxPy = pMid[1]; fxGroundY = pBot[1];
          fxScale = Math.max(0.55, Math.min(1.35, (pMid[2] || 420) / 420));
        }
        const fxEnv = Math.max(0.15, Math.min(1, curVfx.env || 0.85));
        g.save();
        g.globalAlpha = fxEnv * 0.88;
        if (typeof lua === 'function' && /^(lua_rong|vu_no|hao_quang|sam_set|doi_chuong|lanh_dia)$/.test(curVfx.key)) {
          lua(g, fxPx - 125 * fxScale, fxGroundY + 12, 300 * fxScale, 760 * fxScale * fxEnv, t, pal.fire, 0);
          lua(g, fxPx + 135 * fxScale, fxGroundY + 14, 280 * fxScale, 680 * fxScale * fxEnv, t, pal.fire, 2.2);
        }
        if (typeof dai === 'function') {
          dai(g, fxPx, fxPy + 60 * fxScale, 310 * fxScale, 460 * fxScale, t, false, pal.rib);
        }
        g.restore();
      }

      // DEPTH-SANDWICH LAYER B: Nhân vật 3D + Bóng tiếp đất + Dynamic WebGL RIM + Vũ khí 3D cầm tay!
      const N = (typeof KN !== 'undefined' && KN) ? KN.N : null;
      if (N && typeof N.ve === 'function') {
        [...cleanNguoi].sort((a, b) => b.d.vt[2] - a.d.vt[2]).forEach(n => {
          N.anh(N.tS, n.ao || aoCua(n.vai));
          if ((S.bongDat || usePainted) && typeof bongDat === 'function') {
            bongDat(g, cam, n.d.vt[0], n.d.vt[2], 0.34 * (n.d.sc || 1), usePainted ? 0.50 : 0.45);
          }
          const vaiObj = (typeof VAI !== 'undefined' && VAI[n.vai]) || (typeof VAI !== 'undefined' && VAI.nam) || {};
          g.drawImage(N.ve(cam, n.d, n.mat(), {
            vien: o.vien || 5,
            khongBaLo: n.balo ? 0 : 1,
            vai: S.ngoaiTroi || !vaiObj.non ? vaiObj : { ...vaiObj, non: 0 },
            phong: usePainted ? null : (S.P ? S.P.tN : null),
            L: B.huong ? [B.huong[0], B.huong[1] * 0.8, -0.62] : [-0.35, 0.72, -0.60],
            MS: B.MS, MB: B.MB, RIM: dynRim, RD: [0.75, 0.5, 0.45],
            tat: n.tat, non: n.non, bong: inSil ? 1 : 0,
          }), 0, 0);
          if (vaiObj.mu && typeof veMu === 'function') veMu(usePainted ? null : S, g, cam, n, B, o);
          if (n.do && !n.d.hc && typeof veCam === 'function') veCam(usePainted ? null : S, g, cam, n, B, o);
        });
      }

      // DEPTH-SANDWICH LAYER C: Dải năng lượng dai(..., true) QUẤN PHÍA TRƯỚC nhân vật 3D!
      if (hasDepthFx && typeof dai === 'function') {
        g.save();
        g.globalAlpha = Math.max(0.15, Math.min(1, curVfx.env || 0.85)) * 0.90;
        dai(g, fxPx, fxPy + 60 * fxScale, 310 * fxScale, 460 * fxScale, t, true, pal.rib);
        g.restore();
      }

      // Khói, ánh sáng volumetric, hạt bay foreground
      if (typeof hoi === 'function') for (const h of S.hoi || []) hoi(g, cam, h, t, h[3]);
      const hs_ = (v, b) => (typeof v === 'object' && v && !Array.isArray(v)) ? v[b] : v;
      if (typeof pj === 'function') {
        g.save(); g.globalCompositeOperation = 'screen';
        for (const [x, y, z, r, m, k = 0.5] of hs_(S.quang, S.b) || []) {
          if (z < cam.z + 0.2) continue;
          const l = pj(cam, [x, y, z]), R_ = r * l[2];
          const G = g.createRadialGradient(l[0], l[1], 2, l[0], l[1], R_);
          G.addColorStop(0, `rgba(${m},${k})`); G.addColorStop(0.2, `rgba(${m},${k * 0.4})`); G.addColorStop(1, `rgba(${m},0)`);
          g.fillStyle = G; g.fillRect(0, 0, W_, H_);
        }
        g.restore();
      }
      if (typeof HAT !== 'undefined') for (const h of hs_(S.hat, S.b) || []) if (HAT[h]) HAT[h](g, cam, t);
      if (S.phu) S.phu(g, cam, t, S);
    };
  }

  // Hook matNguoi: Mắt phát sáng Anime Sakuga + tia lóe ngang khi tung chiêu nặng hoặc cut-in!
  const _origMatNguoi = window.matNguoi;
  if (typeof _origMatNguoi === 'function') {
    window.matNguoi = function (e, o = {}) {
      const fc = _origMatNguoi(e, o);
      const glow = window.__VSUB_EYE_GLOW;
      if (glow && fc && (e !== 'cuoi' && e !== 'het') && !(o && (o.nham || 0) > 0.7)) {
        try {
          const g = fc.getContext('2d');
          g.save();
          g.globalCompositeOperation = 'lighter';
          for (const s of [-1, 1]) {
            const ex = 512 + s * 158, ey = 535;
            const gr = g.createRadialGradient(ex, ey, 6, ex, ey, 72);
            gr.addColorStop(0, '#ffffff');
            gr.addColorStop(0.35, glow);
            gr.addColorStop(1, 'rgba(0,0,0,0)');
            g.fillStyle = gr;
            g.beginPath(); g.arc(ex, ey, 72, 0, 7); g.fill();
            // Tia lóe ngang chuẩn anime khi bộc phát sức mạnh
            const lg = g.createLinearGradient(ex - 115, ey, ex + 115, ey);
            lg.addColorStop(0, 'rgba(0,0,0,0)');
            lg.addColorStop(0.5, '#ffffff');
            lg.addColorStop(1, 'rgba(0,0,0,0)');
            g.fillStyle = lg;
            g.fillRect(ex - 115, ey - 5, 230, 10);
          }
          g.restore();
        } catch (_) {}
      }
      return fc;
    };
  }

  // =========================================================================
  // 4. HOOK docKB & dungKB: TỰ GẮN ĐỘNG TÁC CHIẾN ĐẤU 3D + SẠCH PHỤ ĐỀ + VFX
  // =========================================================================
  const SKILL_TO_POSE = {
    tai_tao: 'tụ khí',
    phao_robot: 'tung chiêu',
    sam_set: 'tung chiêu',
    lua_rong: 'tung chiêu',
    nang_luong: 'tung chiêu',
    doi_chuong: 'tung chiêu',
    kiem_khi: 'vung kiếm',
    lien_hoan_tram: 'vung kiếm',
    hao_quang: 'tụ khí',
    bong_toi: 'bay lên',
    lanh_dia: 'triệu hồi',
    ma_phap: 'triệu hồi',
    bang_gia: 'tung chiêu',
    vu_no: 'tung chiêu',
    toc_do: 'đấm',
    khien: 'đỡ đòn',
    sao_bang: 'bay lên'
  };

  const _origDocKB = window.docKB;
  const _origDungKB = window.dungKB;
  const _origVeKB = window.veKB;
  let _VSUB_ACTIVE_VFX = [];

  function registerRuntimeVaultFromScript(rawText) {
    // Đọc dòng `# VSUB_VAULT: {...}` (may.js bỏ qua dòng `#`) để tự động vẽ & đăng ký nhân vật/map 3D mới ngay lúc render!
    try {
      const lines = String(rawText || '').split(/\r?\n/);
      for (const ln of lines) {
        const tr = ln.trim();
        if (!/^#\s*VSUB_VAULT\s*:/i.test(tr)) continue;
        const jsonPart = tr.replace(/^#\s*VSUB_VAULT\s*:/i, '').trim();
        if (!jsonPart) continue;
        const payload = JSON.parse(jsonPart);
        if (!payload || typeof payload !== 'object') continue;

        if (typeof VAI === 'object' && Array.isArray(payload.chars)) {
          for (const c of payload.chars) {
            if (!c || !c.id) continue;
            const cid = String(c.id);
            const hair = c.hair || '#1e2230';
            const da = c.da || '#fac299';
            const ao = c.ao || '#1e3a5f';
            const qu = c.qu || '#171c28';
            const nu = c.nu ? 1 : 0;
            const goi = Array.isArray(c.goi) && c.goi.length
              ? c.goi.map(x => String(x || '').toLowerCase().trim()).filter(Boolean)
              : [String(c.ten || cid).toLowerCase()];
            VAI[cid] = {
              ...(VAI[cid] || {}),
              id: cid,
              ten: String(c.ten || cid),
              goi: goi,
              nu: nu,
              toc: Number.isFinite(c.toc) ? Math.abs(Math.floor(c.toc)) % 6 : (nu ? 2 : 0),
              taydai: 1,
              toc_: [hair, darkenHex(hair, 0.44)],
              da: [da, darkenHex(da, 0.68)],
              co: ['#d8dcdc', '#8a929e'],
              ao: [ao, darkenHex(ao, 0.48)],
              aoK: 'vcustom_' + cid,
              __vsubCustom: c,
              vay: Number(c.vay) > 0 ? Math.min(0.55, Number(c.vay)) : (nu ? 0.28 : 0),
              quan: [qu, darkenHex(qu, 0.46)],
              giay: [darkenHex(qu, 0.85), darkenHex(qu, 0.35)],
              giong: String(c.giong || (nu ? 'Ngọc Huyền' : 'Hải Đăng')),
              sc: Number.isFinite(c.sc) ? Math.max(0.92, Math.min(1.16, Number(c.sc))) : (nu ? 0.96 : 1.06),
              mat: nu ? { nu: 1 } : undefined,
            };
          }
        }

        if (typeof KHO === 'object' && typeof NOI_ === 'object' && Array.isArray(payload.maps)) {
          for (const m of payload.maps) {
            if (!m || !m.id) continue;
            const mid = String(m.id);
            const sky = (m.sky === 'sang' || m.sky === 'chieu' || m.sky === 'dem') ? m.sky : 'dem';
            const isOut = m.out !== 0 && m.out !== false ? 1 : 0;
            const fl = m.fl || '#181d2a';
            const wl = m.wl || '#283146';
            const gl = m.gl || '#38bdf8';
            const st = String(m.st || 'ruins').toLowerCase();
            const rgb = hexToRgbStr(gl);
            const goi = Array.isArray(m.goi) && m.goi.length
              ? m.goi.map(x => String(x || '').toLowerCase().trim()).filter(Boolean)
              : [String(m.ten || mid).toLowerCase()];

            KHO[mid] = {
              ten: String(m.ten || mid),
              kenh: 'hanhdong',
              buoi: [sky],
              ngoaiTroi: isOut,
              toi: sky === 'dem' ? 1 : 0,
              den: [0.3, 3.8, 1.5],
              sang: sky === 'sang' ? 2.3 : (sky === 'chieu' ? 2.1 : 1.85),
              troi: isOut,
              loc: sky,
              nui: isOut && (st === 'ruins' || st === 'temple' || st === 'arena') ? 1 : 0,
              cam: { y: 1.40, z: -1.0 },
              hat: sky === 'dem' ? ['bui'] : [],
              quang: [
                [0.0, 2.5, 5.4, 2.8, rgb, 0.52],
                [-2.0, 1.8, 4.4, 1.7, rgb, 0.36],
              ],
              dung(L) {
                if (st === 'indoor') {
                  if (typeof phongHop === 'function') phongHop(L, { x: 3.6, z: 6.8, h: 3.8, t: wl, s: fl, sm: 0 });
                  else L.hop(-4.2, -0.1, -1, 4.2, 0, 8.5, fl);
                  L.hop(-2.2, 0, 4.6, 2.2, 0.9, 5.5, darkenHex(wl, 0.72));
                  L.hop(-2.25, 0.88, 4.58, 2.25, 0.95, 5.52, gl, 6);
                  for (const z of [2.6, 5.0]) L.hop(-1.2, 3.55, z, 1.2, 3.65, z + 0.16, gl, 6);
                } else if (st === 'city') {
                  L.hop(-8, -0.1, -2, 8, 0, 14, fl);
                  L.hop(-0.12, 0.01, -1, 0.12, 0.03, 12, gl, 6);
                  for (const x of [-3.0, 3.0]) {
                    L.hop(x - 0.9, 0, 3.2, x + 0.9, 5.2, 9.2, wl);
                    L.hop(x - 0.92, 1.5, 3.6, x + 0.92, 1.64, 8.8, gl, 6);
                    L.hop(x - 0.92, 3.1, 3.6, x + 0.92, 3.24, 8.8, gl, 6);
                  }
                } else if (st === 'temple') {
                  L.tien(0, 0, 3.2, [[3.5, 0], [3.6, 0.22], [0, 0.22]], fl, 0, { n: 36 });
                  L.tien(0, 0.225, 3.2, [[2.5, 0], [2.62, 0.025], [2.4, 0.025]], gl, 6, { n: 36 });
                  for (const x of [-2.4, 2.4]) {
                    L.hop(x - 0.28, 0.22, 4.8, x + 0.28, 3.8, 5.36, wl);
                    L.hop(x - 0.10, 1.2, 4.75, x + 0.10, 3.0, 4.82, gl, 6);
                  }
                  L.hop(-2.8, 3.7, 4.65, 2.8, 4.1, 5.5, darkenHex(wl, 0.78));
                } else if (st === 'arena') {
                  L.tien(0, 0, 3.2, [[3.8, 0], [3.8, 0.16], [0, 0.16]], fl, 0, { n: 40 });
                  L.tien(0, 0.165, 3.2, [[3.1, 0], [3.22, 0.025], [3.0, 0.025]], gl, 6, { n: 40 });
                  for (let i = 0; i < 6; i++) {
                    const a = -2.4 + i * 0.96, x = Math.sin(a) * 4.3, z = 3.2 + Math.cos(a) * 4.3;
                    L.hop(x - 0.34, 0, z - 0.34, x + 0.34, 3.4, z + 0.34, wl);
                    L.hop(x - 0.12, 2.6, z - 0.38, x + 0.12, 3.1, z + 0.38, gl, 6);
                  }
                } else if (st === 'ice') {
                  L.hop(-9, -0.2, -2, 9, 0, 15, fl || '#dbeafe');
                  L.hop(-0.28, 0.01, 1.5, 0.28, 0.035, 11.0, gl || '#38bdf8', 6);
                  for (const [x, z, h, w] of [[-2.8, 4.8, 3.8, 0.68], [2.9, 5.2, 3.4, 0.64], [-2.0, 7.8, 4.8, 0.82], [2.2, 8.2, 4.3, 0.78]]) {
                    L.hop(x - w, 0, z - w, x + w, h, z + w, wl || '#93c5fd');
                    L.hop(x - w * 0.4, 0.6, z - w - 0.04, x + w * 0.4, h - 0.4, z - w, gl || '#e0f2fe', 6);
                  }
                } else if (st === 'lab') {
                  if (typeof phongHop === 'function') phongHop(L, { x: 3.8, z: 6.8, h: 3.8, t: wl || '#10202e', s: fl || '#09131c', sm: 0 });
                  else L.hop(-4.2, -0.1, -1, 4.2, 0, 8.5, fl || '#09131c');
                  for (const x of [-2.0, 0.0, 2.0]) {
                    L.tien(x, 0.3, 5.1, [[0.36, 0], [0.36, 2.2]], gl || '#10b981', 6, { n: 22 });
                  }
                  L.hop(-1.5, 0, 3.5, 1.5, 0.85, 4.2, darkenHex(wl || '#1e293b', 0.85));
                  L.hop(-1.3, 0.86, 3.55, 1.3, 0.92, 4.15, gl || '#34d399', 6);
                } else {
                  // ruins / fantasy default
                  L.hop(-8, -0.2, -2, 8, 0, 14, fl);
                  L.hop(-0.22, 0.01, 1.6, 0.22, 0.035, 10.2, gl, 6);
                  for (const [x, z, h, w] of [[-2.5, 4.6, 3.4, 0.58], [2.6, 5.0, 2.9, 0.52], [-1.8, 7.4, 4.4, 0.72], [2.0, 7.8, 3.8, 0.65]]) {
                    L.hop(x - w, 0, z - w, x + w, h, z + w, wl);
                    L.hop(x - w * 0.25, 0.9, z - w - 0.04, x + w * 0.25, h - 0.5, z - w, gl, 6);
                  }
                }
              }
            };
            NOI_[mid] = goi;
          }
        }
      }
    } catch (e) {
      console.warn('[vsub_pro_vfx] vault header warn:', e);
    }
  }

  function normalizeScriptForEngine(rawText) {
    return String(rawText || '').split(/\r?\n/).map(line => {
      let s = line.trim();
      // Chuẩn hóa kiểu AI hay viết sai: `CẢNH 1 - cổng trường: mô tả...` -> 2 dòng hợp lệ `CẢNH: cổng trường` + `KỂ: mô tả...`
      const mBadScene = s.match(/^CẢNH\s*\d*\s*[—–\-]\s*([^:|]+?)\s*:\s*(.+)$/i);
      if (mBadScene) {
        return 'CẢNH: ' + mBadScene[1].trim() + '\nKỂ: ' + mBadScene[2].trim();
      }
      // Gỡ dấu ngoặc kép trong tên nhân vật (`Tú "Sẹo" (giận): ...` -> `Tú Sẹo (giận): ...`)
      if (/^VAI\s*:/i.test(s)) {
        return s.replace(/["“”]/g, '');
      }
      const mSp = s.match(/^([^:()]{1,36}?)(\s*(?:\([^)]*\))?\s*:\s*)(.*)$/);
      if (mSp && /["“”]/.test(mSp[1])) {
        return mSp[1].replace(/["“”]/g, '') + mSp[2] + mSp[3];
      }
      return line;
    }).join('\n');
  }

  if (typeof _origDocKB === 'function') {
    window.docKB = function (scriptText, opts) {
      registerRuntimeVaultFromScript(scriptText);
      const normScript = normalizeScriptForEngine(scriptText);
      _VSUB_NO_MAGIC = detectSchoolNoMagic(normScript);
      window.__VSUB_NO_MAGIC = _VSUB_NO_MAGIC;
      const kb = _origDocKB(normScript, opts);
      try {
        // Chuyển cảnh theo đúng CẢNH: cho học đường (hẻm -> quán/phố đêm -> nhà -> lớp học bảng tiếng Việt)
        if (_VSUB_NO_MAGIC && Array.isArray(kb.canh)) {
          const blocks = [];
          let curB = null;
          for (const ln of normScript.split(/\r?\n/)) {
            const mC = ln.trim().match(/^CẢNH\s*:\s*([^|]+?)(?:\|([^|]*))?/i);
            if (mC) {
              curB = {
                name: mC[1].trim().toLowerCase(),
                cast: (mC[2] || '').split(',').map(x => x.trim()).filter(Boolean),
                body: ''
              };
              blocks.push(curB);
            }
            else if (curB) curB.body += ' ' + ln.toLowerCase();
          }
          kb.canh.forEach((c, idx) => {
            const b = blocks[Math.min(idx, blocks.length - 1)];
            if (!c || !b) return;
            c.__cast = b.cast;
            let id = '', buoi = '';
            if (/hồi tưởng|hoi tuong/.test(b.name)) { c.__flashback = 1; id = 'phong_tro'; buoi = 'sang'; }
            else if (/phòng giám thị|ban giám hiệu/.test(b.name)) { id = 'phong_giam_thi'; buoi = 'sang'; }
            else if (/lớp học|phòng học/.test(b.name)) { id = 'lop_hoc'; buoi = 'sang'; }
            else if (/hành lang trường|cổng trường|sân trường/.test(b.name)) { id = 'cong_truong'; buoi = 'sang'; }
            else if (/chợ/.test(b.name)) { id = 'cho_que'; buoi = /chiều/.test(b.name) ? 'chieu' : 'sang'; }
            else if (/ngõ/.test(b.name)) { id = 'hem_toi'; buoi = 'dem'; }
            else if (/vỉa hè|phố đêm|đường phố/.test(b.name)) { id = 'pho_dem'; buoi = 'dem'; }
            else if (/phòng khách|phòng ngủ|nhà mình|nhà khải|phòng trọ/.test(b.name)) {
              id = 'phong_tro'; buoi = /tối|đêm/.test(b.name) ? 'dem' : 'sang';
            }
            else if (/quán/.test(b.body) && /(camera|chủ quán|chị hằng)/.test(b.body)) { id = 'pho_dem'; buoi = 'dem'; }
            else if (/hẻm|phố|quán/.test(b.name + ' ' + b.body)) { id = 'hem_toi'; buoi = 'dem'; }
            // Bỏ ép cảnh câm (theo gốc): chỉ đổi khi flashback / phòng giám thị / cảnh gốc không có trong KHO;
            // còn lại giữ id timNoi/NOI_ của gốc, chỉ chỉnh buổi theo tên cảnh. Mọi lần đổi ghi kb.bao.
            const _known = typeof KHO !== 'undefined' && KHO[c.id];
            if (id && id !== c.id && (c.__flashback || id === 'phong_giam_thi' || !_known)) {
              if (Array.isArray(kb.bao)) kb.bao.push('Cảnh "' + b.name + '": đổi ' + c.id + '→' + id + ' (flashback/giám thị/cảnh chưa có)');
              c.id = id;
              const buois = (typeof KHO !== 'undefined' && KHO[id] && KHO[id].buoi) || [];
              c.b = buois.includes(buoi) ? buoi : (buois.includes(c.b) ? c.b : (buois[0] || c.b));
            } else if (buoi && typeof KHO !== 'undefined' && KHO[c.id] && (KHO[c.id].buoi || []).includes(buoi)) {
              c.b = buoi;
            }
          });
        }
      } catch (_) {}
      try {
        // Chống lỗi may.js (tachDauDay / haiNoi) tự cắt sang cảnh bếp nhà quê (`nha_que_trong`) khi kịch bản hiện đại/hành động có gọi điện hoặc nhắc mẹ!
        const hasExplicitScenes = /^\s*CẢNH\s*:/im.test(normScript);
        const wantsCountryKitchen = /(nhà quê|nha que|mâm cơm|mam com|bếp nhà|bep nha|nha_que_trong)/i.test(normScript);
        if (hasExplicitScenes && !wantsCountryKitchen && Array.isArray(kb.canh)) {
          let lastSafeId = 'phong_tro';
          let lastSafeB = 'dem';
          for (const c of kb.canh) {
            if (!c) continue;
            if (c.id === 'nha_que_trong') {
              c.id = lastSafeId;
              const buois = (typeof KHO !== 'undefined' && KHO[lastSafeId] && KHO[lastSafeId].buoi) || [];
              c.b = buois.includes(lastSafeB) ? lastSafeB : (buois[0] || c.b);
            } else {
              lastSafeId = c.id;
              lastSafeB = c.b;
            }
            if (c.hai && c.hai.id === 'nha_que_trong') c.hai = null;
          }
        }
      } catch (_) {}
      try {
        const lowAll = normScript.toLowerCase();
        // Chỉ ép cảnh sử thi cho truyện Siêu Anh Hùng / Tu Tiên / Tận Thế / Đa Vũ Trụ (KHÔNG phá cảnh Học Đường / Tổng Tài!)
        const isSchoolOrModern = /(cổng trường|sân trường|học sinh|lớp trưởng|giám thị|tổng tài|chủ tịch|quán nước|hẻm sau trường)/.test(lowAll);
        const isEpic = !isSchoolOrModern && /(avengers|doom|marvel|thần sấm|siêu anh hùng|tu tiên|kiếm sĩ|ma vương|chiến trường|đa vũ trụ|pháp sư|tận thế|zombie|cyberpunk)/.test(lowAll);
        if (isEpic && Array.isArray(kb.canh)) {
          const epicScenes = ['chien_truong', 'vu_tru', 'cung_hac_am', 'dau_truong'];
          kb.canh.forEach((c, idx) => {
            if (c && /^(pho_dem|quan_mi|phong_tro|san_nha_que)$/.test(c.id)) {
              if (Array.isArray(kb.bao)) kb.bao.push('Cảnh sử thi ' + (idx + 1) + ': đổi ' + c.id + '→' + epicScenes[idx % epicScenes.length]);
              c.id = epicScenes[idx % epicScenes.length];
              c.b = 'dem';
            }
          });
        }
      } catch (_) {}
      return kb;
    };
  }

  // === CAMERA HỌC ĐƯỜNG: wide đầu cảnh -> two-shot thoại thường -> cận mặt câu căng -> reaction người nghe ===
  function _easeInOutCubic(u) {
    u = Math.max(0, Math.min(1, u));
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  }
  function _isTenseLine(raw, emotion) {
    if (emotion && /^(gian|ngac|khoc)$/.test(emotion)) return true;
    const t = _normVi(String(raw || ''));
    return /(tien dau|gap doi|chet|tron la|dam nua|xoa clip|ban giam hieu|hem sau truong|mot minh|phong lon|me may|khong yen|quy xuong|nho doi|chup me|de doa|cuong doat|ky luat|tran tien|dung dong vao me|pha chuyen lam an|nop tien thay|phong lon|thanh kiem|cay gay|cong an|hung khi|bo hung khi|ve phuong)/.test(t);
  }
  function spliceCloseupShots(tl, ci, t0, t1, speaker, listener, leadWide) {
    if (!tl || !Array.isArray(tl.shots) || t1 - t0 < 0.9 || !speaker) return;
    const dur = t1 - t0;
    const segs = [];
    let a = t0;
    if (leadWide && dur >= 1.6) { segs.push({ t0: a, t1: t0 + dur * 0.30, k: 'rong', ai: undefined }); a = t0 + dur * 0.30; }
    const rest = t1 - a;
    if (listener && listener !== speaker && rest >= 1.7) {
      segs.push({ t0: a, t1: a + rest * 0.58, k: 'can', ai: [speaker] });
      segs.push({ t0: a + rest * 0.58, t1, k: 'can', ai: [listener] });
    } else {
      segs.push({ t0: a, t1, k: 'can', ai: [speaker] });
    }
    const next = [];
    for (const sh of tl.shots) {
      if (sh.ci !== ci || sh.t1 <= t0 + 0.03 || sh.t0 >= t1 - 0.03 || !/^(rong|trung|can|nhom)$/.test(sh.k)) {
        next.push(sh); continue;
      }
      if (sh.t0 < t0 - 0.03) next.push({ ...sh, t1: t0 });
      for (const sg of segs) {
        const s0 = Math.max(sh.t0, sg.t0), s1 = Math.min(sh.t1, sg.t1);
        if (s1 - s0 >= 0.28) next.push({ ...sh, t0: s0, t1: s1, k: sg.k, ai: sg.ai });
      }
      if (sh.t1 > t1 + 0.03) next.push({ ...sh, t0: t1 });
    }
    next.sort((x, y) => x.t0 - y.t0);
    next.forEach((sh, idx) => {
      sh.i = idx;
      sh.co = sh.k === 'ket' ? 'chu' : sh.k;
      sh.x0 = (sh.k !== 'rong' && sh.k !== 'xoay') ? 0 : (idx % 2 ? -1 : 1);
    });
    tl.shots = next;
  }

  function spliceActionShots(tl, ci, t0, t1, casterName, oppName, skKey) {
    // Chia shot hiện tại thành chuỗi 3 góc máy điện ảnh thật (Anime Cut-in 'tia'/'can' -> Chạy lao góc rộng 'rong' -> Va chạm/Văng lùi 'nhom'/'can')!
    if (!tl || !Array.isArray(tl.shots) || t1 - t0 < 1.05) return;
    const isDashSkill = /^(toc_do|kiem_khi|lien_hoan_tram|sam_set|lua_rong|vu_no|doi_chuong|nang_luong)$/.test(skKey);
    const tCut1 = t0 + (t1 - t0) * 0.28;
    const tCut2 = t0 + (t1 - t0) * 0.68;
    const nextShots = [];
    for (const s of tl.shots) {
      if (
        s.ci !== ci ||
        !/^(rong|trung|can|nhom)$/.test(s.k) ||
        s.t1 <= t0 + 0.05 ||
        s.t0 >= t1 - 0.05
      ) {
        nextShots.push(s);
        continue;
      }
      // Phần trước skill
      if (s.t0 < t0 - 0.04) nextShots.push({ ...s, t1: t0 });
      const segA = Math.max(s.t0, t0);
      const segB = Math.min(s.t1, t1);
      if (segB - segA >= 0.85) {
        const m1 = Math.min(segB - 0.45, Math.max(segA + 0.30, tCut1));
        const m2 = Math.min(segB - 0.22, Math.max(m1 + 0.32, tCut2));
        // Nhịp 1: Cut-in cận mặt tụ lực (dùng 'tia' starburst sẵn có của may.js cho chiêu mạnh, 'can' cho tốc độ/khiên)
        nextShots.push({
          ...s,
          t0: segA,
          t1: m1,
          k: /^(toc_do|khien|bong_toi)$/.test(skKey) ? 'can' : 'tia',
          ai: casterName ? [casterName] : s.ai,
        });
        // Nhịp 2: Chuyển cảnh sang góc rộng 'rong' để máy quay BÁM THEO nhân vật CHẠY LAO THẬT trong 3D!
        nextShots.push({
          ...s,
          t0: m1,
          t1: m2,
          k: isDashSkill ? 'rong' : 'nhom',
          ai: casterName && oppName ? [casterName, oppName] : (casterName ? [casterName] : s.ai),
        });
        // Nhịp 3: Chuyển góc va chạm / đánh văng đối thủ!
        nextShots.push({
          ...s,
          t0: m2,
          t1: segB,
          k: oppName ? 'nhom' : 'can',
          ai: oppName ? [oppName, ...(casterName ? [casterName] : [])] : (casterName ? [casterName] : s.ai),
        });
      } else {
        nextShots.push({ ...s, t0: segA, t1: segB, k: isDashSkill ? 'rong' : 'can', ai: casterName ? [casterName] : s.ai });
      }
      // Phần sau skill
      if (s.t1 > t1 + 0.04) nextShots.push({ ...s, t0: t1 });
    }
    nextShots.forEach((sh, idx) => {
      sh.i = idx;
      sh.co = sh.k === 'ket' ? 'chu' : sh.k;
      sh.x0 = (sh.k !== 'rong' && sh.k !== 'xoay') ? 0 : (idx % 2 ? -1 : 1);
    });
    tl.shots = nextShots;
  }

  if (typeof _origDungKB === 'function') {
    window.dungKB = function (kb, dai) {
      const tl = _origDungKB(kb, dai) || (typeof TL_ !== 'undefined' ? TL_ : null);
      const vfxList = [];
      if (tl && Array.isArray(tl.phude)) {
        const keptPhude = [];
        for (const p of tl.phude) {
          if (!p || typeof p.s !== 'string') continue;
          // QUAN TRỌNG: PHAN() của may.js chèn '|' vào giữa `[SKILL: tốc|độ]` -> phải đổi '|' thành khoảng trắng trước khi bắt tag!
          const flat = p.s.replace(/\|/g, ' ');
          const sk = _VSUB_NO_MAGIC ? null : autoDetectSkillFromLine(flat);
          const phys = _VSUB_NO_MAGIC ? detectPhysicalAction(flat) : null;
          if (phys) {
            try {
              const sceneIdxP = (tl.canh || []).findIndex(c => p.t0 >= c.t0 - 0.1 && p.t0 <= c.t1 + 0.1);
              const sceneP = sceneIdxP >= 0 ? tl.canh[sceneIdxP] : null;
              if (sceneP && sceneP.P) {
                const entriesP = Object.entries(sceneP.P).filter(([, ch]) => ch && Array.isArray(ch.ev));
                const flatLow = flat.toLowerCase();
                const mentioned = entriesP
                  .map(([nm, ch]) => ({ nm, ch, at: flatLow.indexOf(nm.toLowerCase()) }))
                  .filter(x => x.at >= 0).sort((a, b) => a.at - b.at);
                const actor = mentioned[0] || (entriesP[0] ? { nm: entriesP[0][0], ch: entriesP[0][1] } : null);
                const target = mentioned[1] || entriesP.map(([nm, ch]) => ({ nm, ch })).find(x => actor && x.nm !== actor.nm) || null;
                if (actor) {
                  const t0P = Math.max(sceneP.t0 + 0.10, p.t0);
                  const t1P = Math.min(sceneP.t1 - 0.10, Math.max(p.t1, t0P + 1.2));
                  const durP = Math.max(0.5, t1P - t0P);
                  const aX = (actor.ch.cho && typeof actor.ch.cho.x === 'number') ? actor.ch.cho.x : -0.8;
                  const bX = (target && target.ch.cho && typeof target.ch.cho.x === 'number') ? target.ch.cho.x : (aX < 0 ? 1.0 : -1.0);
                  const dirP = bX >= aX ? 1 : -1;
                  const poseP = phys === 'weapon' ? 'vung kiếm' : phys === 'punch' ? 'đấm' : phys === 'dodge' ? 'né đòn' : phys === 'block' ? 'đỡ đòn' : null;
                  let toX = aX;
                  if (phys === 'weapon') toX = Math.max(-1.75, Math.min(1.75, bX - dirP * 0.85));
                  else if (phys === 'punch' || phys === 'walk') toX = Math.max(-1.75, Math.min(1.75, bX - dirP * 0.58));
                  else if (phys === 'dodge' || phys === 'retreat') toX = Math.max(-1.85, Math.min(1.85, aX - dirP * 0.72));
                  else if (phys === 'block') toX = Math.max(-1.75, Math.min(1.75, aX + dirP * 0.30));
                  if (Array.isArray(actor.ch.di) && Math.abs(toX - aX) >= 0.22) {
                    actor.ch.di.push({ t: t0P + durP * 0.12, d: Math.max(0.35, Math.min(0.95, durP * 0.45)), x0: aX, x1: toX, chay: (phys === 'punch' || phys === 'dodge') ? 1 : 0, het: t1P });
                    actor.ch.di.sort((a, b) => a.t - b.t);
                  }
                  if (poseP) { actor.ch.ev.push({ t: t0P + durP * 0.38, cu: [poseP], cat: 1 }); actor.ch.ev.sort((a, b) => a.t - b.t); }
                  if (target && phys === 'punch') {
                    target.ch.ev.push({ t: t0P + durP * 0.45, cu: ['né đòn'], cat: 1 });
                    target.ch.ev.sort((a, b) => a.t - b.t);
                  }
                  if (sceneIdxP >= 0 && t1P - t0P >= 1.05) {
                    spliceActionShots(tl, sceneIdxP, t0P, t1P, actor.nm, target ? target.nm : '', (phys === 'punch' || phys === 'weapon') ? 'toc_do' : 'khien');
                  }
                }
              }
            } catch (_) {}
          }
          if (sk) {
            // Chặn tuyệt đối VFX tràn sang cảnh sau: khóa chặt [t0, t1] nằm trọn trong khung cảnh hiện tại (trước hopDen fade-out!)
            const sceneIdx = (tl.canh || []).findIndex(c => p.t0 >= c.t0 - 0.1 && p.t0 <= c.t1 + 0.1);
            const scene = sceneIdx >= 0 ? tl.canh[sceneIdx] : null;
            const minT0 = scene ? (scene.t0 + 0.16) : p.t0;
            const maxT1 = scene ? (scene.t1 - 0.16) : Math.max(p.t1, p.t0 + 2.2);
            const clampedT0 = Math.max(minT0, p.t0);
            const clampedT1 = Math.max(clampedT0 + 0.35, Math.min(maxT1, Math.max(p.t1 - 0.04, clampedT0 + 2.0)));
            let anchorX = 0.5;
            if (clampedT1 > clampedT0 + 0.18) {
              // CHOREOGRAPHY 3 NHỊP THẬT TRONG 3D:
              // 1) Tụ lực cut-in -> 2) Nhân vật CHẠY LAO THẬT (ch.di chay:1) băng qua sân khấu 3D -> 3) Đánh trúng + Đối thủ VĂNG LÙI THẬT (opp.di + 'bị đánh')!
              let casterName = '';
              let oppName = '';
              try {
                if (scene && scene.P) {
                  const entries = Object.entries(scene.P).filter(([, ch]) => ch && Array.isArray(ch.ev));
                  const chars = entries.map(([nm, ch]) => ({ nm, ch }));
                  if (chars.length) {
                    const casterObj = chars[0];
                    const oppObj = chars.length > 1 ? chars[1] : null;
                    casterName = casterObj.nm;
                    oppName = oppObj ? oppObj.nm : '';
                    const caster = casterObj.ch;
                    const opp = oppObj ? oppObj.ch : null;
                    const dur = clampedT1 - clampedT0;
                    const tDash = clampedT0 + dur * 0.24;
                    const tHit = clampedT0 + dur * 0.62;
                    const pose = SKILL_TO_POSE[sk.key] || 'tung chiêu';
                    const cX = (caster.cho && typeof caster.cho.x === 'number') ? caster.cho.x : -0.8;
                    const oX = (opp && opp.cho && typeof opp.cho.x === 'number') ? opp.cho.x : (cX < 0 ? 1.15 : -1.15);
                    const dir = oX >= cX ? 1 : -1;
                    anchorX = oX < -0.15 ? 0.38 : (oX > 0.15 ? 0.62 : 0.5);

                    // Tự động trang bị vũ khí 3D WebGL trên tay nhân vật (chỉ cho fantasy/action, KHÔNG trang bị phép vào học đường NO-MAGIC!)
                    const _SKILL_WEAPON = {
                      kiem_khi: 'kiem_quang',
                      lien_hoan_tram: 'kiem_quang',
                      sam_set: 'bua_sam',
                      ma_phap: 'gay_phep',
                      lanh_dia: 'gay_phep',
                      bong_toi: 'gay_phep',
                      khien: 'khien_3d',
                    };
                    const wpnId = _SKILL_WEAPON[sk.key];
                    if (wpnId && typeof VAT === 'object' && VAT[wpnId] && Array.isArray(caster.vat)) {
                      const alreadyHasProp = caster.vat.some(v => v && v[0] >= clampedT0 - 0.5 && v[0] <= clampedT1 + 0.5 && v[1]);
                      if (!alreadyHasProp) {
                        caster.vat.push([Math.max(scene.t0, clampedT0 - 0.08), wpnId, 0, 1]);
                        caster.vat.push([Math.min(scene.t1, clampedT1 + 0.14), null, 0, 0]);
                        caster.vat.sort((a, b) => a[0] - b[0]);
                      }
                    }

                    // Nhịp 1: Tụ lực chuẩn bị lao
                    caster.ev.push({ t: Math.max(scene.t0, clampedT0 - 0.06), cu: ['tụ khí'], cat: 0 });

                    // Nhịp 2: CHẠY LAO TỐC ĐỘ CAO THẬT TRONG KHÔNG GIAN 3D (`chay: 1` -> chân chạy tay đánh băng qua khung hình!)
                    if (/^(toc_do|kiem_khi|lien_hoan_tram|sam_set|lua_rong|vu_no)$/.test(sk.key) && Array.isArray(caster.di)) {
                      const dashFrom = Math.max(-1.85, Math.min(1.85, cX - dir * 0.55));
                      const dashTo = opp
                        ? Math.max(-1.75, Math.min(1.75, oX - dir * 0.52))
                        : Math.max(-1.75, Math.min(1.75, cX + dir * 1.65));
                      if (Math.abs(dashTo - dashFrom) >= 0.35) {
                        caster.di.push({
                          t: tDash,
                          d: Math.max(0.32, Math.min(0.85, dur * 0.42)),
                          x0: dashFrom,
                          x1: dashTo,
                          chay: 1,
                          het: clampedT1,
                        });
                        caster.di.sort((a, b) => a.t - b.t);
                      }
                    }

                    // Nhịp 3: Ra đòn chí mạng tại điểm tiếp xúc
                    caster.ev.push({ t: tHit, cu: [pose], cat: 1 });
                    caster.ev.sort((a, b) => a.t - b.t);

                    // Đối thủ đỡ đòn rồi BỊ ĐÁNH VĂNG LÙI THẬT TRONG 3D!
                    if (opp) {
                      const oppStartAct = sk.key === 'doi_chuong' ? 'tung chiêu' : 'đỡ đòn';
                      opp.ev.push({ t: tDash, cu: [oppStartAct], cat: 0 });
                      if (sk.key !== 'doi_chuong' && sk.key !== 'khien') {
                        opp.ev.push({ t: tHit + 0.04, cu: ['bị đánh'], cat: 1 });
                        if (Array.isArray(opp.di)) {
                          const knockTo = Math.max(-1.90, Math.min(1.90, oX + dir * 0.85));
                          if (Math.abs(knockTo - oX) >= 0.25) {
                            opp.di.push({
                              t: tHit + 0.04,
                              d: Math.max(0.28, Math.min(0.55, dur * 0.30)),
                              x0: oX,
                              x1: knockTo,
                              chay: 0,
                              het: clampedT1,
                            });
                            opp.di.sort((a, b) => a.t - b.t);
                          }
                        }
                      }
                      opp.ev.sort((a, b) => a.t - b.t);
                    }
                  }
                }
                // Cắt 3 góc máy điện ảnh (Cut-in 'tia'/'can' -> Góc rộng bám chạy 'rong' -> Góc va chạm 'nhom')!
                if (sceneIdx >= 0 && sk.explicit) {
                  spliceActionShots(tl, sceneIdx, clampedT0, clampedT1, casterName, oppName, sk.key);
                }
              } catch (_) {}
              vfxList.push({
                t0: clampedT0,
                t1: clampedT1,
                sceneId: scene ? scene.id : '',
                anchorX,
                isDash: /^(toc_do|kiem_khi|lien_hoan_tram|sam_set|lua_rong|vu_no)$/.test(sk.key),
                key: sk.key,
                label: sk.label,
                explicit: sk.explicit,
              });
            }
          }
          // Gỡ sạch thẻ kể cả khi bị PHAN() cắt dòng bằng '|' ở giữa (vd `[SKILL: tốc|độ]`)!
          const strippedWhole = p.s.replace(/\[[^\]]*\]/g, m => {
            const joined = m.replace(/\|/g, ' ');
            return TAG_CLEAN_RE.test(joined) ? (TAG_CLEAN_RE.lastIndex = 0, '') : m;
          });
          TAG_CLEAN_RE.lastIndex = 0;
          const cleaned = strippedWhole.split('|').map(cleanSubtitleText).filter(Boolean).join('|');
          if (cleaned) {
            p.s = cleaned;
            keptPhude.push(p);
          }
        }
        tl.phude = keptPhude;
      }
      if (tl && Array.isArray(tl.shots)) {
        for (const sh of tl.shots) {
          if (sh && typeof sh.chu === 'string') sh.chu = cleanSubtitleText(sh.chu.replace(/\|/g, ' '));
          if (sh && Array.isArray(sh.s)) sh.s = sh.s.map(x => cleanSubtitleText(String(x || '').replace(/\|/g, ' '))).filter(Boolean);
        }
      }
      // Camera + staging học đường (chỉ NO-MAGIC): cận mặt câu căng, reaction người nghe,
      // two-shot thoại thường, ẩn người nói qua điện thoại/tin nhắn khỏi phòng.
      try {
        if (_VSUB_NO_MAGIC && tl && Array.isArray(tl.shots) && Array.isArray(tl.canh) && kb && Array.isArray(kb.canh)) {
          kb.canh.forEach((kc, ci) => {
            const tc = tl.canh[ci];
            if (!tc) return;
            if (kc.__flashback) tc.__flashback = 1;
            const cast = Array.isArray(kc.__cast) ? kc.__cast : [];
            const muc = Array.isArray(kc.muc) ? kc.muc : [];
            const hasPhone = muc.some(x =>
              (Array.isArray(x.cu) && x.cu.some(k => k === 'xem điện thoại' || k === 'gọi điện')) ||
              /tin nhắn|điện thoại/.test(String(x.hien || '').toLowerCase()));
            const speakers = [...new Set(muc.filter(x => x.k === 'noi' && x.ai).map(x => x.ai))];
            if (hasPhone && cast.length) {
              for (const sp of speakers) {
                if (!cast.includes(sp) && tc.P && tc.P[sp]) {
                  tc.P[sp].hien = [];
                  for (const sh of tl.shots) {
                    if (sh.ci === ci && Array.isArray(sh.ai) && sh.ai.includes(sp)) {
                      sh.ai = [cast[0]]; sh.k = 'can';
                    }
                  }
                }
              }
            }
            const sceneShots0 = tl.shots.filter(sh => sh.ci === ci);
            const firstShotT0 = sceneShots0.length ? Math.min(...sceneShots0.map(sh => sh.t0)) : 0;
            for (const x of muc) {
              if (x.k !== 'noi' || !x.ai || x.i === undefined) continue;
              const noiEntry = (tl.noi || []).find(n => n.i === x.i);
              if (!noiEntry) continue;
              const shot = tl.shots.find(sh => sh.ci === ci && noiEntry.t >= sh.t0 - 0.05 && noiEntry.t < sh.t1 + 0.05);
              if (!shot || !/^(rong|trung|can|nhom)$/.test(shot.k)) continue;
              const others = (cast.length ? cast : Object.keys(tc.P || {})).filter(nm => nm !== x.ai);
              const flatLow = String(x.hien || '').toLowerCase();
              const listener = others.find(nm => flatLow.includes(nm.toLowerCase())) || others[0] || '';
              const isFirst = Math.abs(shot.t0 - firstShotT0) < 0.05;
              const phys = detectPhysicalAction(x.hien || '');
              const tense = _isTenseLine(x.hien || '', x.e) || !!kc.__flashback;
              if (tense && !phys) {
                spliceCloseupShots(tl, ci, shot.t0, shot.t1, x.ai, listener, isFirst);
              } else if (!phys && listener) {
                if (shot.k === 'nhom') shot.ai = [x.ai, listener];
                else if (shot.k === 'rong' && !isFirst) { shot.k = 'nhom'; shot.ai = [x.ai, listener]; }
              }
            }
          });
        }
      } catch (_) {}
      // === ĐẠO DIỄN CHỐNG ĐƠ & NHỊP CẮT CẢNH MICRO-DRAMA CHO TẤT CẢ THỂ LOẠI ===
      // 1) Gắn tên người nói vào phụ đề để hiện Speaker Pill màu theo vai;
      // 2) Thổi hồn biểu cảm & phản ứng trực tiếp cho nhân vật ĐANG NGHE (không đứng đơ như tượng!);
      // 3) Chẻ shot thoại dài (>= 2.5s) thành shot/reverse-shot cắt sang cận mặt người nghe / push-in!
      try {
        if (tl && Array.isArray(tl.canh) && Array.isArray(tl.shots) && kb && Array.isArray(kb.canh)) {
          const vfxWindows = vfxList.map(v => [v.t0 - 0.1, v.t1 + 0.1]);
          const inVfx = (a, b) => vfxWindows.some(([va, vb]) => a < vb && b > va);
          kb.canh.forEach((kc, ci) => {
            const tc = tl.canh[ci];
            if (!tc || !tc.P) return;
            const muc = Array.isArray(kc.muc) ? kc.muc : [];
            const allNames = Object.keys(tc.P);
            for (const x of muc) {
              if (x.k !== 'noi' || !x.ai || x.i === undefined) continue;
              const noiEntry = (tl.noi || []).find(n => n.i === x.i);
              if (!noiEntry) continue;
              const lineDur = (Array.isArray(dai) && typeof dai[x.i] === 'number') ? dai[x.i] : 2.0;
              const lineT0 = noiEntry.t;
              const lineT1 = lineT0 + Math.max(0.5, lineDur);
              // Gắn nhãn người nói lên các đoạn phụ đề thuộc câu thoại này
              for (const ph of (tl.phude || [])) {
                if (ph && ph.noi && !ph.speaker && ph.t0 >= lineT0 - 0.18 && ph.t0 < lineT1 + 0.08) {
                  ph.speaker = x.ai;
                  ph.speakerVai = (kb.vai && kb.vai[x.ai]) || (tc.P[x.ai] && tc.P[x.ai].vai) || '';
                }
              }
              // Thổi hồn phản ứng cho các nhân vật khác đang đứng trong cảnh (không đứng đơ!)
              const emo = x.e || '';
              const tense = _isTenseLine(x.hien || '', emo);
              const others = allNames.filter(nm => nm !== x.ai);
              const flatLow = String(x.hien || '').toLowerCase();
              const primaryListener = others.find(nm => flatLow.includes(nm.toLowerCase())) || others[0] || '';
              for (const nm of others) {
                const lp = tc.P[nm];
                if (!lp || !Array.isArray(lp.mat) || !Array.isArray(lp.ev)) continue;
                const reactEmo = (emo === 'gian' || tense) ? 'ngac' : (emo === 'khoc' || emo === 'buon') ? 'buon' : (emo === 'cuoi' ? 'cuoi' : 'n');
                const reactPose = (emo === 'gian' || tense) ? 'đỡ đòn' : (emo === 'buon' || emo === 'khoc') ? 'suy nghĩ' : 'gật đầu';
                const hasRecentMat = lp.mat.some(m => Math.abs(m[0] - (lineT0 + 0.25)) < 0.8);
                if (!hasRecentMat && reactEmo !== 'n') {
                  lp.mat.push([lineT0 + 0.22, reactEmo]);
                  lp.mat.sort((a, b) => a[0] - b[0]);
                }
                const hasRecentEv = lp.ev.some(ev => Math.abs(ev.t - (lineT0 + 0.3)) < 1.2 && ev.cu && ev.cu.length);
                if (!hasRecentEv && lineDur >= 1.4 && nm === primaryListener) {
                  lp.ev.push({ t: lineT0 + 0.30, cu: [reactPose], cat: 0 });
                  lp.ev.push({ t: Math.min(tc.t1 - 0.1, lineT1 + 0.15), cu: [], cat: 0 });
                  lp.ev.sort((a, b) => a[0] - b[0]);
                }
              }
              // Nhịp cắt cảnh điện ảnh Micro-Drama cho các thể loại KHÔNG phải NO-MAGIC (NO-MAGIC đã có bộ splice riêng ngay bên trên)
              if (!_VSUB_NO_MAGIC && lineDur >= 2.5 && primaryListener && !inVfx(lineT0, lineT1)) {
                const shot = tl.shots.find(sh => sh.ci === ci && lineT0 >= sh.t0 - 0.08 && lineT0 < sh.t1 + 0.05);
                if (shot && /^(rong|trung|can|nhom)$/.test(shot.k) && (shot.t1 - shot.t0) >= 2.4) {
                  spliceCloseupShots(tl, ci, shot.t0, shot.t1, x.ai, primaryListener, false);
                }
              }
            }
            // Khử giật hạ tay thừa giữa 2 câu sát nhau: bỏ các event rỗng {cu: []} nằm cách cử chỉ kế tiếp < 0.45s
            for (const nm of allNames) {
              const pObj = tc.P[nm];
              if (!pObj || !Array.isArray(pObj.ev) || pObj.ev.length < 2) continue;
              pObj.ev.sort((a, b) => a.t - b.t);
              const pruned = [];
              for (let ei = 0; ei < pObj.ev.length; ei++) {
                const curEv = pObj.ev[ei];
                const nextEv = pObj.ev[ei + 1];
                if (ei > 0 && curEv && (!curEv.cu || !curEv.cu.length) && nextEv && (nextEv.t - curEv.t) < 0.48) {
                  continue;
                }
                pruned.push(curEv);
              }
              pObj.ev = pruned;
            }
          });
        }
      } catch (_) {}
      _VSUB_ACTIVE_VFX = vfxList;
      if (tl) tl.__vsubVfx = vfxList;
      return tl;
    };
  }

  // =========================================================================
  // 5. SAKUGA VFX RENDERER V8 (YUTAPON 3D CUBES + ITANO CIRCUS + HITSTOP + MANGA SFX + 16 SKILLS)
  // =========================================================================
  function randSeed(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  // 3D Cel-Shaded Yutapon Debris Polyhedra (học từ finktheartist/sakuga-vfx — 100% deterministic cho 20 máy song song!)
  const _YUTA_CUBE = {
    v: [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],
    f: [[0,1,2,3],[4,7,6,5],[0,4,5,1],[2,6,7,3],[0,3,7,4],[1,5,6,2]],
  };
  const _YUTA_PYR = {
    v: [[0.06,-1.25,0.04],[-0.98,0.72,-0.92],[0.96,0.72,-0.92],[0.96,0.72,0.94],[-0.98,0.72,0.94]],
    f: [[1,4,3,2],[0,1,2],[0,2,3],[0,3,4],[0,4,1]],
  };
  function _rot3(v, rx, ry, rz) {
    let [x, y, z] = v;
    let c = Math.cos(rx), s = Math.sin(rx); [y, z] = [y * c - z * s, y * s + z * c];
    c = Math.cos(ry); s = Math.sin(ry); [x, z] = [x * c + z * s, -x * s + z * c];
    c = Math.cos(rz); s = Math.sin(rz); [x, y] = [x * c - y * s, x * s + y * c];
    return [x, y, z];
  }
  function _drawPoly3D(g, px, py, mesh, sc, rot, cols) {
    const tv = mesh.v.map(([vx, vy, vz]) => _rot3([vx * sc, vy * sc * 0.9, vz * sc], rot[0], rot[1], rot[2]));
    const pv = tv.map(([vx, vy, vz]) => {
      const f = 360 / Math.max(80, 360 - vz);
      return [px + vx * f, py + vy * f];
    });
    const vis = [];
    for (const idx of mesh.f) {
      const p0 = tv[idx[0]], p1 = tv[idx[1]], p2 = tv[idx[2]];
      let cx = 0, cy = 0, cz = 0;
      for (const ii of idx) { cx += tv[ii][0]; cy += tv[ii][1]; cz += tv[ii][2]; }
      cx /= idx.length; cy /= idx.length; cz /= idx.length;
      const e1 = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
      const e2 = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]];
      let nx = e1[1] * e2[2] - e1[2] * e2[1], ny = e1[2] * e2[0] - e1[0] * e2[2], nz = e1[0] * e2[1] - e1[1] * e2[0];
      const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      if (nx * cx + ny * cy + nz * cz < 0) { nx = -nx; ny = -ny; nz = -nz; }
      if (nz <= 0.04) continue;
      vis.push({ idx, zAvg: cz, lum: nx * -0.52 + ny * -0.68 + nz * 0.52 });
    }
    vis.sort((a, b) => a.zAvg - b.zAvg);
    g.save(); g.lineJoin = 'round'; g.lineWidth = 3.2; g.strokeStyle = '#090b12';
    for (const f of vis) {
      g.beginPath();
      f.idx.forEach((ii, q) => g[q ? 'lineTo' : 'moveTo'](pv[ii][0], pv[ii][1]));
      g.closePath();
      g.fillStyle = f.lum > 0.28 ? cols[0] : (f.lum < -0.15 ? cols[2] : cols[1]);
      g.fill(); g.stroke();
    }
    g.restore();
  }
  function drawYutaponDebris(g, cx, cy, p, t, key) {
    // Khối đá/mảnh vỡ 3D cel-shaded xoay "on twos" (12fps cảm giác sakuga Nhật Bản!)
    const qt = Math.floor(t * 12) / 12;
    const cols = key === 'lua_rong' || key === 'vu_no'
      ? ['#fde68a', '#f97316', '#7c2d12']
      : key === 'sam_set' || key === 'kiem_khi' || key === 'lien_hoan_tram'
        ? ['#e0f2fe', '#38bdf8', '#1e3a8a']
        : ['#e2e8f0', '#64748b', '#1e293b'];
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * 0.92 + randSeed(i * 19 + 3) * Math.PI * 0.84;
      const spd = 280 + randSeed(i * 31 + 7) * 560;
      const dt = Math.max(0, p - 0.05) * 1.45;
      if (dt <= 0 || dt > 1.25) continue;
      const px = cx + Math.cos(a) * spd * dt;
      const py = cy + 120 + Math.sin(a) * spd * dt + 480 * dt * dt;
      const sc = (18 + randSeed(i * 43) * 26) * Math.min(1, dt * 8) * Math.max(0, 1 - dt * 0.78);
      if (sc < 4) continue;
      const mesh = i % 3 === 0 ? _YUTA_PYR : _YUTA_CUBE;
      _drawPoly3D(g, px, py, mesh, sc, [
        randSeed(i * 7) * 6 + qt * (3.5 + (i % 4)),
        randSeed(i * 11) * 6 + qt * (-4.2 + (i % 3)),
        randSeed(i * 13) * 6 + qt * 2.8,
      ], cols);
    }
  }
  function drawItanoCircus(g, W, H, cx, cy, p, t, key) {
    // Vệt năng lượng xoắn ốc Itano Circus lao hội tụ vào tâm nổ!
    const colA = key === 'lua_rong' ? '#fb923c' : (key === 'doi_chuong' ? '#34d399' : '#38bdf8');
    const colB = key === 'sao_bang' ? '#c084fc' : '#fef08a';
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const startX = i % 2 === 0 ? -40 : W + 40;
      const startY = H * (0.14 + (i / 8) * 0.68);
      const prog = Math.min(1, p * 1.85 - (i % 4) * 0.06);
      if (prog <= 0.02) continue;
      const head = prog, tail = Math.max(0, prog - 0.34);
      g.beginPath();
      for (let s = 0; s <= 14; s++) {
        const u = tail + (head - tail) * (s / 14);
        const bx = startX + (cx - startX) * u;
        const by = startY + (cy - startY) * u;
        const wave = Math.sin(u * 13 + i * 1.7 + t * 8) * (1 - u) * 145;
        const wx = bx + Math.cos(u * 9 + i) * (1 - u) * 60;
        const wy = by + wave;
        if (s === 0) g.moveTo(wx, wy); else g.lineTo(wx, wy);
      }
      g.strokeStyle = i % 2 ? colA : colB; g.lineWidth = 14; g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 4.5; g.stroke();
    }
    g.restore();
  }
  const _MANGA_SFX_MAP = {
    tai_tao: ['HỒI SINH!!', '#a7f3d0', '#059669'],
    phao_robot: ['KHAI HỎA!!', '#fef08a', '#0284c7'],
    vu_no: ['BÙM!!', '#fef08a', '#dc2626'],
    doi_chuong: ['ẦM!!', '#6ee7b7', '#0284c7'],
    lien_hoan_tram: ['XOẸT!!', '#e0f2fe', '#7c3aed'],
    kiem_khi: ['XOẸT!!', '#a7f3d0', '#0284c7'],
    sam_set: ['ĐOÀNG!!', '#fef08a', '#2563eb'],
    lua_rong: ['RẦM!!', '#fde047', '#ea580c'],
    lanh_dia: ['OÀM!!', '#f43f5e', '#4c1d95'],
    toc_do: ['VÙ!!', '#ffffff', '#0ea5e9'],
    khien: ['KENG!!', '#bae6fd', '#0369a1'],
    sao_bang: ['RẦM!!', '#e9d5ff', '#7e22ce'],
    nang_luong: ['CHÍU!!', '#a7f3d0', '#059669'],
  };
  function drawMangaSfx(g, W, H, p, key) {
    const cfg = _MANGA_SFX_MAP[key];
    if (!cfg || p < 0.06 || p > 0.62) return;
    const u = Math.min(1, (p - 0.06) / 0.16);
    const backScale = 1 + 2.2 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2);
    const fade = p > 0.44 ? Math.max(0, 1 - (p - 0.44) / 0.18) : 1;
    const ang = (key === 'kiem_khi' || key === 'lien_hoan_tram') ? -0.18 : 0.14;
    const px = W * (ang < 0 ? 0.74 : 0.28), py = H * 0.28;
    const mScale = Math.min(1, H / 1080);
    g.save();
    g.globalAlpha = fade * 0.96;
    g.translate(px, py);
    g.rotate(ang);
    g.scale(Math.max(0.2, backScale * mScale), Math.max(0.2, backScale * mScale));
    g.font = '900 108px "Impact", "Arial Black", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.strokeStyle = '#090b12'; g.lineWidth = 22; g.strokeText(cfg[0], 6, 8);
    g.strokeStyle = cfg[2]; g.lineWidth = 11; g.strokeText(cfg[0], 0, 0);
    g.fillStyle = cfg[1]; g.fillText(cfg[0], 0, 0);
    g.restore();
  }

  function drawFractalBolt(g, x1, y1, x2, y2, depth, seed, width, glowColor) {
    if (depth <= 0) {
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
      g.strokeStyle = glowColor; g.lineWidth = width * 2.8; g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(1.5, width); g.stroke();
      return;
    }
    const mx = (x1 + x2) * 0.5 + (randSeed(seed * 17.3) - 0.5) * Math.hypot(x2 - x1, y2 - y1) * 0.34;
    const my = (y1 + y2) * 0.5 + (randSeed(seed * 31.7) - 0.5) * Math.hypot(x2 - x1, y2 - y1) * 0.22;
    drawFractalBolt(g, x1, y1, mx, my, depth - 1, seed * 2 + 1, width, glowColor);
    drawFractalBolt(g, mx, my, x2, y2, depth - 1, seed * 2 + 2, width, glowColor);
    // Nhánh sét phụ
    if (depth >= 2 && randSeed(seed * 43.1) > 0.42) {
      const bx = mx + (randSeed(seed * 59.3) - 0.5) * 320;
      const by = my + 120 + randSeed(seed * 71.1) * 240;
      drawFractalBolt(g, mx, my, bx, by, depth - 2, seed * 3 + 7, width * 0.52, glowColor);
    }
  }

  function drawImpactFrame(g, W, H, t, intensity) {
    // Anime Sakuga Impact Frame (Chớp âm bản difference + đen-trắng tương phản cực mạnh trong 0.09s đầu đòn chí mạng!)
    g.save();
    if (intensity < 0.45) {
      g.globalCompositeOperation = 'difference';
      g.fillStyle = '#ffffff';
      g.fillRect(0, 0, W, H);
    } else {
      g.fillStyle = '#05050a';
      g.globalAlpha = 0.80;
      g.fillRect(0, 0, W, H);
    }
    g.globalCompositeOperation = 'source-over';
    const cx = W * 0.5, cy = H * 0.48;
    const strokeCol = intensity < 0.45 ? '#05050a' : '#ffffff';
    g.strokeStyle = strokeCol;
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2 + randSeed(i * 11) * 0.06;
      const r0 = 80 + randSeed(i * 19) * 180;
      g.lineWidth = 4 + randSeed(i * 23) * 14;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      g.lineTo(cx + Math.cos(a) * 1300, cy + Math.sin(a) * 1300);
      g.stroke();
    }
    g.restore();
  }

  function drawVfxLayer(g, W, H, t, ev) {
    const dur = Math.max(0.5, ev.t1 - ev.t0);
    const p = Math.max(0, Math.min(1, (t - ev.t0) / dur));
    const env = Math.sin(Math.min(1, p * 4.5) * Math.PI * 0.5) * Math.sin(Math.min(1, (1 - p) * 3.5) * Math.PI * 0.5);
    if (env <= 0.01) return;

    const cx = W * (typeof ev.anchorX === 'number' ? ev.anchorX : 0.5), cy = H * 0.46;
    const key = ev.key;
    const hitP = ev.isDash ? 0.60 : 0.26;

    // Nhịp 1 (tụ lực cut-in) & Nhịp 2 (đang chạy lao thật trong 3D): chỉ vẽ vệt tốc độ gọn rìa màn hình để THẤY RÕ nhân vật đang chạy tới, KHÔNG che mặt/người!
    if (ev.isDash && p < hitP - 0.02) {
      g.save();
      g.globalCompositeOperation = 'screen';
      const tick = Math.floor(t * 20);
      if (p >= 0.24) {
        // Vệt gió tốc độ chạy ngang theo nhịp sprint 3D
        for (let i = 0; i < 24; i++) {
          const ly = H * (0.15 + randSeed(i * 19 + tick) * 0.62);
          const lx = ((randSeed(i * 37) * W - t * 2400) % W + W) % W;
          const len = 160 + randSeed(i * 11) * 260;
          g.strokeStyle = i % 3 ? 'rgba(255,255,255,0.42)' : 'rgba(56,189,248,0.52)';
          g.lineWidth = 3 + randSeed(i * 5) * 4;
          g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + len, ly); g.stroke();
        }
      }
      g.restore();
      if (ev.label && p >= 0.04 && p < 0.55 && typeof chuVien === 'function') {
        const isW = W > H;
        g.save(); g.globalAlpha = Math.min(1, env);
        chuVien(g, '⚡ ' + ev.label.toUpperCase(), W / 2, isW ? 62 : 235, isW ? 26 : 44, '#6ee7b7', 900);
        g.restore();
      }
      return;
    }

    // Impact Frame 1-2 khung hình ĐÚNG KHOẢNH KHẮC ĐÒN CHẠM MỤC TIÊU (tuyệt đối ~55ms, không kéo dài!)
    const hitT = ev.t0 + dur * hitP;
    if (/^(vu_no|lien_hoan_tram|doi_chuong|sam_set|kiem_khi|lua_rong)$/.test(key) && t >= hitT && t <= hitT + 0.075) {
      drawImpactFrame(g, W, H, t, (t - hitT) / 0.075);
    }

    const vScale = W > H ? Math.min(1, H / 1080) : 1;
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = Math.min(1, env * 0.96);
    if (vScale < 0.99) {
      g.translate(cx, cy);
      g.scale(vScale, vScale);
      g.translate(-cx, -cy);
    }

    if (key === 'tai_tao') {
      // TÁI TẠO TẾ BÀO BẤT TỬ: Chuỗi xoắn kép DNA phát sáng + hàng trăm hạt tế bào xanh ngọc hội tụ tái sinh!
      const dg = g.createRadialGradient(cx, cy, 20, cx, cy, 620);
      dg.addColorStop(0, 'rgba(167,243,208,0.68)'); dg.addColorStop(0.45, 'rgba(16,185,129,0.34)'); dg.addColorStop(1, 'rgba(6,78,59,0)');
      g.fillStyle = dg; g.fillRect(0, 0, W, H);
      // Cột ánh sáng sinh học + 2 mạch xoắn kép DNA xoay dọc cơ thể
      g.lineCap = 'round';
      for (const phase of [0, Math.PI]) {
        g.beginPath();
        for (let s = 0; s <= 32; s++) {
          const u = s / 32;
          const hy = H * (0.86 - u * 0.72);
          const hx = cx + Math.sin(u * 10.5 + t * 5.2 + phase) * 165;
          if (s === 0) g.moveTo(hx, hy); else g.lineTo(hx, hy);
        }
        g.strokeStyle = phase === 0 ? '#34d399' : '#38bdf8'; g.lineWidth = 14; g.stroke();
        g.strokeStyle = '#ecfdf5'; g.lineWidth = 4.5; g.stroke();
      }
      // Cầu nối base-pair DNA + tế bào phát sáng bay tụ vào tâm
      for (let i = 0; i < 14; i++) {
        const u = (i + 0.5) / 14;
        const hy = H * (0.84 - u * 0.68);
        const x1 = cx + Math.sin(u * 10.5 + t * 5.2) * 165;
        const x2 = cx + Math.sin(u * 10.5 + t * 5.2 + Math.PI) * 165;
        g.strokeStyle = 'rgba(167,243,208,0.55)'; g.lineWidth = 5;
        g.beginPath(); g.moveTo(x1, hy); g.lineTo(x2, hy); g.stroke();
      }
      for (let i = 0; i < 42; i++) {
        const w = (t * 1.1 + randSeed(i * 17)) % 1;
        const a = randSeed(i * 31) * Math.PI * 2 + t * 1.8;
        const r = (1 - w) * 440 + 25;
        const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * 1.25;
        g.fillStyle = i % 2 ? '#a7f3d0' : '#7dd3fc';
        g.beginPath(); g.arc(px, py, 5 + (1 - w) * 9, 0, 7); g.fill();
      }
    } else if (key === 'phao_robot') {
      // PHÁO ROBOT / KHAI HỎA MECHA: Khung khóa mục tiêu HUD + loạt tia laser & tên lửa đồng loạt!
      g.save(); g.translate(cx, cy);
      g.strokeStyle = '#38bdf8'; g.lineWidth = 6;
      g.beginPath(); g.arc(0, 0, 260, 0, 7); g.stroke();
      g.strokeStyle = '#ef4444'; g.lineWidth = 4;
      g.beginPath(); g.arc(0, 0, 175 + Math.sin(t * 24) * 14, 0, 7); g.stroke();
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI * 0.5 + t * 1.5;
        g.beginPath(); g.moveTo(Math.cos(a) * 120, Math.sin(a) * 120); g.lineTo(Math.cos(a) * 320, Math.sin(a) * 320); g.stroke();
      }
      g.restore();
      for (let b = 0; b < 5; b++) {
        const sy = H * (0.18 + b * 0.14);
        const sx = b % 2 === 0 ? 0 : W;
        g.strokeStyle = b % 2 ? 'rgba(56,189,248,0.85)' : 'rgba(249,115,22,0.85)';
        g.lineWidth = 22; g.lineCap = 'round';
        g.beginPath(); g.moveTo(sx, sy); g.lineTo(cx, cy); g.stroke();
        g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.stroke();
      }
    } else if (key === 'doi_chuong') {
      // ĐỐI CHƯỞNG (Beam Clash): Luồng xanh ngọc Doom (trái) đụng độ luồng xanh dương/vàng Siêu anh hùng (phải)!
      const midX = cx + Math.sin(t * 7) * 95;
      const bw = 95 + Math.sin(t * 36) * 24;
      // Luồng trái (Emerald Doom)
      const gL = g.createLinearGradient(0, cy - bw * 1.9, 0, cy + bw * 1.9);
      gL.addColorStop(0, 'rgba(16,185,129,0)'); gL.addColorStop(0.35, 'rgba(16,185,129,0.85)');
      gL.addColorStop(0.5, '#ecfdf5'); gL.addColorStop(0.65, 'rgba(16,185,129,0.85)'); gL.addColorStop(1, 'rgba(16,185,129,0)');
      g.fillStyle = gL; g.fillRect(0, cy - bw * 1.9, midX, bw * 3.8);
      // Luồng phải (Cyan/Gold Hero)
      const gR = g.createLinearGradient(0, cy - bw * 1.9, 0, cy + bw * 1.9);
      gR.addColorStop(0, 'rgba(56,189,248,0)'); gR.addColorStop(0.35, 'rgba(56,189,248,0.85)');
      gR.addColorStop(0.5, '#fef9c3'); gR.addColorStop(0.65, 'rgba(245,158,11,0.85)'); gR.addColorStop(1, 'rgba(56,189,248,0)');
      g.fillStyle = gR; g.fillRect(midX, cy - bw * 1.9, W - midX, bw * 3.8);
      // Lõi va chạm plasma bùng nổ ở giữa
      const coreR = 220 + Math.sin(t * 44) * 45;
      const cg = g.createRadialGradient(midX, cy, 12, midX, cy, coreR);
      cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.35, '#a7f3d0'); cg.addColorStop(0.7, 'rgba(56,189,248,0.45)'); cg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = cg; g.fillRect(midX - coreR, cy - coreR, coreR * 2, coreR * 2);
      // Tia sét văng ra từ điểm đối chưởng
      const tick = Math.floor(t * 18);
      for (let i = 0; i < 6; i++) {
        const a = randSeed(tick * 13 + i * 7) * Math.PI * 2;
        drawFractalBolt(g, midX, cy, midX + Math.cos(a) * 340, cy + Math.sin(a) * 340, 2, tick + i * 19, 4, 'rgba(110,255,210,0.75)');
      }
    } else if (key === 'lien_hoan_tram') {
      // LIÊN HOÀN TRẢM (Judgement Cut): 14 đường kiếm rạch không gian phát sáng liên tiếp rồi vỡ màn hình!
      const nSlash = Math.min(14, Math.floor(p * 22) + 2);
      for (let i = 0; i < nSlash; i++) {
        const a = randSeed(i * 29 + 3) * Math.PI;
        const ox = cx + (randSeed(i * 17) - 0.5) * 620;
        const oy = cy + (randSeed(i * 41) - 0.5) * 860;
        const len = 520 + randSeed(i * 13) * 420;
        const dx = Math.cos(a) * len, dy = Math.sin(a) * len;
        g.beginPath(); g.moveTo(ox - dx, oy - dy); g.lineTo(ox + dx, oy + dy);
        g.lineCap = 'round';
        g.strokeStyle = i % 2 ? 'rgba(56, 189, 248, 0.72)' : 'rgba(192, 132, 252, 0.72)';
        g.lineWidth = 22; g.stroke();
        g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.stroke();
      }
      if (p > 0.72) {
        const sh = (p - 0.72) / 0.28;
        g.fillStyle = `rgba(224, 242, 254, ${(1 - sh) * 0.65})`;
        g.fillRect(0, 0, W, H);
      }
    } else if (key === 'lanh_dia') {
      // LÃNH ĐỊA TRIỂN KHAI (Domain Expansion): Vòm tối mở rộng + hoa văn ma trận + ánh sáng đỏ-tím/xanh ngọc
      g.globalCompositeOperation = 'source-over';
      const rDome = Math.min(1.0, p * 2.2) * 1250;
      const dg = g.createRadialGradient(cx, cy, rDome * 0.25, cx, cy, Math.max(40, rDome));
      dg.addColorStop(0, 'rgba(8, 6, 20, 0.15)');
      dg.addColorStop(0.7, `rgba(28, 8, 42, ${0.58 * env})`);
      dg.addColorStop(1, `rgba(4, 3, 12, ${0.86 * env})`);
      g.fillStyle = dg; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter';
      // 2 vòng ma trận xoay ngược chiều
      for (const [rad, dir, col] of [[420, 1, '#f43f5e'], [310, -1.6, '#a855f7'], [540, 0.6, '#38bdf8']]) {
        g.save(); g.translate(cx, cy); g.rotate(t * dir);
        g.strokeStyle = col; g.lineWidth = 8;
        g.beginPath(); g.arc(0, 0, rad, 0, 7); g.stroke();
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          g.beginPath(); g.moveTo(Math.cos(a) * (rad - 24), Math.sin(a) * (rad - 24));
          g.lineTo(Math.cos(a) * (rad + 24), Math.sin(a) * (rad + 24)); g.stroke();
        }
        g.restore();
      }
      // Mảnh không gian vỡ bay lơ lửng
      for (let i = 0; i < 28; i++) {
        const w = (t * 0.5 + randSeed(i * 19)) % 1;
        const a = randSeed(i * 31) * Math.PI * 2;
        const r = 180 + w * 460;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 1.2;
        g.fillStyle = i % 2 ? 'rgba(244,63,94,0.75)' : 'rgba(168,85,247,0.75)';
        g.beginPath(); g.moveTo(x, y - 22); g.lineTo(x + 14, y + 6); g.lineTo(x - 16, y + 14); g.closePath(); g.fill();
      }
    } else if (key === 'sam_set') {
      // Sấm sét phân nhánh đệ quy thật + sóng điện từ mặt đất
      const flash = Math.exp(-((p * 5) % 1) * 5) * 0.38;
      g.fillStyle = `rgba(125, 225, 255, ${flash})`; g.fillRect(0, 0, W, H);
      const tick = Math.floor(t * 16);
      g.lineCap = 'round'; g.lineJoin = 'round';
      for (let b = 0; b < 3; b++) {
        const sx = W * (0.22 + b * 0.28) + (randSeed(tick + b * 17) - 0.5) * 200;
        const ex = cx + (randSeed(tick * 5 + b * 31) - 0.5) * 320;
        drawFractalBolt(g, sx, 0, ex, H * 0.78, 3, tick * 13 + b * 41, 6, 'rgba(56,189,248,0.80)');
      }
      // Vòng điện giật dưới chân
      for (let r = 0; r < 3; r++) {
        const rw = (t * 2.2 + r * 0.33) % 1;
        g.strokeStyle = `rgba(125, 211, 252, ${(1 - rw) * 0.85})`;
        g.lineWidth = 8 * (1 - rw) + 2;
        g.beginPath(); g.ellipse(cx, H * 0.76, 80 + rw * 440, 26 + rw * 110, 0, 0, 7); g.stroke();
      }
    } else if (key === 'lua_rong') {
      // Hỏa Long Cuồng Nộ: luồng lửa uốn lượn + 60 tàn lửa rực
      const bg = g.createRadialGradient(cx, H * 0.78, 40, cx, H * 0.72, W * 0.9);
      bg.addColorStop(0, 'rgba(255, 200, 70, 0.62)'); bg.addColorStop(0.5, 'rgba(240, 65, 20, 0.35)'); bg.addColorStop(1, 'rgba(200, 20, 10, 0)');
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 64; i++) {
        const w = (t * 1.05 + randSeed(i * 7)) % 1;
        const swirl = Math.sin(w * 9 + t * 5 + (i % 3) * 2.1) * (120 + w * 240);
        const x = cx + swirl + (randSeed(i * 19) - 0.5) * 240;
        const y = H * (0.94 - w * 0.88);
        const r = (1 - w) * 44 + 8;
        const fg = g.createRadialGradient(x, y, 0, x, y, r * 2.2);
        fg.addColorStop(0, 'rgba(255, 252, 220, 0.96)');
        fg.addColorStop(0.38, 'rgba(255, 115, 18, 0.72)');
        fg.addColorStop(1, 'rgba(220, 25, 10, 0)');
        g.fillStyle = fg; g.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4);
      }
    } else if (key === 'kiem_khi') {
      // Kiếm Khí Trảm Thiên: 2 lớp bán nguyệt sắc lẹm + vệt dư ảnh
      const sp = (p * 2.2) % 1;
      for (const [lag, col, lw] of [[0.06, 'rgba(56,189,248,0.45)', 56], [0, 'rgba(110,231,183,0.75)', 36], [0, '#ffffff', 12]]) {
        const s2 = Math.max(0, sp - lag);
        g.save(); g.translate(cx, cy); g.rotate(-0.55 + s2 * 1.15);
        g.beginPath(); g.arc(0, 0, 400 + s2 * 300, -0.95, 0.95);
        g.strokeStyle = col; g.lineWidth = lw * (1 - s2 * 0.4); g.lineCap = 'round'; g.stroke();
        g.restore();
      }
      for (let i = 0; i < 28; i++) {
        const a = randSeed(i * 13) * Math.PI * 2;
        const d = sp * (180 + randSeed(i * 29) * 440);
        g.fillStyle = i % 2 ? '#e0f7ff' : '#a7f3d0';
        g.beginPath(); g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, (1 - sp) * 14 + 2, 0, 7); g.fill();
      }
    } else if (key === 'nang_luong') {
      // Plasma Hủy Diệt (Doctor Doom Emerald Beam)
      const beamW = 105 + Math.sin(t * 32) * 28;
      const bg = g.createLinearGradient(0, cy - beamW * 2, 0, cy + beamW * 2);
      bg.addColorStop(0, 'rgba(16,185,129,0)'); bg.addColorStop(0.32, 'rgba(16,185,129,0.82)');
      bg.addColorStop(0.5, '#ffffff'); bg.addColorStop(0.68, 'rgba(16,185,129,0.82)'); bg.addColorStop(1, 'rgba(16,185,129,0)');
      g.fillStyle = bg; g.fillRect(0, cy - beamW * 2, W, beamW * 4);
      for (let i = 0; i < 5; i++) {
        const rw = (t * 2.0 + i * 0.2) % 1;
        g.strokeStyle = `rgba(110, 255, 200, ${(1 - rw) * 0.9})`;
        g.lineWidth = 12 * (1 - rw) + 2;
        g.beginPath(); g.ellipse(cx, cy, 90 + rw * 520, 150 + rw * 580, 0, 0, 7); g.stroke();
      }
    } else if (key === 'ma_phap') {
      g.save(); g.translate(cx, cy); g.scale(1, 0.58); g.rotate(t * 1.6);
      const R = 390;
      g.strokeStyle = '#fbbf24'; g.lineWidth = 14; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke();
      g.strokeStyle = '#34d399'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, R * 0.80, 0, 7); g.stroke();
      for (let rot = 0; rot < 2; rot++) {
        g.beginPath();
        for (let i = 0; i <= 3; i++) {
          const a = rot * Math.PI / 3 + i * (Math.PI * 2 / 3);
          if (i === 0) g.moveTo(Math.cos(a) * R * 0.80, Math.sin(a) * R * 0.80);
          else g.lineTo(Math.cos(a) * R * 0.80, Math.sin(a) * R * 0.80);
        }
        g.strokeStyle = rot === 0 ? '#fde047' : '#6ee7b7'; g.lineWidth = 9; g.stroke();
      }
      g.restore();
    } else if (key === 'bang_gia') {
      const fg = g.createRadialGradient(cx, cy, 50, cx, cy, W * 0.85);
      fg.addColorStop(0, 'rgba(186,230,253,0.42)'); fg.addColorStop(1, 'rgba(14,165,233,0)');
      g.fillStyle = fg; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 42; i++) {
        const w = (t * 0.8 + randSeed(i * 11)) % 1;
        g.save(); g.translate(randSeed(i * 23) * W, w * H); g.rotate(t * 2.4 + i);
        g.fillStyle = 'rgba(224, 242, 254, 0.88)';
        g.beginPath(); g.moveTo(0, -28); g.lineTo(14, 0); g.lineTo(0, 28); g.lineTo(-14, 0); g.closePath(); g.fill();
        g.restore();
      }
    } else if (key === 'bong_toi') {
      g.globalCompositeOperation = 'source-over';
      const vg = g.createRadialGradient(cx, cy, W * 0.18, cx, cy, W * 0.85);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(0.7, `rgba(6,28,20,${0.55 * env})`); vg.addColorStop(1, `rgba(2,8,10,${0.84 * env})`);
      g.fillStyle = vg; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 32; i++) {
        const w = (t * 0.95 + randSeed(i * 9)) % 1;
        const a = randSeed(i * 17) * Math.PI * 2 + t * 0.8;
        const r = 160 + w * 420;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 1.25;
        const sg = g.createRadialGradient(x, y, 0, x, y, 85 * (1 - w) + 20);
        sg.addColorStop(0, 'rgba(52, 211, 153, 0.65)'); sg.addColorStop(0.5, 'rgba(139, 92, 246, 0.35)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = sg; g.fillRect(x - 105, y - 105, 210, 210);
      }
    } else if (key === 'vu_no') {
      const ep = (p * 1.8) % 1;
      const blastR = 80 + ep * 820;
      const eg = g.createRadialGradient(cx, cy, 0, cx, cy, blastR);
      eg.addColorStop(0, `rgba(255,255,245,${(1 - ep) * 0.95})`);
      eg.addColorStop(0.42, `rgba(255,140,25,${(1 - ep) * 0.72})`);
      eg.addColorStop(1, 'rgba(220,20,10,0)');
      g.fillStyle = eg; g.fillRect(0, 0, W, H);
      for (const mult of [0.85, 1.08]) {
        g.strokeStyle = `rgba(255, 235, 160, ${(1 - ep) * 0.9})`;
        g.lineWidth = 26 * (1 - ep) + 3;
        g.beginPath(); g.arc(cx, cy, blastR * mult, 0, 7); g.stroke();
      }
    } else if (key === 'toc_do') {
      const tick = Math.floor(t * 20);
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * Math.PI * 2 + randSeed(tick + i) * 0.08;
        const r0 = 220 + randSeed(tick * 7 + i * 3) * 200;
        g.strokeStyle = i % 3 ? 'rgba(255,255,255,0.62)' : 'rgba(56,189,248,0.65)';
        g.lineWidth = 3 + randSeed(i * 5) * 7;
        g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * 1250, cy + Math.sin(a) * 1250); g.stroke();
      }
    } else if (key === 'khien') {
      g.save(); g.translate(cx, cy);
      const sr = 380 + Math.sin(t * 10) * 16;
      for (const sc of [1.0, 0.72]) {
        g.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3 + Math.PI / 6;
          if (i === 0) g.moveTo(Math.cos(a) * sr * sc, Math.sin(a) * sr * sc);
          else g.lineTo(Math.cos(a) * sr * sc, Math.sin(a) * sr * sc);
        }
        g.closePath();
        g.fillStyle = 'rgba(56, 189, 248, 0.16)'; g.fill();
        g.strokeStyle = '#38bdf8'; g.lineWidth = sc === 1 ? 14 : 6; g.stroke();
      }
      g.restore();
    } else if (key === 'sao_bang') {
      // Vết nứt đa vũ trụ + mưa sao băng rực cháy
      const tick = Math.floor(t * 6);
      drawFractalBolt(g, W * 0.12, H * 0.08, W * 0.88, H * 0.42, 3, tick + 9, 5, 'rgba(192,132,252,0.85)');
      for (let i = 0; i < 24; i++) {
        const w = (t * 1.2 + randSeed(i * 11)) % 1;
        const sx = randSeed(i * 37) * W * 1.25;
        const sy = -100 + w * (H + 220);
        const ex = sx - w * 560;
        const mg = g.createLinearGradient(ex, sy, ex + 160, sy - 200);
        mg.addColorStop(0, '#ffffff'); mg.addColorStop(0.35, i % 2 ? '#38bdf8' : '#c084fc'); mg.addColorStop(1, 'rgba(56,189,248,0)');
        g.strokeStyle = mg; g.lineWidth = 9; g.lineCap = 'round';
        g.beginPath(); g.moveTo(ex, sy); g.lineTo(ex + 160, sy - 200); g.stroke();
      }
    } else {
      // Hào quang bộc phát + tia sét xung quanh
      const ag = g.createRadialGradient(cx, cy + 120, 40, cx, cy + 60, 620);
      ag.addColorStop(0, 'rgba(255,248,190,0.48)'); ag.addColorStop(0.45, 'rgba(52,211,153,0.30)'); ag.addColorStop(1, 'rgba(16,185,129,0)');
      g.fillStyle = ag; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 48; i++) {
        const w = (t * 1.25 + randSeed(i * 13)) % 1;
        const x = cx + (randSeed(i * 29) - 0.5) * 720;
        const y = H * 0.90 - w * H * 0.78;
        g.strokeStyle = i % 2 ? 'rgba(253,224,71,0.80)' : 'rgba(52,211,153,0.80)';
        g.lineWidth = 7 * (1 - w) + 2; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 42 + randSeed(i * 7) * 70); g.stroke();
      }
    }
    g.restore();

    // Yutapon 3D Debris Cubes + Itano Circus Corkscrews + Manga Onomatopoeia SFX bùng nổ ĐÚNG lúc chạm đòn (p >= hitP)!
    const impactP = Math.max(0, Math.min(1, (p - hitP) / Math.max(0.25, 1 - hitP)));
    if (/^(vu_no|doi_chuong|sam_set|lua_rong|kiem_khi|lien_hoan_tram|sao_bang)$/.test(key) && p >= hitP) {
      drawYutaponDebris(g, cx, cy, impactP, t, key);
    }
    if (/^(doi_chuong|sao_bang|nang_luong|lua_rong)$/.test(key) && p >= hitP - 0.12) {
      drawItanoCircus(g, W, H, cx, cy, impactP, t, key);
    }
    if (ev.explicit && p >= hitP) {
      drawMangaSfx(g, W, H, impactP, key);
    }

    // Thanh điện ảnh (Cinema Letterbox Bars) mượt — tỷ lệ gọn cho cả 720p ngang & 9:16 dọc, KHÔNG che phụ đề!
    const isW2 = W > H;
    if (ev.explicit) {
      const barH = Math.round((isW2 ? 22 : 54) * env);
      g.save();
      g.fillStyle = 'rgba(4, 6, 14, 0.84)';
      g.fillRect(0, 0, W, barH);
      g.fillRect(0, H - barH, W, barH);
      g.restore();
    }
    // Tên tuyệt kỹ gọn sắc nét phía trên (tự ẩn sớm trước chuyển cảnh)
    if (ev.label && p >= 0.04 && p < 0.68 && typeof chuVien === 'function') {
      g.save();
      g.globalAlpha = Math.min(1, env);
      chuVien(g, '⚡ ' + ev.label.toUpperCase(), W / 2, isW2 ? 62 : 235, isW2 ? 26 : 44, '#6ee7b7', 900);
      g.restore();
    }
  }

  // =========================================================================
  // 6. PRO V6 CINEMA POST-PROCESSING (UFOTABLE BLOOM + GOD RAYS + LUT + VIGNETTE + EMBERS)
  // =========================================================================
  let _BLOOM_CVS = null;
  let _BLOOM_CTX = null;
  function getBloomBuffer(w, h) {
    const bw = Math.max(2, Math.floor(w / 2)), bh = Math.max(2, Math.floor(h / 2));
    if (!_BLOOM_CVS || _BLOOM_CVS.width !== bw || _BLOOM_CVS.height !== bh) {
      if (typeof document !== 'undefined' && document.createElement) {
        _BLOOM_CVS = document.createElement('canvas');
        _BLOOM_CVS.width = bw; _BLOOM_CVS.height = bh;
        _BLOOM_CTX = _BLOOM_CVS.getContext('2d');
      } else if (typeof cvs === 'function') {
        _BLOOM_CVS = cvs(bw, bh);
        _BLOOM_CTX = _BLOOM_CVS.getContext('2d');
      }
    }
    return _BLOOM_CVS ? { c: _BLOOM_CVS, g: _BLOOM_CTX, w: bw, h: bh } : null;
  }

  function drawCinemaPostPass(g, canvas, W, H, t, sceneId, sceneAge, hasActiveVfx, hasHeavyVfx) {
    const sid = String(sceneId || '');
    const customDark = (typeof KHO !== 'undefined' && KHO[sid] && KHO[sid].toi) ? true : false;
    const isDarkCombat = customDark || /^(chien_truong|cung_hac_am|vu_tru|cyberpunk|tan_the|huyet_nguc|bi_canh|hem_toi|benh_vien_ma|ham_xe|cong_biet_thu|khach_san|bang_nguyen|ham_tru_an|phong_lab_sinh_hoc|xuong_robot|thanh_pho_dong_bang|dong_bang_co)$/.test(sid);
    const isWarmEpic = !customDark && /^(cong_truong|tien_canh|dau_truong|san_bong|phong_hop_vip|biet_thu|le_duong|sanh_tiec|hoa_vien|pho_co)$/.test(sid);

    // 0. Thời tiết & Không khí riêng từng bối cảnh (Bão tuyết + Cực quang Băng Nguyên, Phòng Lab DNA, Tia hàn Xưởng Robot, Mưa đêm, Scanline Cyberpunk, Sao Vũ Trụ!)
    g.save();
    const _kStyle = (typeof KHO !== 'undefined' && KHO[sid] && KHO[sid].__vsubStyle) ? String(KHO[sid].__vsubStyle) : '';
    if (/^(bang_nguyen|thanh_pho_dong_bang|dong_bang_co)$/.test(sid) || _kStyle === 'ice' || (typeof KHO !== 'undefined' && KHO[sid] && KHO[sid].ten && /băng|tuyết|đông/i.test(KHO[sid].ten))) {
      // Cực quang bắc cực (Aurora Borealis) uốn lượn phía trời cao cho map băng giá ngoài trời!
      if (sid !== 'dong_bang_co') {
        g.save();
        g.globalCompositeOperation = 'screen';
        const ag = g.createLinearGradient(0, 0, W, H * 0.36);
        ag.addColorStop(0, 'rgba(16, 185, 129, 0.14)');
        ag.addColorStop(0.5, 'rgba(56, 189, 248, 0.16)');
        ag.addColorStop(1, 'rgba(139, 92, 246, 0.10)');
        g.fillStyle = ag;
        g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0);
        for (let x = W; x >= 0; x -= 90) g.lineTo(x, H * 0.24 + Math.sin(x * 0.008 + t * 1.1) * 58);
        g.closePath(); g.fill();
        g.restore();
      }
      // Bão tuyết chéo dày đặc có độ sâu 3 lớp (hạt gần to mờ + hạt xa nhỏ sắc nét!)
      for (let i = 0; i < 72; i++) {
        const w = (t * (0.45 + randSeed(i * 13) * 0.75) + randSeed(i * 29)) % 1;
        const sx = ((randSeed(i * 37) * (W + 360) - w * 460 + Math.sin(t * 2 + i) * 32) % (W + 360) + (W + 360)) % (W + 360) - 120;
        const sy = w * (H + 160) - 80;
        const rad = i < 16 ? (5.5 + randSeed(i * 7) * 5.0) : (2.0 + randSeed(i * 7) * 3.0);
        g.fillStyle = i < 16 ? 'rgba(224, 242, 254, 0.55)' : 'rgba(240, 249, 255, 0.82)';
        g.beginPath(); g.arc(sx, sy, rad, 0, 7); g.fill();
      }
      // Viền sương băng xanh nhẹ ở 4 góc ống kính
      const fg = g.createRadialGradient(W * 0.5, H * 0.5, W * 0.38, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
      fg.addColorStop(0, 'rgba(186,230,253,0)'); fg.addColorStop(1, 'rgba(125,211,252,0.16)');
      g.fillStyle = fg; g.fillRect(0, 0, W, H);
    } else if (sid === 'phong_lab_sinh_hoc' || _kStyle === 'lab') {
      // Hạt tế bào sinh học xanh ngọc + đường quét hologram y sinh
      g.fillStyle = 'rgba(52, 211, 153, 0.04)';
      for (let y = (Math.floor(t * 28) % 16); y < H; y += 16) g.fillRect(0, y, W, 2);
    } else if (sid === 'xuong_robot') {
      // Tia lửa hàn cơ khí rơi lấp lánh trong xưởng chế tạo robot
      g.globalCompositeOperation = 'screen';
      for (let i = 0; i < 24; i++) {
        const w = (t * 1.4 + randSeed(i * 19)) % 1;
        const sx = W * (0.15 + randSeed(i * 31) * 0.70) + Math.sin(i * 5) * w * 140;
        const sy = H * 0.25 + w * H * 0.65;
        g.strokeStyle = 'rgba(253, 224, 71, 0.65)'; g.lineWidth = 2.5;
        g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx - 6, sy - 20); g.stroke();
      }
    } else if (/^(hem_toi|pho_dem|benh_vien_ma|cong_biet_thu)$/.test(sid)) {
      // Mưa rơi chéo phản chiếu ánh đèn đêm
      g.strokeStyle = 'rgba(186, 230, 253, 0.24)';
      g.lineWidth = 2.2;
      for (let i = 0; i < 42; i++) {
        const w = (t * 2.1 + randSeed(i * 17)) % 1;
        const rx = ((randSeed(i * 31) * (W + 260) - w * 220) % (W + 260) + (W + 260)) % (W + 260) - 80;
        const ry = w * (H + 160) - 80;
        g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 14, ry + 56); g.stroke();
      }
    } else if (sid === 'cyberpunk') {
      // Sọc hologram & tia dữ liệu neon bay lên
      g.fillStyle = 'rgba(34, 211, 238, 0.045)';
      for (let y = (Math.floor(t * 40) % 12); y < H; y += 12) g.fillRect(0, y, W, 2);
    } else if (sid === 'vu_tru') {
      // Sao lấp lánh nền đa vũ trụ
      for (let i = 0; i < 36; i++) {
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.4 + i * 1.9));
        g.fillStyle = `rgba(224, 242, 254, ${(tw * 0.55).toFixed(2)})`;
        g.beginPath(); g.arc(randSeed(i * 53) * W, randSeed(i * 71) * H * 0.65, 1.8 + randSeed(i * 11) * 2.5, 0, 7); g.fill();
      }
    }
    // Quét ánh sáng điện ảnh (Anamorphic Lens Sweep) chạy mượt SAU khi hopDen fade-in của may.js hoàn tất (0.16..0.38s) — KHÔNG đấu nhau với nền đen chuyển cảnh!
    if (sceneAge >= 0.16 && sceneAge < 0.38) {
      const wp = (sceneAge - 0.16) / 0.22;
      const alpha = Math.sin(wp * Math.PI) * 0.22;
      g.globalCompositeOperation = 'screen';
      const sweepX = -W * 0.3 + wp * W * 1.6;
      const wg = g.createLinearGradient(sweepX - 240, 0, sweepX + 240, 0);
      wg.addColorStop(0, 'rgba(0,0,0,0)');
      wg.addColorStop(0.5, `rgba(125,211,252,${alpha.toFixed(3)})`);
      wg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = wg; g.fillRect(0, 0, W, H);
    }
    g.restore();

    // 1. Tia sáng xuyên mây (God Rays) & Hạt bụi năng lượng / Tàn lửa lơ lửng theo map
    g.save();
    g.globalCompositeOperation = 'screen';
    if (isWarmEpic) {
      const rayG = g.createLinearGradient(W * 0.15, 0, W * 0.85, H * 0.65);
      rayG.addColorStop(0, 'rgba(255, 232, 165, 0.16)');
      rayG.addColorStop(0.5, 'rgba(255, 210, 120, 0.06)');
      rayG.addColorStop(1, 'rgba(255, 210, 120, 0)');
      g.fillStyle = rayG;
      g.beginPath();
      g.moveTo(W * 0.05, 0); g.lineTo(W * 0.55, 0);
      g.lineTo(W * 0.95, H * 0.62); g.lineTo(W * 0.35, H * 0.62);
      g.closePath(); g.fill();
    }
    // Hạt tàn lửa / linh khí bay nổi tạo chiều sâu 3D điện ảnh
    const pCount = hasActiveVfx ? 28 : 14;
    for (let i = 0; i < pCount; i++) {
      const spd = 0.08 + randSeed(i * 19) * 0.14;
      const prog = (t * spd + randSeed(i * 41)) % 1;
      const px = (randSeed(i * 13) * W + Math.sin(t * 1.6 + i) * 38 + W) % W;
      const py = H * (1.02 - prog * 1.04);
      const rad = 2.2 + randSeed(i * 7) * (hasActiveVfx ? 4.8 : 2.8);
      g.fillStyle = sid === 'huyet_nguc' || sid === 'tan_the' || sid === 'chien_truong'
        ? (i % 2 ? 'rgba(251,146,60,0.65)' : 'rgba(248,113,113,0.55)')
        : sid === 'cyberpunk' || sid === 'vu_tru'
          ? (i % 2 ? 'rgba(56,189,248,0.60)' : 'rgba(192,132,252,0.55)')
          : 'rgba(254,240,138,0.45)';
      g.beginPath(); g.arc(px, py, rad, 0, Math.PI * 2); g.fill();
    }
    g.restore();

    // 2. Ufotable Offscreen Bloom Pass (tạo quầng phát sáng thật cho mọi Skill VFX và vùng sáng!)
    if (hasActiveVfx) {
      const buf = getBloomBuffer(W, H);
      if (buf && buf.g) {
        try {
          buf.g.clearRect(0, 0, buf.w, buf.h);
          buf.g.drawImage(canvas, 0, 0, buf.w, buf.h);
          g.save();
          g.globalCompositeOperation = 'screen';
          g.globalAlpha = hasHeavyVfx ? 0.36 : 0.24;
          if ('filter' in g) g.filter = hasHeavyVfx ? 'blur(12px) brightness(145%)' : 'blur(8px) brightness(125%)';
          g.drawImage(buf.c, 0, 0, W, H);
          g.restore();
        } catch (_) {}
      }
      // Radial Manga Speedlines cực gọn dọc rìa khung hình khi tung chiêu nặng
      if (hasHeavyVfx) {
        g.save();
        g.globalCompositeOperation = 'screen';
        const tick = Math.floor(t * 16);
        for (let i = 0; i < 36; i++) {
          const a = (i / 36) * Math.PI * 2 + randSeed(tick + i) * 0.12;
          const r0 = 360 + randSeed(tick * 5 + i) * 180;
          g.strokeStyle = 'rgba(255,255,255,0.28)';
          g.lineWidth = 2 + randSeed(i * 11) * 4;
          g.beginPath();
          g.moveTo(W * 0.5 + Math.cos(a) * r0, H * 0.45 + Math.sin(a) * r0);
          g.lineTo(W * 0.5 + Math.cos(a) * 1300, H * 0.45 + Math.sin(a) * 1300);
          g.stroke();
        }
        g.restore();
      }
    }

    // 3. Cinema Color Grading (Teal Shadows + Warm Highlights) & Lens Vignette
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = isDarkCombat ? 'rgba(18, 36, 58, 0.14)' : 'rgba(25, 35, 55, 0.06)';
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'screen';
    g.fillStyle = isDarkCombat ? 'rgba(245, 130, 75, 0.045)' : 'rgba(255, 220, 150, 0.04)';
    g.fillRect(0, 0, W, H);
    g.restore();

    g.save();
    const vg = g.createRadialGradient(W * 0.5, H * 0.46, W * 0.34, W * 0.5, H * 0.48, Math.max(W, H) * 0.72);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, isDarkCombat ? 'rgba(4,6,14,0.52)' : 'rgba(8,10,18,0.26)');
    g.fillStyle = vg;
    g.fillRect(0, 0, W, H);
    g.restore();
  }

  function _drawRoundedPill(g, x, y, w, h, r) {
    g.beginPath();
    if (typeof g.roundRect === 'function') {
      g.roundRect(x, y, w, h, r);
    } else {
      g.moveTo(x + r, y);
      g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
      g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
      g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
    }
    g.closePath();
  }

  function _speakerBadgeAccent(name, vaiId) {
    const low = (String(name || '') + ' ' + String(vaiId || '')).toLowerCase();
    if (/(doom|phan_dien|phản diện|ma_ton|zombie|boss|trum|trùm|dai_ca|tu_seo|sẹo|ác|hắc)/.test(low)) return '#f43f5e';
    if (/(nu_|nữ|tien_nu|chi_hang|me\b|mẹ|linh|lan|ngọc|huyền|an\b|my|trúc|tiểu thư|công chúa)/.test(low)) return '#f472b6';
    if (/(phap_su|thay_|thầy|dao_si|lão|trưởng lão|sư phụ|giám thị)/.test(low)) return '#fbbf24';
    return '#38bdf8';
  }

  if (typeof _origVeKB === 'function') {
    window.veKB = function (t) {
      // Xác định cảnh hiện tại + kiểm tra có đang nằm trong vùng hopDen chuyển cảnh không (để VFX không bao giờ tràn/xé khung lúc cắt cảnh!)
      let curC = null;
      let curShot = null;
      let sceneId = '';
      let sceneAge = 99;
      let sceneRem = 99;
      try {
        if (typeof TL_ !== 'undefined' && TL_ && Array.isArray(TL_.canh)) {
          curC = TL_.canh.find(c => t >= c.t0 - 0.02 && t <= c.t1 + 0.02) || null;
          if (curC) {
            sceneId = curC.id || '';
            sceneAge = Math.max(0, t - curC.t0);
            sceneRem = Math.max(0, curC.t1 - t);
          }
          if (Array.isArray(TL_.shots)) {
            curShot = TL_.shots.find(sh => t >= sh.t0 && t < sh.t1) || null;
          }
        }
      } catch (_) {}

      const inTransitionFade = (sceneAge < 0.15) || (sceneRem < 0.14) || (curShot && curShot.k === 'ket');
      const list = _VSUB_ACTIVE_VFX || [];
      const active = inTransitionFade ? [] : list.filter(e => t >= e.t0 && t <= e.t1 && (!e.sceneId || !sceneId || e.sceneId === sceneId));
      const heavyEv = active.find(e => /^(sam_set|vu_no|kiem_khi|nang_luong|doi_chuong|lien_hoan_tram|lanh_dia|lua_rong)$/.test(e.key));
      const heavy = !!heavyEv;
      let renderT = t;
      let inRgbSplit = false;
      let inImpactSil = false;
      if (heavyEv) {
        const hDur = Math.max(0.5, heavyEv.t1 - heavyEv.t0);
        const hitP = heavyEv.isDash ? 0.60 : 0.26;
        const hitT = heavyEv.t0 + hDur * hitP;
        // SỬA LỖI KHỰNG 0.4s: Hitstop chuẩn tuyệt đối 55ms (~1 khung hình ở 24fps) thay vì 8% * 4.5s!
        if (t >= hitT && t <= hitT + 0.055) {
          renderT = hitT;
        }
        if (t >= hitT && t <= hitT + 0.048) {
          inImpactSil = true;
        }
        if (t >= hitT + 0.045 && t <= hitT + 0.22) {
          inRgbSplit = true;
        }
      }

      // Truyền trạng thái kỹ năng vào veCanh (Depth-Sandwich lua/dai + WebGL RIM + Silhouette) & matNguoi (Mắt phát sáng Anime!)
      const topEv = heavyEv || active[0] || null;
      if (topEv && !_VSUB_NO_MAGIC) {
        const d_ = Math.max(0.5, topEv.t1 - topEv.t0);
        const p_ = Math.max(0, Math.min(1, (t - topEv.t0) / d_));
        const env_ = Math.sin(Math.min(1, p_ * 4.5) * Math.PI * 0.5) * Math.sin(Math.min(1, (1 - p_) * 3.5) * Math.PI * 0.5);
        window.__VSUB_CUR_VFX = { key: topEv.key, env: env_, p: p_ };
        window.__VSUB_EYE_GLOW = (heavy || (curShot && curShot.k === 'tia')) ? _skillRimAndPalette(topEv.key).eye : null;
        window.__VSUB_SILHOUETTE = inImpactSil;
      } else {
        window.__VSUB_CUR_VFX = null;
        window.__VSUB_EYE_GLOW = (!inTransitionFade && !_VSUB_NO_MAGIC && curShot && curShot.k === 'tia') ? '#38bdf8' : null;
        window.__VSUB_SILHOUETTE = false;
      }

      // BROADCAST COMPOSITING: Tạm ẩn phụ đề khỏi _origVeKB để rung lắc / xoay camera / chớp Impact Frame / Bloom CHỈ tác động lên thế giới 3D,
      // sau đó vẽ lại phụ đề ĐỨNG YÊN SẮC NÉT ở lớp trên cùng (KHÔNG BAO GIỜ bị rung chữ hay đen chữ!)
      const hasTlPhude = (typeof TL_ !== 'undefined' && TL_ && Array.isArray(TL_.phude));
      const savedPhude = hasTlPhude ? TL_.phude : null;
      if (hasTlPhude) TL_.phude = [];
      let canvas;
      try {
        canvas = _origVeKB(renderT);
      } finally {
        if (hasTlPhude) TL_.phude = savedPhude;
        window.__VSUB_CUR_VFX = null;
        window.__VSUB_EYE_GLOW = null;
        window.__VSUB_SILHOUETTE = false;
      }

      try {
        if (!canvas) return canvas;
        const g = canvas.getContext('2d');
        const W = canvas.width, H = canvas.height;

        // Camera sống động cho MỌI thể loại:
        // - Chuyển động thở & push-in 3D đã chạy trực tiếp bên trong window.mayQuay (SẮC NÉT 100%, ZERO 2D self-blit blur, ZERO giật 0.15s!)
        // - Học đường NO-MAGIC two-shot: chỉ thêm nhẹ tương phản sáng/tối phân biệt người nói/nghe.
        if (_VSUB_NO_MAGIC && curShot && curShot.k === 'nhom' && Array.isArray(curShot.ai) && curShot.ai.length >= 2 && curC && curC.P) {
          const sp = curC.P[curShot.ai[0]], ls = curC.P[curShot.ai[1]];
          const spX = sp && sp.cho ? sp.cho.x : -1, lsX = ls && ls.cho ? ls.cho.x : 1;
          if (spX !== lsX) {
            const grad = g.createLinearGradient(lsX > spX ? W * 0.45 : W * 0.55, 0, lsX > spX ? W : 0, 0);
            grad.addColorStop(0, 'rgba(0,0,0,0)');
            grad.addColorStop(1, 'rgba(0,0,0,0.16)');
            g.save(); g.fillStyle = grad; g.fillRect(0, 0, W, H); g.restore();
          }
        }
        // Hồi tưởng: sepia + vignette mờ viền + flash/crossfade đầu cảnh
        if (curC && curC.__flashback) {
          g.save();
          try { g.filter = 'sepia(0.55) saturate(0.85) contrast(1.02) brightness(1.03)'; } catch (_) {}
          g.drawImage(canvas, 0, 0);
          g.restore();
          g.save();
          g.fillStyle = 'rgba(255,190,90,0.10)';
          g.fillRect(0, 0, W, H);
          const vg = g.createRadialGradient(W / 2, H * 0.42, H * 0.22, W / 2, H * 0.42, H * 0.62);
          vg.addColorStop(0, 'rgba(40,20,5,0)');
          vg.addColorStop(1, 'rgba(40,20,5,0.55)');
          g.fillStyle = vg;
          g.fillRect(0, 0, W, H);
          if (sceneAge < 0.35) {
            g.fillStyle = 'rgba(255,246,220,' + Math.max(0, (0.35 - sceneAge) * 0.9).toFixed(3) + ')';
            g.fillRect(0, 0, W, H);
          }
          g.restore();
        }

        if (active.length) {
          // Chỉ rung & nghiêng mạnh lúc va chạm/đối chưởng (KHÔNG rung mạnh làm mờ lúc nhân vật đang chạy lao tới!)
          const inImpactPhase = active.some(e => {
            const d_ = Math.max(0.5, e.t1 - e.t0);
            const pp = (t - e.t0) / d_;
            return pp >= (e.isDash ? 0.58 : 0.24);
          });
          if (inImpactPhase) {
            const tilt = heavy ? Math.sin(t * 7.5) * 0.028 : Math.sin(t * 3.2) * 0.012;
            const zoom = heavy ? 1.045 : 1.02;
            const dx = heavy ? Math.sin(t * 72) * 9 : Math.sin(t * 28) * 3;
            const dy = heavy ? Math.cos(t * 63) * 8 : Math.cos(t * 24) * 2;
            g.save();
            g.translate(W * 0.5 + dx, H * 0.5 + dy);
            g.rotate(tilt);
            g.scale(zoom, zoom);
            g.drawImage(canvas, -W * 0.5, -H * 0.5);
            if (inRgbSplit) {
              g.globalCompositeOperation = 'screen';
              g.globalAlpha = 0.20;
              g.drawImage(canvas, -W * 0.5 - 10, -H * 0.5);
              g.drawImage(canvas, -W * 0.5 + 10, -H * 0.5);
            }
            g.restore();
          }

          for (const ev of active) drawVfxLayer(g, W, H, t, ev);
        }

        // Hậu kỳ điện ảnh Pro V13 chạy LIÊN TỤC không bị bật/tắt đột ngột ở mốc 0.15s (hết khựng khi chuyển cảnh!)
        if (!curShot || curShot.k !== 'ket') {
          drawCinemaPostPass(g, canvas, W, H, t, sceneId, sceneAge, active.length > 0, heavy);
        }

        const isWideOut = W > H;
        // Cold-Open Viral Title Badge (0.15s..2.35s đầu tập — gọn sắc nét cho cả 720p ngang & 9:16 dọc!)
        const epTitle = (typeof KB_ !== 'undefined' && KB_ && KB_.ten) ? String(KB_.ten).trim() : '';
        if (epTitle && t >= 0.15 && t <= 2.35 && (!curShot || curShot.k !== 'ket')) {
          const tAlpha = Math.min(1, (t - 0.15) / 0.22, (2.35 - t) / 0.35);
          if (tAlpha > 0.02) {
            g.save();
            g.globalAlpha = tAlpha * 0.94;
            let fz = isWideOut ? 22 : 36;
            g.font = `800 ${fz}px T, sans-serif`;
            const maxW = W - (isWideOut ? 220 : 180);
            const rawTw = typeof g.measureText === 'function' ? (g.measureText(epTitle).width || 420) : 420;
            if (rawTw > maxW && rawTw > 0) {
              fz = Math.max(isWideOut ? 16 : 24, Math.floor(fz * maxW / rawTw));
              g.font = `800 ${fz}px T, sans-serif`;
            }
            const tw = Math.min(maxW, typeof g.measureText === 'function' ? (g.measureText(epTitle).width || 420) : 420);
            const bw = tw + (isWideOut ? 48 : 68), bh = fz + (isWideOut ? 20 : 34);
            const bx = (W - bw) * 0.5, by = isWideOut ? 22 : 82;
            _drawRoundedPill(g, bx, by, bw, bh, isWideOut ? 12 : 18);
            g.fillStyle = 'rgba(8, 12, 24, 0.78)'; g.fill();
            g.lineWidth = isWideOut ? 2 : 2.5; g.strokeStyle = 'rgba(56, 189, 248, 0.75)'; g.stroke();
            _drawRoundedPill(g, bx + (isWideOut ? 9 : 12), by + (isWideOut ? 7 : 10), isWideOut ? 5 : 8, bh - (isWideOut ? 14 : 20), 4);
            g.fillStyle = '#38bdf8'; g.fill();
            g.fillStyle = '#f8fafc'; g.textAlign = 'center'; g.textBaseline = 'middle';
            g.fillText(epTitle, W * 0.5 + 4, by + bh * 0.5 + 1);
            g.restore();
          }
        }

        // Vẽ lại phụ đề SẮC NÉT, ĐỨNG YÊN TUYỆT ĐỐI ở lớp trên cùng (tự căn chuẩn 1280x720 ngang & 1080x1920 dọc!)
        if (savedPhude && (!curShot || curShot.k !== 'ket') && typeof chuVien === 'function') {
          const p = savedPhude.find(x => t >= x.t0 && t < x.t1);
          if (p && p.s) {
            const L = isWideOut ? [p.s.replace(/\|/g, ' ')] : p.s.split('|');
            const rawFade = Math.min(1, Math.max(0, (t - p.t0 + 0.04) / 0.10));
            const sceneFade = Math.min(1, sceneAge / 0.14, sceneRem / 0.12);
            const finalAlpha = rawFade * Math.max(0, Math.min(1, sceneFade));
            let q = isWideOut ? 34 : 66;
            const subY = isWideOut ? (H - 54) : 1560;
            const maxSubW = W - (isWideOut ? 140 : 110);
            g.font = `800 ${q}px T`;
            if (typeof g.measureText === 'function') {
              const mw = Math.max(...L.map(x => g.measureText(x).width || 0));
              if (mw > maxSubW && mw > 0) q = Math.max(isWideOut ? 22 : 34, q * (maxSubW / mw));
            }
            g.save();
            g.globalAlpha = finalAlpha;
            if (p.noi && p.speaker) {
              const spTxt = String(p.speaker).toUpperCase();
              const acc = _speakerBadgeAccent(p.speaker, p.speakerVai);
              g.font = isWideOut ? '900 18px T, sans-serif' : '900 32px T, sans-serif';
              const sw = Math.max(isWideOut ? 88 : 120, Math.min(W - 220, (typeof g.measureText === 'function' ? (g.measureText(spTxt).width || 120) : 120) + (isWideOut ? 32 : 52)));
              const sh = isWideOut ? 30 : 48;
              const topLineY = subY - ((L.length - 1) / 2) * q * 1.25 - q * 0.72;
              const sx = (W - sw) * 0.5, sy = topLineY - sh - (isWideOut ? 8 : 14);
              _drawRoundedPill(g, sx, sy, sw, sh, sh * 0.5);
              g.fillStyle = 'rgba(10, 14, 28, 0.84)'; g.fill();
              g.lineWidth = isWideOut ? 2 : 3; g.strokeStyle = acc; g.stroke();
              g.fillStyle = acc; g.textAlign = 'center'; g.textBaseline = 'middle';
              g.fillText(spTxt, W * 0.5, sy + sh * 0.5 + 1);
            }
            L.forEach((x, i) => chuVien(g, x, W / 2, subY + (i - (L.length - 1) / 2) * q * 1.25, q, p.noi ? '#fff' : '#fff6dc', 800));
            g.restore();
          }
        }
      } catch (_) {}
      return canvas;
    };
  }
})();
