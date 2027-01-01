/* VSUB_PRO_VFX_V11_WEAPON_ROLE */
// Pro V8 Sakuga Studio: Yutapon 3D Debris Cubes + Itano Circus Corkscrews + True Hitstop Freeze + RGB Split + Manga SFX + Weather/Whip-Pan + Dynamic AI Auto-Vault (# VSUB_VAULT) + Ufotable Bloom + 18+ 3D Chars + 14+ 3D Maps + 8 Combat Poses + 16 Skills
(function () {
  'use strict';
  if (window.__VSUB_PRO_VFX_V3__) return;
  window.__VSUB_PRO_VFX_V3__ = true;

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
    const magic = /(avengers|doctor doom|tu tiên|pháp sư|ma vương|siêu anh hùng|đa vũ trụ|kiếm sĩ|chiến trường đổ nát|cung điện hắc ám|cyberpunk)/.test(low);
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
    }
  } catch (e) {
    console.warn('[vsub_pro_vfx] VAI register warn:', e);
  }

  // Hung khí đời thường cầm tay 3D (học đường no-magic): phóng lợn dài + lưỡi thép.
  try {
    if (typeof vat === 'function' && typeof VAT === 'object' && !VAT.phong_lon) {
      vat('phong_lon', 'phóng lợn', ['cây phóng lợn', 'phóng lợn dài'], 'dai', L => {
        L.ong([0, -0.78, 0], [0, 0.62, 0], 0.024, 0.020, '#5b3a22', 3, 9);
        L.hop(-0.030, 0.62, -0.008, 0.030, 1.02, 0.008, '#dfe6f2');
        L.mat([[-0.030, 1.02, 0], [0.030, 1.02, 0], [0, 1.16, 0], [0, 1.16, 0]], '#eef3fa');
        L.hop(-0.045, 0.56, -0.045, 0.045, 0.64, 0.045, '#7f1d1d');
      });
    }
  } catch (e) {
    console.warn('[vsub_pro_vfx] phong_lon warn:', e);
  }

  // Texture áo giáp/áo choàng 2048x1024 sắc nét (truy cập trực tiếp lexical VAI, KHÔNG dùng window.VAI!)
  if (typeof aoCua === 'function' && typeof cvs === 'function') {
    const _origAoCua = aoCua;
    const _PRO_AO = {};
    window.aoCua = function (id) {
      const v = (typeof VAI !== 'undefined' && VAI[id]) || {};
      const k = v.aoK || '';
      const isCustomVault = k.indexOf('vcustom_') === 0 && v.__vsubCustom;
      if (!isCustomVault && !/^(giap_doom|giap_hero|giap_sam|ao_tien|sat_thu|phap_su|giap_nu|cyborg|tan_the|zombie_boss|ma_ton|tien_nu|vest_vip|nu_vip|hoc_sinh_nam|hoc_sinh_nu|cong_an|dao_si)$/.test(k)) {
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
      NOI_.phong_hop_vip = ['phong chu tich', 'phòng chủ tịch', 'penthouse', 'tap doan', 'tập đoàn', 'van phong', 'văn phòng', 'biet thu', 'biệt thự', 'le duong', 'lễ đường', 'phong hop'];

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
      NOI_.benh_vien_ma = ['benh vien', 'bệnh viện', 'hanh lang toi', 'hành lang tối', 'linh di', 'linh dị', 'nha hoang', 'nhà hoang', 'phong giam thi', 'phòng giám thị'];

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

      // === XÓA SẠCH CHỮ TRUNG ĐÀI LOAN KHỎI CÁC MAP GỐC (lop_hoc, pho_dem, ga_tau) ===
      if (KHO.lop_hoc && typeof o_ === 'function' && typeof cu === 'function') {
        KHO.lop_hoc.anh = function (g) {
          o_(g, 0, 0, 1500, 560, '#1f4d3d');
          o_(g, 24, 24, 1452, 512, '#245946');
          cu(g, 'LỚP 11A1 — ĐOÀN KẾT & BẢN LĨNH', 750, 175, 76, '#f6f3e4', 'T', 800);
          cu(g, 'Không im lặng trước cái xấu', 750, 310, 54, '#fde68a', 'T', 700);
          cu(g, 'HỌC TẬP · RÈN LUYỆN · BẢO VỆ BẠN BÈ', 750, 445, 42, '#bbf7d0', 'T', 700);
        };
      }
      if (KHO.pho_dem && typeof o_ === 'function' && typeof cu === 'function') {
        KHO.pho_dem.anh = function (g) {
          [['TRÀ CHANH', '#ff5a8a'], ['PHỞ ĐÊM', '#ffb13d'], ['CÀ PHÊ 24H', '#5ff0ff'], ['TIỆM GAME', '#7dff9a'], ['BÚN CHẢ', '#ff5a4a'], ['KARAOKE', '#c98aff'], ['NHÀ SÁCH', '#ffd35a'], ['QUÁN NƯỚC', '#5fb8ff']].forEach(([s, c], i) => {
            const x = (i % 4) * 375, y = Math.floor(i / 4) * 280;
            o_(g, x + 12, y + 12, 351, 256, '#121828');
            cu(g, s, x + 187, y + 150, 54, c, 'T', 900);
          });
        };
      }
      if (KHO.ga_tau && typeof o_ === 'function' && typeof cu === 'function') {
        KHO.ga_tau.anh = function (g) {
          o_(g, 0, 0, 1500, 300, '#1c2a48');
          o_(g, 0, 250, 1500, 50, '#d8362c');
          cu(g, 'NHÀ GA TRUNG TÂM', 750, 130, 110, '#fff', 'T', 900);
          cu(g, 'CENTRAL STATION · TUYẾN SỐ 1', 750, 215, 46, '#cfe0ff', 'T', 700);
        };
      }
    }
  } catch (e) {
    console.warn('[vsub_pro_vfx] KHO register warn:', e);
  }

  // =========================================================================
  // 4. HOOK docKB & dungKB: TỰ GẮN ĐỘNG TÁC CHIẾN ĐẤU 3D + SẠCH PHỤ ĐỀ + VFX
  // =========================================================================
  const SKILL_TO_POSE = {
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
    const px = W * (ang < 0 ? 0.74 : 0.28), py = H * 0.30;
    g.save();
    g.globalAlpha = fade * 0.96;
    g.translate(px, py);
    g.rotate(ang);
    g.scale(Math.max(0.2, backScale), Math.max(0.2, backScale));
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
        g.save(); g.globalAlpha = Math.min(1, env);
        chuVien(g, '⚡ ' + ev.label.toUpperCase(), W / 2, 235, 44, '#6ee7b7', 900);
        g.restore();
      }
      return;
    }

    // Impact Frame 2 khung hình ĐÚNG KHOẢNH KHẮC ĐÒN CHẠM MỤC TIÊU (hitP)!
    if (/^(vu_no|lien_hoan_tram|doi_chuong|sam_set|kiem_khi|lua_rong)$/.test(key) && p >= hitP && p <= hitP + 0.065) {
      drawImpactFrame(g, W, H, t, (p - hitP) / 0.065);
    }

    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = Math.min(1, env * 0.96);

    if (key === 'doi_chuong') {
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

    // Thanh điện ảnh (Cinema Letterbox Bars) mượt — chỉ phủ phần rìa trên/dưới, KHÔNG che phụ đề ở y=1560!
    if (ev.explicit) {
      const barH = Math.round(54 * env);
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
      chuVien(g, '⚡ ' + ev.label.toUpperCase(), W / 2, 235, 44, '#6ee7b7', 900);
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
    const isDarkCombat = customDark || /^(chien_truong|cung_hac_am|vu_tru|cyberpunk|tan_the|huyet_nguc|bi_canh|hem_toi|benh_vien_ma)$/.test(sid);
    const isWarmEpic = !customDark && /^(cong_truong|tien_canh|dau_truong|san_bong|phong_hop_vip)$/.test(sid);

    // 0. Thời tiết & Không khí riêng từng bối cảnh (Mưa đêm, Scanline Cyberpunk, Sao Vũ Trụ, Chuyển cảnh Whip-Pan!)
    g.save();
    if (/^(hem_toi|pho_dem|benh_vien_ma)$/.test(sid)) {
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
      if (heavyEv) {
        const hDur = Math.max(0.5, heavyEv.t1 - heavyEv.t0);
        const hp = (t - heavyEv.t0) / hDur;
        const hitP = heavyEv.isDash ? 0.60 : 0.26;
        if (hp >= hitP && hp <= hitP + 0.06) {
          // Hitstop freeze: đóng băng cử động nhân vật trong đúng 2-3 khung hình va chạm tại điểm tiếp xúc!
          renderT = heavyEv.t0 + hDur * hitP;
        }
        if (hp >= hitP + 0.05 && hp <= hitP + 0.17) {
          inRgbSplit = true;
        }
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
      }

      try {
        if (!canvas) return canvas;
        const g = canvas.getContext('2d');
        const W = canvas.width, H = canvas.height;

        // Camera centerOn nhân vật: zoom easeInOutCubic vào đầu người nói (shot can/trung/nhom
        // đã được mayQuay căn giữa đầu nhân vật), không zoom nền trống.
        if (_VSUB_NO_MAGIC && curShot && /^(can|trung|nhom)$/.test(curShot.k) && !inTransitionFade) {
          const durS = Math.max(0.6, curShot.t1 - curShot.t0);
          const ease = _easeInOutCubic((t - curShot.t0) / durS);
          const zCam = 1 + (curShot.k === 'can' ? 0.10 : 0.05) * ease;
          const cyCam = curShot.k === 'can' ? H * 0.375 : H * 0.40;
          g.save();
          g.translate(W / 2, cyCam);
          g.scale(zCam, zCam);
          g.drawImage(canvas, -W / 2, -cyCam);
          g.restore();
          // Người nói sáng 100%, người nghe tối ~0.82 (two-shot)
          if (curShot.k === 'nhom' && Array.isArray(curShot.ai) && curShot.ai.length >= 2 && curC && curC.P) {
            const sp = curC.P[curShot.ai[0]], ls = curC.P[curShot.ai[1]];
            const spX = sp && sp.cho ? sp.cho.x : -1, lsX = ls && ls.cho ? ls.cho.x : 1;
            if (spX !== lsX) {
              const grad = g.createLinearGradient(lsX > spX ? W * 0.45 : W * 0.55, 0, lsX > spX ? W : 0, 0);
              grad.addColorStop(0, 'rgba(0,0,0,0)');
              grad.addColorStop(1, 'rgba(0,0,0,0.18)');
              g.save(); g.fillStyle = grad; g.fillRect(0, 0, W, H); g.restore();
            }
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

        // Hậu kỳ điện ảnh Pro V8 (Weather + Anamorphic Sweep + Ufotable Bloom + God Rays + Embers + Color Grading + Vignette)
        if (!inTransitionFade) {
          drawCinemaPostPass(g, canvas, W, H, t, sceneId, sceneAge, active.length > 0, heavy);
        }

        // Vẽ lại phụ đề SẮC NÉT, ĐỨNG YÊN TUYỆT ĐỐI ở lớp trên cùng (đồng bộ chuẩn may.js line 182!)
        if (savedPhude && (!curShot || curShot.k !== 'ket') && typeof chuVien === 'function') {
          const p = savedPhude.find(x => t >= x.t0 && t < x.t1);
          if (p && p.s) {
            const L = p.s.split('|');
            const rawFade = Math.min(1, Math.max(0, (t - p.t0 + 0.04) / 0.10));
            const sceneFade = Math.min(1, sceneAge / 0.14, sceneRem / 0.12);
            let q = 66;
            g.font = `800 ${q}px T`;
            if (typeof g.measureText === 'function') {
              const mw = Math.max(...L.map(x => g.measureText(x).width || 0));
              if (mw > W - 110 && mw > 0) q *= (W - 110) / mw;
            }
            g.save();
            g.globalAlpha = rawFade * Math.max(0, Math.min(1, sceneFade));
            L.forEach((x, i) => chuVien(g, x, W / 2, 1560 + (i - (L.length - 1) / 2) * q * 1.27, q, p.noi ? '#fff' : '#fff6dc', 800));
            g.restore();
          }
        }
      } catch (_) {}
      return canvas;
    };
  }
})();
