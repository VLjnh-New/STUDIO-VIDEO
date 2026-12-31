/* VSUB_PRO_VFX_V2 */
// Nâng cấp bởi VSub-Studio: Nhân vật Điện ảnh + 6 Bối cảnh Hành động + 12 Skill VFX + Sạch phụ đề
(function () {
  'use strict';
  if (window.__VSUB_PRO_VFX_LOADED__) return;
  window.__VSUB_PRO_VFX_LOADED__ = true;

  const TAG_CLEAN_RE = /\[\s*(?:vui|buồn|giận|ngạc nhiên|dịu dàng|bình thường|cười|thở dài|hắng giọng|skill\s*:[^\]]*)\s*\]/gi;
  const SKILL_RE = /\[\s*skill\s*:\s*([^\]]+)\]/gi;

  function cleanSubtitleText(s) {
    return String(s || '').replace(TAG_CLEAN_RE, '').replace(/\s{2,}/g, ' ').trim();
  }

  function normSkillKey(raw) {
    const t = String(raw || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
    if (/sam|set|dien|thor|lightning|thunder/.test(t)) return 'sam_set';
    if (/lua|rong|chay|hoa|fire|flame|dragon/.test(t)) return 'lua_rong';
    if (/kiem|chem|dao|slash|sword|blade/.test(t)) return 'kiem_khi';
    if (/hao quang|khi|aura|bien hinh|suc manh|power|saiyan/.test(t)) return 'hao_quang';
    if (/nang luong|plasma|tia|beam|chua|laser|kame|doom/.test(t)) return 'nang_luong';
    if (/ma phap|phep|vong tron|magic|arcane|strange|rune/.test(t)) return 'ma_phap';
    if (/bang|tuyet|dong|ice|frost/.test(t)) return 'bang_gia';
    if (/bong toi|hac am|am anh|void|shadow|dark/.test(t)) return 'bong_toi';
    if (/no|vu no|chan dong|explosion|boom|huy diet|doomsday/.test(t)) return 'vu_no';
    if (/toc do|lao|luot|speed|dash|flash/.test(t)) return 'toc_do';
    if (/khien|giap|chan|shield|barrier/.test(t)) return 'khien';
    if (/sao bang|vu tru|thien thach|meteor|cosmic|da vu tru/.test(t)) return 'sao_bang';
    return 'hao_quang';
  }

  function autoDetectSkillFromLine(raw) {
    const m = SKILL_RE.exec(String(raw || ''));
    SKILL_RE.lastIndex = 0;
    if (m && m[1]) return { key: normSkillKey(m[1]), label: m[1].trim() };
    const t = String(raw || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
    if (/(sam set|tia set|giat dien|loi dinh)/.test(t)) return { key: 'sam_set', label: '' };
    if (/(lua rong|bung chay|bien lua|hoa diem)/.test(t)) return { key: 'lua_rong', label: '' };
    if (/(kiem khi|nhat chem|vung kiem|tram)/.test(t)) return { key: 'kiem_khi', label: '' };
    if (/(doctor doom|doom|doomsday|phan dien|hac am|bong toi|am anh)/.test(t)) return { key: 'bong_toi', label: '' };
    if (/(no tung|chan dong|huy diet|sup do|tan the)/.test(t)) return { key: 'vu_no', label: '' };
    if (/(da vu tru|vu tru|khong gian|hanh tinh|thien ha)/.test(t)) return { key: 'sao_bang', label: '' };
    if (/(ma phap|phep thuat|phu phep|chuyen dich)/.test(t)) return { key: 'ma_phap', label: '' };
    if (/(ky xao|hoanh trang|man nhan|bung no|suc manh|chien dau|avengers|sieu anh hung)/.test(t)) return { key: 'hao_quang', label: '' };
    return null;
  }

  // =========================================================================
  // 1. ĐĂNG KÝ 8 NHÂN VẬT ĐIỆN ẢNH / HÀNH ĐỘNG / SIÊU ANH HÙNG / TU TIÊN
  // =========================================================================
  try {
    if (typeof V === 'function' && typeof m === 'function' && typeof VAI === 'object') {
      V('doom', 'Doctor Doom', [
        'doctor doom', 'doom', 'phan dien', 'phản diện', 'ac nhan', 'ác nhân',
        'ma vuong', 'ma vương', 'chua te', 'chúa tể', 'bong toi', 'bóng tối',
        'thanos', 'loki', 'trùm cuối', 'trum cuoi', 'đại phản diện', 'robert downey'
      ], {
        toc: 4, bang: 0, taydai: 1,
        toc_: ['#16241c', '#0b1410'],
        da: ['#b8c2c8', '#526068'],
        ao: ['#145a3a', '#0a3020'],
        aoK: 'giap_doom',
        vay: 0.42,
        quan: ['#1d262b', '#0d1216'],
        giay: ['#2a343b', '#12181c'],
        giong: 'Hải Đăng',
        sc: 1.09,
        mat: { mep: '#223028' }
      });

      V('ironman', 'Siêu anh hùng', [
        'iron man', 'nguoi sat', 'người sắt', 'sieu anh hung', 'siêu anh hùng',
        'avenger', 'avengers', 'anh hung', 'anh hùng', 'marvel', 'chien giap', 'chiến giáp',
        'captain', 'spider', 'hero'
      ], {
        toc: 0, taydai: 1,
        toc_: ['#2b1d18', '#140c0a'],
        ao: ['#b81d24', '#6b0f14'],
        aoK: 'giap_hero',
        quan: ['#8f1820', '#4a0c10'],
        giay: ['#d4a438', '#7a5a18'],
        giong: 'Thiện Minh',
        sc: 1.05
      });

      V('than_sam', 'Chiến binh Thần Sấm', [
        'than sam', 'thần sấm', 'thor', 'chien binh', 'chiến binh', 'dung si', 'dũng sĩ',
        'ky si', 'kỵ sĩ', 'tuong quan', 'tướng quân'
      ], {
        toc: 2, taydai: 1,
        toc_: ['#d8b25a', '#7c5d20'],
        ao: ['#252c3d', '#111520'],
        aoK: 'giap_sam',
        vay: 0.30,
        quan: ['#1a1f2e', '#0c0f18'],
        giay: ['#3a2a20', '#1c120d'],
        giong: 'Hải Đăng',
        sc: 1.08
      });

      V('tu_tien', 'Kiếm sĩ Tu Tiên', [
        'tu tien', 'tu tiên', 'kiem si', 'kiếm sĩ', 'dai hiep', 'đại hiệp',
        'tien de', 'tiên đế', 'tong chu', 'tông chủ', 'tu si', 'tu sĩ', 'hiep khach', 'hiệp khách'
      ], {
        toc: 2, taydai: 1,
        toc_: ['#181c2e', '#0a0c18'],
        ao: ['#e8f2ff', '#8fb4dc'],
        aoK: 'ao_tien',
        vay: 0.44,
        quan: ['#263a5c', '#121d33'],
        giay: ['#2a3c5c', '#141e30'],
        giong: 'Minh Quang',
        sc: 1.04
      });

      V('sat_thu', 'Sát thủ Bóng Đêm', [
        'sat thu', 'sát thủ', 'ninja', 'bong dem', 'bóng đêm', 'thich khach', 'thích khách', 'batman'
      ], {
        toc: 0, taydai: 1,
        toc_: ['#14161e', '#07080d'],
        ao: ['#1b1e29', '#0b0d14'],
        aoK: 'sat_thu',
        vay: 0.24,
        quan: ['#141722', '#080a10'],
        giay: ['#1f2430', '#0c0e14'],
        giong: 'Hải Đăng',
        sc: 1.03
      });

      V('phap_su', 'Pháp sư Tối Thượng', [
        'phap su', 'pháp sư', 'doctor strange', 'strange', 'ma phap', 'ma pháp', 'phu thuy', 'phù thủy'
      ], {
        toc: 0, taydai: 1,
        toc_: ['#2c2838', '#14121c'],
        ao: ['#1f3a75', '#0e1d40'],
        aoK: 'phap_su',
        vay: 0.40,
        quan: ['#192544', '#0b1124'],
        giay: ['#3a261e', '#1a100c'],
        giong: 'Thiện Minh',
        sc: 1.04,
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
        giong: 'Minh Quang',
        sc: 1.05
      });
    }
  } catch (e) {
    console.warn('[vsub_pro_vfx] VAI register warn:', e);
  }

  // Mở rộng aoCua() để vẽ họa tiết giáp sắt, lõi Arc Reactor, ấn ma pháp, cổ trang tiên hiệp
  if (typeof window.aoCua === 'function' && typeof cvs === 'function') {
    const _origAoCua = window.aoCua;
    const _PRO_AO = {};
    window.aoCua = function (id) {
      const v = (window.VAI && window.VAI[id]) || {};
      const k = v.aoK || '';
      if (!/^(giap_doom|giap_hero|giap_sam|ao_tien|sat_thu|phap_su|giap_nu|cyborg)$/.test(k)) {
        return _origAoCua(id);
      }
      if (_PRO_AO[k]) return _PRO_AO[k];
      const c = cvs(2048, 1024), g = c.getContext('2d');
      g.save();
      if (k === 'giap_doom') {
        // Áo choàng xanh lục đậm + mảng giáp thép ngực + 2 khuy đồng vàng + vệt năng lượng xanh ngọc
        g.fillStyle = '#0e4a30'; g.fillRect(0, 0, 2048, 1024);
        g.fillStyle = '#6f7c85'; g.beginPath(); g.roundRect(270, 170, 484, 520, 44); g.fill();
        g.strokeStyle = '#1b262c'; g.lineWidth = 14; g.stroke();
        // Khuy áo choàng vàng kim
        for (const x of [350, 674]) {
          g.fillStyle = '#e5b84b'; g.beginPath(); g.arc(x, 225, 42, 0, 7); g.fill();
          g.lineWidth = 8; g.strokeStyle = '#4a3210'; g.stroke();
        }
        // Dây xích nối khuy
        g.strokeStyle = '#e5b84b'; g.lineWidth = 14;
        g.beginPath(); g.moveTo(392, 225); g.quadraticCurveTo(512, 295, 632, 225); g.stroke();
        // Lõi ma pháp xanh ngọc phát sáng giữa ngực
        const grd = g.createRadialGradient(512, 420, 12, 512, 420, 120);
        grd.addColorStop(0, '#9effd8'); grd.addColorStop(0.35, '#10b981'); grd.addColorStop(1, 'rgba(16,185,129,0)');
        g.fillStyle = grd; g.fillRect(360, 280, 304, 280);
        // Thắt lưng thép
        g.fillStyle = '#202a30'; g.fillRect(150, 695, 724, 92);
        g.fillStyle = '#d4a644'; g.fillRect(452, 688, 120, 106);
      } else if (k === 'giap_hero') {
        // Giáp đỏ-vàng + Arc Reactor phát sáng xanh dương cực sắc nét
        g.fillStyle = '#a81820'; g.fillRect(0, 0, 2048, 1024);
        g.fillStyle = '#e0b03c';
        g.beginPath(); g.moveTo(260, 140); g.lineTo(764, 140); g.lineTo(680, 440); g.lineTo(344, 440); g.closePath(); g.fill();
        g.strokeStyle = '#3a0a0e'; g.lineWidth = 12; g.stroke();
        g.fillStyle = '#202630'; g.fillRect(340, 460, 344, 240);
        // Arc Reactor
        const ag = g.createRadialGradient(512, 340, 10, 512, 340, 110);
        ag.addColorStop(0, '#ffffff'); ag.addColorStop(0.35, '#38bdf8'); ag.addColorStop(1, 'rgba(56,189,248,0)');
        g.fillStyle = ag; g.beginPath(); g.arc(512, 340, 110, 0, 7); g.fill();
        g.fillStyle = '#e0f7ff'; g.beginPath(); g.arc(512, 340, 38, 0, 7); g.fill();
        g.strokeStyle = '#0284c7'; g.lineWidth = 10; g.stroke();
      } else if (k === 'giap_sam') {
        // Giáp chiến binh Thần Sấm (6 đĩa thép phát sáng trên ngực + đai đỏ)
        g.fillStyle = '#1f2636'; g.fillRect(0, 0, 2048, 1024);
        for (const [x, y] of [[370, 260], [654, 260], [385, 440], [639, 440], [410, 610], [614, 610]]) {
          g.fillStyle = '#b9d4ee'; g.beginPath(); g.arc(x, y, 48, 0, 7); g.fill();
          g.strokeStyle = '#38bdf8'; g.lineWidth = 8; g.stroke();
        }
        g.fillStyle = '#b91c1c'; g.fillRect(150, 700, 724, 84);
      } else if (k === 'ao_tien') {
        // Cổ trang tiên hiệp bạch-lam + vân mây vàng kim
        g.fillStyle = '#eef5ff'; g.fillRect(0, 0, 2048, 1024);
        g.strokeStyle = '#2563eb'; g.lineWidth = 42;
        g.beginPath(); g.moveTo(310, 80); g.lineTo(660, 560); g.moveTo(714, 80); g.lineTo(480, 380); g.stroke();
        g.strokeStyle = '#f59e0b'; g.lineWidth = 10;
        g.beginPath(); g.moveTo(310, 80); g.lineTo(660, 560); g.stroke();
        g.fillStyle = '#1e3a8a'; g.fillRect(150, 690, 724, 96);
        g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(512, 738, 42, 0, 7); g.fill();
      } else if (k === 'sat_thu') {
        // Sát thủ đen + dây đai chéo + khăn đỏ
        g.fillStyle = '#141720'; g.fillRect(0, 0, 2048, 1024);
        g.fillStyle = '#b91c1c'; g.fillRect(220, 100, 584, 120);
        g.strokeStyle = '#475569'; g.lineWidth = 34;
        g.beginPath(); g.moveTo(280, 150); g.lineTo(740, 760); g.moveTo(740, 150); g.lineTo(280, 760); g.stroke();
      } else if (k === 'phap_su') {
        // Pháp sư tối thượng: vạt chéo + con mắt Agamotto vàng phát sáng
        g.fillStyle = '#182e5c'; g.fillRect(0, 0, 2048, 1024);
        g.strokeStyle = '#b91c1c'; g.lineWidth = 54;
        g.beginPath(); g.moveTo(260, 100); g.lineTo(720, 720); g.stroke();
        const eg = g.createRadialGradient(512, 310, 8, 512, 310, 85);
        eg.addColorStop(0, '#fef08a'); eg.addColorStop(0.5, '#10b981'); eg.addColorStop(1, 'rgba(16,185,129,0)');
        g.fillStyle = eg; g.beginPath(); g.arc(512, 310, 85, 0, 7); g.fill();
        g.strokeStyle = '#f59e0b'; g.lineWidth = 10; g.beginPath(); g.ellipse(512, 310, 46, 26, 0, 0, 7); g.stroke();
      } else if (k === 'giap_nu') {
        g.fillStyle = '#1e2236'; g.fillRect(0, 0, 2048, 1024);
        g.strokeStyle = '#f43f5e'; g.lineWidth = 22;
        g.beginPath(); g.moveTo(310, 180); g.lineTo(512, 560); g.lineTo(714, 180); g.stroke();
        g.fillStyle = '#f59e0b'; g.fillRect(180, 690, 664, 72);
      } else if (k === 'cyborg') {
        g.fillStyle = '#17202e'; g.fillRect(0, 0, 2048, 1024);
        g.strokeStyle = '#22d3ee'; g.lineWidth = 12;
        for (const y of [240, 380, 520, 660]) {
          g.beginPath(); g.moveTo(260, y); g.lineTo(764, y); g.stroke();
        }
        g.fillStyle = '#22d3ee'; g.beginPath(); g.arc(512, 380, 46, 0, 7); g.fill();
      }
      g.restore();
      return _PRO_AO[k] = c;
    };
  }

  // =========================================================================
  // 2. ĐĂNG KÝ 6 BỐI CẢNH 3D ĐIỆN ẢNH MỚI VÀO KHO & NOI_
  // =========================================================================
  try {
    if (typeof KHO === 'object' && typeof NOI_ === 'object') {
      KHO.chien_truong = {
        ten: 'Chiến trường đổ nát', kenh: 'hanhdong', buoi: ['dem'], ngoaiTroi: 1, toi: 1,
        den: [0.4, 3.8, 1.5], sang: 1.8, troi: 1, loc: 'dem', nui: 1,
        cam: { y: 1.38, z: -1.1 },
        hat: ['bui'],
        quang: [[0.0, 2.2, 5.5, 2.6, '240,80,50', 0.45], [-1.8, 1.6, 4.2, 1.4, '40,220,140', 0.35]],
        dung(L) {
          // Mặt đất đá cháy sẫm + các cột đá đổ nát + khe nứt phát sáng
          L.hop(-8, -0.2, -2, 8, 0, 14, '#1a1622');
          for (const [x, z, h, w] of [[-2.4, 4.6, 3.2, 0.55], [2.5, 5.0, 2.6, 0.5], [-1.6, 7.2, 4.2, 0.7], [1.9, 7.8, 3.6, 0.65]]) {
            L.hop(x - w, 0, z - w, x + w, h, z + w, '#2a2434');
            L.hop(x - w * 1.1, 0, z - w * 1.1, x + w * 1.1, 0.35, z + w * 1.1, '#3b3248');
          }
          // Khe dung nham / năng lượng nứt dưới đất
          L.hop(-0.18, 0.01, 2.2, 0.18, 0.03, 9.5, '#ff5232', 6);
          L.hop(-2.2, 0.01, 5.8, 2.2, 0.03, 6.05, '#10b981', 6);
        }
      };
      NOI_.chien_truong = ['chien truong', 'chiến trường', 'do nat', 'đổ nát', 'tan the', 'tận thế', 'doomsday', 'huy diet', 'hủy diệt', 'chien tranh', 'chiến tranh', 'phe tich', 'phế tích'];

      KHO.cung_hac_am = {
        ten: 'Cung điện Hắc Ám', kenh: 'hanhdong', buoi: ['dem'], toi: 1,
        den: [0.0, 3.4, 2.2], sang: 1.9, troi: 0, loc: 'dem', nui: 0,
        cam: { y: 1.42 },
        hat: ['bui'],
        quang: [[0.0, 2.4, 5.2, 2.2, '16,185,129', 0.5], [-2.1, 2.1, 4.2, 1.1, '16,185,129', 0.45], [2.1, 2.1, 4.2, 1.1, '16,185,129', 0.45]],
        dung(L) {
          if (typeof phongHop === 'function') phongHop(L, { x: 3.4, z: 6.5, h: 4.2, t: '#12151f', s: '#0d1018', sm: 0 });
          else L.hop(-4, -0.1, -1, 4, 0, 8, '#0e121a');
          // Thảm xanh ngọc hắc ám + ngai vàng thép
          L.hop(-0.75, 0.01, 0.5, 0.75, 0.025, 5.8, '#0f5132');
          L.hop(-0.82, 0.01, 0.5, -0.75, 0.028, 5.8, '#d4a644', 6);
          L.hop(0.75, 0.01, 0.5, 0.82, 0.028, 5.8, '#d4a644', 6);
          // Bệ ngai + ngai sắt
          L.hop(-1.2, 0, 4.6, 1.2, 0.4, 6.2, '#1f2633');
          L.hop(-0.55, 0.4, 5.2, 0.55, 2.3, 5.8, '#283142');
          // 4 cột đá cổ điển có đèn đuốc xanh ngọc
          for (const x of [-2.4, 2.4]) {
            for (const z of [3.2, 5.4]) {
              L.hop(x - 0.28, 0, z - 0.28, x + 0.28, 4.0, z + 0.28, '#1d2432');
              L.hop(x - 0.12, 2.2, z - 0.34, x + 0.12, 2.65, z - 0.28, '#34d399', 6);
            }
          }
        }
      };
      NOI_.cung_hac_am = ['cung dien hac am', 'cung điện hắc ám', 'ngai vang', 'ngai vàng', 'lau dai', 'lâu đài', 'ma gioi', 'ma giới', 'bong toi', 'bóng tối', 'latveria', 'phong toi'];

      KHO.vu_tru = {
        ten: 'Đa vũ trụ / Không gian', kenh: 'hanhdong', buoi: ['dem'], ngoaiTroi: 1, toi: 1,
        den: [0.2, 3.6, 1.2], sang: 2.0, troi: 1, loc: 'dem', nui: 0,
        cam: { y: 1.38 },
        hat: ['bui'],
        quang: [[0.0, 2.5, 6.0, 3.0, '56,189,248', 0.45], [1.8, 2.0, 5.5, 2.0, '168,85,247', 0.4]],
        dung(L) {
          // Bệ năng lượng lơ lửng giữa vũ trụ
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
        cam: { y: 1.40 },
        hat: ['bui'],
        quang: [[0.0, 2.2, 4.8, 2.4, '245,158,11', 0.38]],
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
        cam: { y: 1.38 },
        hat: ['bui'],
        quang: [[-2.0, 2.2, 4.5, 1.8, '34,211,238', 0.45], [2.0, 2.2, 4.5, 1.8, '244,63,94', 0.45]],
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
        cam: { y: 1.42 },
        hat: ['bui'],
        quang: [[0.0, 2.8, 5.5, 2.8, '251,191,36', 0.42]],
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
    }
  } catch (e) {
    console.warn('[vsub_pro_vfx] KHO register warn:', e);
  }

  // =========================================================================
  // 3. HOOK docKB & dungKB: LỌC SẠCH PHỤ ĐỀ + GHI NHẬN SKILL VFX THEO MỐC GIỜ
  // =========================================================================
  const _origDocKB = window.docKB;
  const _origDungKB = window.dungKB;
  const _origVeKB = window.veKB;

  if (typeof _origDocKB === 'function') {
    window.docKB = function (scriptText, opts) {
      // Giữ lại metadata skill cho từng dòng trước khi docKB đọc
      const rawLines = String(scriptText || '').split(/\r?\n/);
      const lineSkills = [];
      for (const ln of rawLines) {
        const sk = autoDetectSkillFromLine(ln);
        if (sk) lineSkills.push({ text: cleanSubtitleText(ln), skill: sk });
      }
      // Làm sạch thẻ [SKILL: ...] khỏi văn bản để không bị hiện lên phụ đề, giữ [vui/buồn/giận...] cho TTS python
      const kb = _origDocKB(scriptText, opts);
      kb.__vsubLineSkills = lineSkills;
      // Nếu kịch bản thuộc chủ đề hành động/Marvel/tu tiên nhưng không khai báo CẢNH -> tự nâng bối cảnh thay vì chợ đêm Đài Loan
      try {
        const lowAll = String(scriptText || '').toLowerCase();
        const isEpic = /(avengers|doom|marvel|thần sấm|siêu anh hùng|tu tiên|kiếm sĩ|ma vương|chiến trường|đa vũ trụ|pháp sư|sát thủ|cyberpunk)/.test(lowAll);
        if (isEpic && Array.isArray(kb.canh)) {
          const epicScenes = ['chien_truong', 'vu_tru', 'cung_hac_am', 'dau_truong'];
          kb.canh.forEach((c, idx) => {
            if (c && /^(pho_dem|quan_mi|phong_tro|san_nha_que)$/.test(c.id)) {
              c.id = epicScenes[idx % epicScenes.length];
              c.b = 'dem';
            }
          });
          // Đổi các vai mặc định "nam" / "ong_gia" thành tạo hình hành động nếu kịch bản là hành động/siêu anh hùng
          if (kb.vai) {
            for (const [ten, ma] of Object.entries(kb.vai)) {
              const tLow = ten.toLowerCase();
              if (/doom|phản diện|ác|trùm|ma vương|thanos|loki/.test(tLow)) kb.vai[ten] = 'doom';
              else if (/iron|siêu anh hùng|avenger|hero|tony|steve|captain/.test(tLow)) kb.vai[ten] = 'ironman';
              else if (/thor|thần sấm|chiến binh/.test(tLow)) kb.vai[ten] = 'than_sam';
              else if (/strange|pháp sư/.test(tLow)) kb.vai[ten] = 'phap_su';
              else if (ma === 'nam' || ma === 'ban_nam') kb.vai[ten] = 'ironman';
              else if (ma === 'ong_gia' || ma === 'ong_noi' || ma === 'bo') kb.vai[ten] = 'doom';
            }
          }
        }
      } catch (_) {}
      return kb;
    };
  }

  if (typeof _origDungKB === 'function') {
    window.dungKB = function (kb, dai) {
      const tl = _origDungKB(kb, dai);
      const vfxList = [];
      if (Array.isArray(tl.phude)) {
        for (const p of tl.phude) {
          if (!p || typeof p.s !== 'string') continue;
          const sk = autoDetectSkillFromLine(p.s);
          if (sk) {
            vfxList.push({ t0: p.t0, t1: Math.max(p.t1, p.t0 + 2.4), key: sk.key, label: sk.label });
          }
          // Lọc sạch [vui], [giận], [buồn], [ngạc nhiên], [dịu dàng], [SKILL: ...] khỏi phụ đề hiển thị!
          p.s = p.s.split('|').map(cleanSubtitleText).filter(Boolean).join('|');
        }
      }
      // Làm sạch luôn các chữ to trên màn kết (shot.s / shot.chu)
      if (Array.isArray(tl.shots)) {
        for (const sh of tl.shots) {
          if (sh && typeof sh.chu === 'string') sh.chu = cleanSubtitleText(sh.chu);
          if (sh && Array.isArray(sh.s)) sh.s = sh.s.map(cleanSubtitleText);
        }
      }
      tl.__vsubVfx = vfxList;
      return tl;
    };
  }

  // =========================================================================
  // 4. BỘ VẼ 12 SKILL VFX THỜI GIAN THỰC TRÊN CANVAS 1080x1920
  // =========================================================================
  function randSeed(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function drawVfxLayer(g, W, H, t, ev) {
    const dur = Math.max(0.5, ev.t1 - ev.t0);
    const p = Math.max(0, Math.min(1, (t - ev.t0) / dur));
    const env = Math.sin(Math.min(1, p * 4) * Math.PI * 0.5) * Math.sin(Math.min(1, (1 - p) * 3.5) * Math.PI * 0.5);
    if (env <= 0.01) return;

    const cx = W * 0.5, cy = H * 0.48;
    const key = ev.key;

    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = Math.min(1, env * 0.95);

    if (key === 'sam_set') {
      // Sấm sét phân nhánh + chớp sáng xanh điện
      const flash = Math.exp(-((p * 6) % 1) * 5) * 0.35;
      g.fillStyle = `rgba(120, 220, 255, ${flash})`;
      g.fillRect(0, 0, W, H);
      const tick = Math.floor(t * 14);
      for (let b = 0; b < 3; b++) {
        let x = W * (0.25 + b * 0.25) + (randSeed(tick + b * 17) - 0.5) * 260;
        let y = 0;
        g.beginPath();
        g.moveTo(x, y);
        for (let s = 1; s <= 14; s++) {
          x += (randSeed(tick * 31 + b * 97 + s * 13) - 0.5) * 140;
          y = (H * 0.85) * (s / 14);
          g.lineTo(x, y);
        }
        g.lineCap = 'round'; g.lineJoin = 'round';
        g.strokeStyle = 'rgba(56, 189, 248, 0.75)'; g.lineWidth = 22; g.stroke();
        g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.stroke();
      }
    } else if (key === 'lua_rong') {
      // Cột lửa rồng + tàn lửa bay lên rực cháy
      const bg = g.createRadialGradient(cx, H * 0.82, 40, cx, H * 0.75, W * 0.85);
      bg.addColorStop(0, 'rgba(255, 190, 60, 0.55)');
      bg.addColorStop(0.5, 'rgba(240, 65, 25, 0.30)');
      bg.addColorStop(1, 'rgba(200, 20, 10, 0)');
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 42; i++) {
        const w = (t * 0.9 + randSeed(i * 7)) % 1;
        const x = cx + (randSeed(i * 19) - 0.5) * W * 0.92 + Math.sin(t * 4 + i) * 40;
        const y = H * (0.95 - w * 0.85);
        const r = (1 - w) * 34 + 6;
        const fg = g.createRadialGradient(x, y, 0, x, y, r * 2.2);
        fg.addColorStop(0, 'rgba(255, 248, 200, 0.95)');
        fg.addColorStop(0.4, 'rgba(255, 120, 20, 0.65)');
        fg.addColorStop(1, 'rgba(220, 30, 10, 0)');
        g.fillStyle = fg; g.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4);
      }
    } else if (key === 'kiem_khi') {
      // Đường kiếm khí bán nguyệt quét ngang màn hình + tia lửa va chạm
      const sp = (p * 2.4) % 1;
      g.save();
      g.translate(cx, cy);
      g.rotate(-0.45 + sp * 0.9);
      const R = 420 + sp * 260;
      g.beginPath();
      g.arc(0, 0, R, -0.85, 0.85);
      g.strokeStyle = 'rgba(56, 189, 248, 0.55)'; g.lineWidth = 48 * (1 - sp * 0.5); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 14 * (1 - sp * 0.4); g.stroke();
      g.restore();
      for (let i = 0; i < 20; i++) {
        const a = randSeed(i * 13) * Math.PI * 2;
        const d = sp * (200 + randSeed(i * 29) * 360);
        const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
        g.fillStyle = '#e0f7ff';
        g.beginPath(); g.arc(x, y, (1 - sp) * 12 + 2, 0, 7); g.fill();
      }
    } else if (key === 'nang_luong') {
      // Chùm Plasma / Năng lượng xanh ngọc Doctor Doom + vòng sóng xung kích
      const beamW = 90 + Math.sin(t * 28) * 24;
      const bg = g.createLinearGradient(0, cy - beamW * 1.8, 0, cy + beamW * 1.8);
      bg.addColorStop(0, 'rgba(16, 185, 129, 0)');
      bg.addColorStop(0.35, 'rgba(16, 185, 129, 0.72)');
      bg.addColorStop(0.5, 'rgba(235, 255, 245, 0.98)');
      bg.addColorStop(0.65, 'rgba(16, 185, 129, 0.72)');
      bg.addColorStop(1, 'rgba(16, 185, 129, 0)');
      g.fillStyle = bg; g.fillRect(0, cy - beamW * 1.8, W, beamW * 3.6);
      for (let i = 0; i < 4; i++) {
        const rw = ((t * 1.8 + i * 0.25) % 1);
        g.strokeStyle = `rgba(110, 255, 200, ${(1 - rw) * 0.85})`;
        g.lineWidth = 10 * (1 - rw) + 2;
        g.beginPath(); g.ellipse(cx, cy, 80 + rw * 460, 140 + rw * 520, 0, 0, 7); g.stroke();
      }
    } else if (key === 'ma_phap') {
      // Vòng tròn ma pháp xoay 3D kiểu Doctor Strange / Tu tiên
      g.save();
      g.translate(cx, cy);
      g.scale(1, 0.58);
      g.rotate(t * 1.4);
      const R = 360;
      g.strokeStyle = '#fbbf24'; g.lineWidth = 12;
      g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke();
      g.strokeStyle = '#34d399'; g.lineWidth = 6;
      g.beginPath(); g.arc(0, 0, R * 0.82, 0, 7); g.stroke();
      // Sao 6 cánh ma pháp
      for (let rot = 0; rot < 2; rot++) {
        g.beginPath();
        for (let i = 0; i <= 3; i++) {
          const a = rot * Math.PI / 3 + i * (Math.PI * 2 / 3);
          const x = Math.cos(a) * R * 0.82, y = Math.sin(a) * R * 0.82;
          if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.strokeStyle = rot === 0 ? '#fde047' : '#6ee7b7'; g.lineWidth = 8; g.stroke();
      }
      g.restore();
    } else if (key === 'bang_gia') {
      // Mảnh băng tinh thể & sương lạnh
      const fg = g.createRadialGradient(cx, cy, 50, cx, cy, W * 0.8);
      fg.addColorStop(0, 'rgba(186, 230, 253, 0.35)');
      fg.addColorStop(1, 'rgba(14, 165, 233, 0)');
      g.fillStyle = fg; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 32; i++) {
        const w = (t * 0.7 + randSeed(i * 11)) % 1;
        const x = randSeed(i * 23) * W;
        const y = w * H;
        g.save(); g.translate(x, y); g.rotate(t * 2 + i);
        g.fillStyle = 'rgba(224, 242, 254, 0.85)';
        g.beginPath(); g.moveTo(0, -24); g.lineTo(12, 0); g.lineTo(0, 24); g.lineTo(-12, 0); g.closePath(); g.fill();
        g.restore();
      }
    } else if (key === 'bong_toi') {
      // Hào quang Hắc Ám Doctor Doom (khói đen viền xanh ngọc + xung năng lượng)
      g.globalCompositeOperation = 'source-over';
      const vg = g.createRadialGradient(cx, cy, W * 0.22, cx, cy, W * 0.85);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(0.75, `rgba(6, 24, 18, ${0.48 * env})`);
      vg.addColorStop(1, `rgba(3, 10, 12, ${0.78 * env})`);
      g.fillStyle = vg; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 24; i++) {
        const w = (t * 0.85 + randSeed(i * 9)) % 1;
        const a = randSeed(i * 17) * Math.PI * 2 + t * 0.6;
        const r = 180 + w * 380;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 1.2;
        const sg = g.createRadialGradient(x, y, 0, x, y, 75 * (1 - w) + 18);
        sg.addColorStop(0, 'rgba(52, 211, 153, 0.55)');
        sg.addColorStop(0.5, 'rgba(139, 92, 246, 0.30)');
        sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        g.fillStyle = sg; g.fillRect(x - 95, y - 95, 190, 190);
      }
    } else if (key === 'vu_no') {
      // Vụ nổ sóng xung kích + chớp trắng + mảnh vỡ
      const ep = (p * 1.8) % 1;
      const blastR = 60 + ep * 720;
      const eg = g.createRadialGradient(cx, cy, 0, cx, cy, blastR);
      eg.addColorStop(0, `rgba(255, 255, 240, ${(1 - ep) * 0.9})`);
      eg.addColorStop(0.45, `rgba(255, 140, 30, ${(1 - ep) * 0.65})`);
      eg.addColorStop(1, 'rgba(220, 20, 10, 0)');
      g.fillStyle = eg; g.fillRect(0, 0, W, H);
      g.strokeStyle = `rgba(255, 230, 150, ${(1 - ep) * 0.9})`;
      g.lineWidth = 24 * (1 - ep) + 3;
      g.beginPath(); g.arc(cx, cy, blastR * 0.95, 0, 7); g.stroke();
    } else if (key === 'toc_do') {
      // Đường tốc độ Anime (Manga radial speedlines)
      const tick = Math.floor(t * 16);
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2 + randSeed(tick + i) * 0.08;
        const r0 = 260 + randSeed(tick * 7 + i * 3) * 200;
        const r1 = 1150;
        g.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        g.lineWidth = 3 + randSeed(i * 5) * 6;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        g.stroke();
      }
    } else if (key === 'khien') {
      // Khiên năng lượng lục giác
      g.save(); g.translate(cx, cy);
      const sr = 360 + Math.sin(t * 8) * 14;
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + Math.PI / 6;
        if (i === 0) g.moveTo(Math.cos(a) * sr, Math.sin(a) * sr);
        else g.lineTo(Math.cos(a) * sr, Math.sin(a) * sr);
      }
      g.closePath();
      g.fillStyle = 'rgba(56, 189, 248, 0.18)'; g.fill();
      g.strokeStyle = '#38bdf8'; g.lineWidth = 14; g.stroke();
      g.restore();
    } else if (key === 'sao_bang') {
      // Mưa sao băng / vết nứt đa vũ trụ
      for (let i = 0; i < 18; i++) {
        const w = (t * 1.1 + randSeed(i * 11)) % 1;
        const sx = randSeed(i * 37) * W * 1.2;
        const sy = -100 + w * (H + 200);
        const ex = sx - w * 520;
        const mg = g.createLinearGradient(ex, sy, ex + 140, sy - 180);
        mg.addColorStop(0, '#ffffff');
        mg.addColorStop(0.35, i % 2 ? '#38bdf8' : '#c084fc');
        mg.addColorStop(1, 'rgba(56, 189, 248, 0)');
        g.strokeStyle = mg; g.lineWidth = 8; g.lineCap = 'round';
        g.beginPath(); g.moveTo(ex, sy); g.lineTo(ex + 140, sy - 180); g.stroke();
      }
    } else {
      // 'hao_quang': Hào quang sức mạnh dâng trào + hạt năng lượng vàng/xanh
      const ag = g.createRadialGradient(cx, cy + 120, 40, cx, cy + 60, 560);
      ag.addColorStop(0, 'rgba(255, 245, 180, 0.42)');
      ag.addColorStop(0.5, 'rgba(52, 211, 153, 0.25)');
      ag.addColorStop(1, 'rgba(16, 185, 129, 0)');
      g.fillStyle = ag; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 34; i++) {
        const w = (t * 1.15 + randSeed(i * 13)) % 1;
        const x = cx + (randSeed(i * 29) - 0.5) * 680;
        const y = H * 0.88 - w * H * 0.72;
        const len = 36 + randSeed(i * 7) * 60;
        g.strokeStyle = i % 2 ? 'rgba(253, 224, 71, 0.75)' : 'rgba(52, 211, 153, 0.75)';
        g.lineWidth = 6 * (1 - w) + 2; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + len); g.stroke();
      }
    }
    g.restore();

    // Nhãn tên chiêu thức nhỏ tinh tế góc trên (chỉ khi người dùng ghi rõ [SKILL: ...])
    if (ev.label && p < 0.78 && typeof chuVien === 'function') {
      g.save();
      g.globalAlpha = Math.min(1, env);
      chuVien(g, '⚡ ' + ev.label.toUpperCase(), W / 2, 285, 48, '#6ee7b7', 900);
      g.restore();
    }
  }

  if (typeof _origVeKB === 'function') {
    window.veKB = function (t) {
      const canvas = _origVeKB(t);
      try {
        const tl = window.TL_;
        const list = (tl && tl.__vsubVfx) || [];
        const active = list.filter(e => t >= e.t0 && t <= e.t1);
        if (active.length && canvas) {
          const g = canvas.getContext('2d');
          const W = canvas.width, H = canvas.height;
          // Camera shake nhẹ khi có chiêu va chạm mạnh
          const heavy = active.some(e => /^(sam_set|vu_no|kiem_khi|nang_luong)$/.test(e.key));
          if (heavy) {
            const dx = Math.sin(t * 68) * 7, dy = Math.cos(t * 59) * 6;
            g.save();
            g.drawImage(canvas, dx, dy);
            g.restore();
          }
          for (const ev of active) drawVfxLayer(g, W, H, t, ev);
        }
      } catch (_) {}
      return canvas;
    };
  }
})();
