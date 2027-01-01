(function() {
  let organizationId = null;
  let orgData = null;
  let uploadedMediaUrl = null;
  let uploadedMediaType = "Text";
  let pendingMediaFile = null; // misafir adını yazıp gönderene kadar bekleyen dosya
  let mediaUpload = null;      // süren yüklemenin sonucu (true: tamamlandı)
  let isSendingMsg = false;
  let currentGiftId = null;
  let currentCommentGiftId = null;
  let currentCommentGiftEl = null;
  let giftsData = [];
  let messagesData = [];
  let allMessagesData = [];
  let selectedTakiType = "Ceyrek Altin";
  let activeGiftFilter = "ALL";

  const urlParams = new URLSearchParams(window.location.search);
  let parentSlug = urlParams.get("parent");
  let orgSlug = urlParams.get("org");

  if (!parentSlug || !orgSlug) {
    const pathParts = window.location.pathname.split("/").filter(p => p);
    if (pathParts[0] === "de" || pathParts[0] === "en" || pathParts[0] === "tr") {
      parentSlug = pathParts[1] || "ayse-demir";
      orgSlug = pathParts[2] || "zeynep-dogum-2025";
    } else {
      parentSlug = pathParts[0] || "ayse-demir";
      orgSlug = pathParts[1] || "zeynep-dogum-2025";
    }
  }

  // Fallback defaults
  parentSlug = parentSlug || "ayse-demir";
  orgSlug = orgSlug || "zeynep-dogum-2025";

  // Kullanıcıdan gelen metni innerHTML içine güvenle yerleştirmek için kaçış uygular
  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }

  // Uygulamada sayfa adresi telefona özeldir; paylaşırken sitedeki adresi kullan
  function shareLink() {
    const code = orgData && orgData.guest_code; // yalnızca liste sahibine gelir
    return window.GozbebegimAppConfig.isApp || code ? window.getShareLink(parentSlug, orgSlug, code) : window.location.href;
  }

  // ── DAVETLİ KODU ──
  // Linkteki kod bu cihazda saklanır ve adres çubuğundan silinir; kopyalanan adres tek başına listeyi açmaz
  const listKey = `${parentSlug}/${orgSlug}`;

  function savedGuestCodes() {
    try {
      return JSON.parse(localStorage.getItem("guest_codes") || "{}") || {};
    } catch (e) {
      return {};
    }
  }

  function saveGuestCode(code) {
    const codes = savedGuestCodes();
    if (code) codes[listKey] = code;
    else delete codes[listKey];
    try { localStorage.setItem("guest_codes", JSON.stringify(codes)); } catch (e) { /* gizli pencerede saklanamayabilir */ }
  }

  function takeCodeFromAddress() {
    const code = window.readGuestCode(window.location.hash);
    if (code) window.history.replaceState(null, "", window.location.pathname + window.location.search);
    return code;
  }

  // Sayfa açıkken aynı listenin yeni linkine dokunulursa tarayıcı sayfayı yeniden yüklemez
  window.addEventListener("hashchange", () => {
    const code = takeCodeFromAddress();
    if (code) { saveGuestCode(code); window.location.reload(); }
  });

  // state: "locked" (kod gerekli) veya "closed" (link artık geçerli değil)
  function showGate(state, error) {
    document.querySelector(".page").hidden = true;
    document.getElementById("listGate").hidden = false;
    document.getElementById("gateLocked").hidden = state !== "locked";
    document.getElementById("gateClosed").hidden = state !== "closed";
    const errorEl = document.getElementById("gateError");
    errorEl.textContent = error || "";
    errorEl.hidden = !error;
  }

  function loadList(code) {
    window.GozbebegimGuestCode = code || null;
    return fetch(`/api/organizations/slug/${parentSlug}/${orgSlug}`)
      .then(res => {
        if (res.status === 404) return { closed: true };
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(data => {
        if (data.closed) return showGate("closed");
        if (data.locked) {
          window.GozbebegimGuestCode = null;
          if (!data.error) saveGuestCode(null);
          return showGate("locked", data.error || (code ? getTransVal("gate_wrong", "Bu kod geçerli değil. Aileden güncel davet linkini isteyin.") : ""));
        }
        if (!data.success) return;
        if (code) saveGuestCode(code);
        document.getElementById("listGate").hidden = true;
        document.querySelector(".page").hidden = false;
        renderPage(data);
      });
  }

  function submitGuestCode(event) {
    event.preventDefault();
    const value = document.getElementById("gateCode").value;
    const code = window.readGuestCode(value) || value.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!code) return;
    const button = document.getElementById("gateSubmit");
    button.disabled = true;
    loadList(code)
      .catch(() => showGate("locked", getTransVal("gate_offline", "Bağlantı kurulamadı. Lütfen tekrar deneyin.")))
      .finally(() => { button.disabled = false; });
  }

  // Yalnızca http(s) adreslerine izin verir (javascript: vb. bağlantılar boş döner)
  function safeUrl(value) {
    try {
      // Sunucudaki /uploads/ dosyaları uygulamada sitenin adresinden yüklenir
      const url = String(value).startsWith("/uploads/") ? window.GozbebegimAppConfig.apiBase + value : value;
      return ["http:", "https:"].includes(new URL(url, window.location.href).protocol) ? url : "";
    } catch (e) {
      return "";
    }
  }

  // Helper to dynamically get translation value
  const getTransVal = (key, defaultVal) => {
    const activeLang = document.documentElement.lang || localStorage.getItem("preferred_language") || "tr";
    return (window.translations && window.translations[activeLang] && window.translations[activeLang][key]) ? window.translations[activeLang][key] : defaultVal;
  };

  window.addEventListener("DOMContentLoaded", () => {
    // Aktif oturum kontrolü ve navbar güncellemesi
    const currentUser = JSON.parse(localStorage.getItem("user") || "null");
    const navLink = document.getElementById("navAuthLink");
    if (currentUser && navLink) {
      navLink.textContent = "Hesabım";
      navLink.href = window.getRouteLink("/dashboard");
    }

    loadList(takeCodeFromAddress() || savedGuestCodes()[listKey]).catch(() => loadMockData());
  });

  document.addEventListener("languageChanged", (e) => {
    const lang = e.detail.lang;
    
    // Eğer sayfa mock veriyle yüklenmişse veya yükleniyorsa, mock veriyi yeniden dile göre doldur
    if (orgData && orgData.id === 1) {
      loadMockData();
    } else if (orgData) {
      // Gerçek veri varsa, tarih, hastane saatleri vb. alanları tekrar dile göre biçimlendirerek güncelle
      const d = new Date(orgData.date);
      const formattedDate = d.toLocaleDateString(lang === "de" ? "de-DE" : lang === "en" ? "en-US" : "tr-TR", { day:"numeric", month:"long", year:"numeric", timeZone: "UTC" });
      
      const subMeta = document.getElementById("subMeta");
      if (subMeta) {
        subMeta.innerHTML = `${escapeHtml(orgData.city)}<span>·</span>${formattedDate}<span>·</span>${escapeHtml(orgData.parent_first_name)} ${escapeHtml(orgData.parent_last_name)}`;
      }
      
      const infoDate = document.getElementById("infoDate");
      if (infoDate) infoDate.textContent = formattedDate;
      
      const infoGender = document.getElementById("infoGender");
      if (infoGender) {
        infoGender.textContent = orgData.child_gender === "Kız" ? (lang === "tr" ? "Kız" : lang === "de" ? "Mädchen" : "Girl") : orgData.child_gender === "Erkek" ? (lang === "tr" ? "Erkek" : lang === "de" ? "Junge" : "Boy") : "—";
      }

      // Takı/Gold Tab başlığını ve SEPA detaylarını güncelle
      renderPage({ success: true, organization: orgData, gifts: giftsData, messages: allMessagesData });
    }
  });

  function toggleGiftAccordion(headerEl, giftId) {
    const card = headerEl.closest(".gift-accordion-card");
    const body = card.querySelector(".gift-acc-body");
    if (!body) return;
    
    const isOpen = card.classList.toggle("open");
    if (isOpen) {
      renderGiftDetails(giftId);
      body.style.display = "block";
    } else {
      body.style.display = "none";
    }
  }

  function toggleMsgAccordion(headerEl, msgId) {
    const card = headerEl.closest(".msg-accordion-card");
    const body = card.querySelector(".msg-acc-body");
    if (!body) return;
    
    const isOpen = card.classList.toggle("open");
    if (isOpen) {
      renderMessageDetails(msgId);
      body.style.display = "block";
    } else {
      body.style.display = "none";
    }
  }

  // ── LAZY RENDER HEDİYE DETAYLARI ──
  function renderGiftDetails(giftId) {
    const gift = giftsData.find(g => g.id === giftId);
    if (!gift) return;
    
    const body = document.getElementById(`gift-acc-body-${giftId}`);
    if (!body || body.dataset.rendered) return; // Zaten render edilmiş
    
    const currentUser = JSON.parse(localStorage.getItem("user") || "null");
    
    let bodyHtml = "";
    
    if (gift.is_bought === 2) {
      // Alındı (Aşama 3)
      let photoHtml = "";
      if (gift.gift_photo) {
        photoHtml = `<div style="margin-top:8px;"><img src="${escapeHtml(gift.gift_photo)}" alt="Hediye Fotoğrafı" style="max-width:100%;max-height:140px;border-radius:var(--radius-sm);border:var(--border);" />
          ${gift.can_report_photo ? `<br /><button type="button" class="reply-act" onclick="openReportModal('gift', ${gift.id})">${getTransVal("act_report_photo", "Fotoğrafı şikâyet et")}</button>` : ""}</div>`;
      }

      let linkHtml = "";
      if (gift.gift_link) {
        linkHtml = `<a class="gift-act" href="${escapeHtml(safeUrl(gift.gift_link))}" target="_blank" rel="noopener" style="color:var(--pink);text-decoration:none;font-weight:600;display:inline-flex;align-items:center;gap:3px;">${getTransVal("gift_inspect_product", "Ürünü İncele")}</a>`;
      }

      // Threaded yorum yapısı
      const commentList = gift.comments || [];
      const parentComments = commentList.filter(c => !c.parent_id);
      const childComments = commentList.filter(c => c.parent_id);
      let commentsHtml = "";

      parentComments.forEach(p => {
        let parentActions = "";
        if (p.can_edit || p.can_delete) {
          parentActions = `
            ${p.can_edit ? `<span class="reply-act" style="cursor:pointer;" onclick="startEditGiftComment(${p.id}, this)">${getTransVal("act_edit", "Düzenle")}</span>` : ""}
            ${p.can_delete ? `<span class="reply-act delete" style="cursor:pointer; color:#E24B4A;" onclick="deleteGiftComment(${p.id}, this)">${getTransVal("act_delete", "Sil")}</span>` : ""}
          `;
        }

        commentsHtml += `
          <div class="gc-item" data-comment-id="${p.id}" style="border: var(--border); border-radius: 12px; padding: 12px; background: white; margin-bottom: 8px; box-shadow: 0 2px 6px rgba(0,0,0,0.01);">
            <div style="display: flex; gap: 10px; align-items: flex-start; width: 100%;">
              <div class="gc-avatar" style="background:var(--surface);color:var(--text-sec); flex-shrink:0; font-weight:700; font-size:12px;">${escapeHtml(p.user_name.substring(0,2).toUpperCase())}</div>
              <div class="gc-text" style="flex:1; text-align: left;">
                <div style="display: flex; align-items: center; justify-content: space-between; width:100%;">
                  <strong style="font-size: 13.5px; color: var(--text);">${escapeHtml(p.user_name)}</strong>
                  <div class="gc-actions" style="display: flex; gap: 8px; font-size: 11px; color: var(--text-sec);">
                    ${parentActions}
                  </div>
                </div>
                <span class="comment-msg-text" style="font-size: 13.5px; color: var(--text); display: block; margin-top: 4px; line-height: 1.5;">${escapeHtml(p.comment)}</span>
                
                <!-- Reaksiyon Barı & Cevapla -->
                <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; margin-top: 8px; font-size: 11.5px; color: var(--text-sec);">
                  <span onclick="reactToComment(${p.id}, 'like', ${gift.id})" style="cursor: pointer; display: inline-flex; align-items: center; gap: 3px; font-weight: 600;">❤️ <span id="react-like-${p.id}">${p.likes || 0}</span></span>
                  <span onclick="reactToComment(${p.id}, 'laugh', ${gift.id})" style="cursor: pointer; display: inline-flex; align-items: center; gap: 3px; font-weight: 600;">😂 <span id="react-laugh-${p.id}">${p.laughs || 0}</span></span>
                  <span data-author="${escapeHtml(p.user_name)}" onclick="setReplyCommentState(${p.id}, this.dataset.author, ${gift.id})" style="cursor: pointer; color: var(--pink); font-weight: 700;">${getTransVal("act_reply", "Cevapla")}</span>
                  ${moderationActions("comment", p, "reply-act")}
                </div>
              </div>
            </div>
          </div>
        `;

        const replies = childComments.filter(c => c.parent_id === p.id);
        replies.forEach(r => {
          let childActions = "";
          if (r.can_edit || r.can_delete) {
            childActions = `
              ${r.can_edit ? `<span class="reply-act" style="cursor:pointer;" onclick="startEditGiftComment(${r.id}, this)">${getTransVal("act_edit", "Düzenle")}</span>` : ""}
              ${r.can_delete ? `<span class="reply-act delete" style="cursor:pointer; color:#E24B4A;" onclick="deleteGiftComment(${r.id}, this)">${getTransVal("act_delete", "Sil")}</span>` : ""}
            `;
          }

          commentsHtml += `
            <div class="gc-item gc-reply" data-comment-id="${r.id}" style="border: var(--border); border-radius: 12px; padding: 10px 12px; background: #faf5f7; margin-left: 2.25rem; margin-bottom: 8px; border-left: 3px solid var(--pink-border);">
              <div style="display: flex; gap: 10px; align-items: flex-start; width: 100%;">
                <div class="gc-avatar" style="background:white; color:var(--text-sec); border: var(--border); flex-shrink:0; font-weight:700; font-size:11px;">${escapeHtml(r.user_name.substring(0,2).toUpperCase())}</div>
                <div class="gc-text" style="flex:1; text-align: left;">
                  <div style="display: flex; align-items: center; justify-content: space-between; width:100%;">
                    <div style="display: flex; align-items: center; gap: 5px;">
                      <strong style="font-size: 13px; color: var(--text);">${escapeHtml(r.user_name)}</strong>
                      <span style="font-size: 10.5px; color: var(--text-ter); font-weight:600;">${getTransVal("txt_replied", "cevapladı")}</span>
                    </div>
                    <div class="gc-actions" style="display: flex; gap: 8px; font-size: 11px; color: var(--text-sec);">
                      ${childActions}
                    </div>
                  </div>
                  <span class="comment-msg-text" style="font-size: 13px; color: var(--text); display: block; margin-top: 4px; line-height: 1.5;">${escapeHtml(r.comment)}</span>
                  
                  <!-- Reaksiyon Barı -->
                  <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; margin-top: 6px; font-size: 11px; color: var(--text-sec);">
                    <span onclick="reactToComment(${r.id}, 'like', ${gift.id})" style="cursor: pointer; display: inline-flex; align-items: center; gap: 3px; font-weight: 600;">❤️ <span id="react-like-${r.id}">${r.likes || 0}</span></span>
                    <span onclick="reactToComment(${r.id}, 'laugh', ${gift.id})" style="cursor: pointer; display: inline-flex; align-items: center; gap: 3px; font-weight: 600;">😂 <span id="react-laugh-${r.id}">${r.laughs || 0}</span></span>
                    <span data-author="${escapeHtml(r.user_name)}" onclick="setReplyCommentState(${p.id}, this.dataset.author, ${gift.id})" style="cursor: pointer; color: var(--pink); font-weight: 700;">${getTransVal("act_reply", "Cevapla")}</span>
                    ${moderationActions("comment", r, "reply-act")}
                  </div>
                </div>
              </div>
            </div>
          `;
        });
      });

      const buyerText = gift.is_anonymous ? getTransVal("gift_status_anon", "Anonim") : `${escapeHtml(gift.buyer_name)} ${getTransVal("gift_status_bought_action", "aldı")}`;
      const gcListId = `gc-list-${gift.id}`;

      bodyHtml = `
        <div class="gift-acc-details-row">
          <div class="gift-by" style="font-weight: 600; color: var(--text-sec);">${buyerText}</div>
          ${photoHtml}
        </div>
        <div class="gift-acc-footer-actions">
          <button class="gift-act" onclick="toggleLike(this)">♡ <span>0</span></button>
          <button class="gift-act" onclick="toggleComments(this)">${getTransVal("act_comments", "Yorumlar")}</button>
          ${linkHtml}
        </div>
        
        <div class="gift-comments" style="margin-top: 12px; background: #fdfafb; border: var(--border); border-radius: 12px; padding: 12px;">
          <div style="font-size: 12.5px; font-weight: 700; color: var(--pink-dark); margin-bottom: 8px; text-align: left; display: flex; align-items: center; gap: 4px;">
            ${getTransVal("act_msg_comments_count", "Yorum")} (${gift.comments ? gift.comments.length : 0})
          </div>
          <div class="gc-list" id="${gcListId}" style="display: flex; flex-direction: column; gap: 4px;">
            ${commentsHtml || `<div style="font-size: 12.5px; color: var(--text-ter); text-align: center; padding: 10px 0;">${getTransVal("txt_no_comments", "Henüz yorum yapılmamış. İlk yorumu siz yazın!")}</div>`}
          </div>
          
          <!-- Yorum Giriş Kutusu -->
          <div class="gc-input-box-container" style="margin-top: 12px; border-top: var(--border); padding-top: 10px; text-align: left;">
            <div id="reply-indicator-${gift.id}" style="display: none; align-items: center; justify-content: space-between; background: var(--pink-light); border-radius: 8px; padding: 6px 10px; margin-bottom: 8px; font-size: 11.5px; color: var(--pink-dark); font-weight: 700;">
              <span>@<span id="reply-target-name-${gift.id}">User</span> ${getTransVal("act_reply_indicator", "kullanıcısına cevap veriliyor...")}</span>
              <span onclick="cancelReplyCommentState(${gift.id})" style="cursor: pointer; font-size: 14px; font-weight: 700; color: var(--pink-dark);">✕</span>
            </div>
            
            <div style="display: flex; gap: 8px; align-items: center;">
              <input type="text" id="gc-input-${gift.id}" placeholder="${getTransVal("act_input_comment_placeholder", "Yorum yaz...")}" style="flex: 1; padding: 8px 12px; font-size: 13px; border-radius: var(--radius-md); border: var(--border); background: white; outline: none; box-sizing: border-box; height: 38px; color: var(--text);" />
              <button type="button" onclick="submitGiftComment(${gift.id})" style="background: var(--pink); color: white; border: none; border-radius: var(--radius-md); padding: 0 16px; font-size: 13px; font-weight: 700; height: 38px; cursor: pointer; transition: all 0.2s;">${getTransVal("btn_msg_submit", "Gönder")}</button>
            </div>
          </div>
        </div>
      `;
    } else if (gift.is_bought === 1) {
      // Rezerve Edildi (Aşama 1 & 2)
      const isReservedByMe = currentUser && gift.buyer_user_id === currentUser.id;
      let actionBtn = "";
      let reminderBubble = "";
      if (isReservedByMe) {
        reminderBubble = `
          <div class="reminder-bubble" style="margin-top:6px;font-size:11px;padding:6px 10px;background:#FFF8E1;border:1px solid #FFE082;border-radius:var(--radius-sm);color:#795548;">
            ${getTransVal("txt_reminder_please_click", 'Lütfen satın aldıktan sonra yandaki "Aldım!" butonuna basın.')}
          </div>
        `;
        actionBtn = `
          <button class="buy-btn" style="background:#4CAF50; margin-top: 10px;" onclick="openBoughtModal(${gift.id})">${getTransVal("btn_i_bought_it", "Aldım!")}</button>
        `;
      }
      if (gift.can_release) {
        actionBtn += `
          <button class="gift-act" style="margin-top: 10px;" onclick="releaseGift(${gift.id})">${getTransVal("btn_release_gift", "Vazgeç")}</button>
        `;
      }

      const buyerText = gift.is_anonymous ? getTransVal("gift_status_anon", "Anonim") : `${escapeHtml(gift.buyer_name)} ${getTransVal("gift_status_reserved_action", "rezerve etti")}`;

      bodyHtml = `
        <div class="gift-acc-details-row">
          <div class="gift-by" style="font-weight:600; color:#e65100;">${buyerText}</div>
          ${reminderBubble}
        </div>
        ${actionBtn}
      `;
    } else {
      // Henüz Alınmadı
      if (gift.is_group) {
        const pct = Math.min(100, Math.floor((gift.group_current/gift.group_target)*100));
        bodyHtml = `
          <div class="gift-acc-details-row">
            <div class="gift-by" style="font-weight: 600; color: var(--pink);">${gift.group_current} ${getTransVal("gift_group_of", "kişiden")} ${gift.group_target} ${getTransVal("gift_group_joined", "katıldı")}</div>
            <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
          </div>
          <button class="buy-btn" style="margin-top: 10px;" onclick="openBuyModal(${gift.id})">${getTransVal("btn_join", "Katıl")}</button>
        `;
      } else {
        bodyHtml = `
          <div class="gift-acc-details-row">
            <div class="gift-by" style="color:var(--text-ter)">${getTransVal("gift_status_open_action", "Henüz alınmadı")}</div>
          </div>
          <button class="reserve-btn" style="margin-top: 10px;" onclick="openBuyModal(${gift.id})">${getTransVal("btn_reserve_it", "Bunu ben alacağım")}</button>
        `;
      }
    }
    
    body.innerHTML = bodyHtml;
    body.dataset.rendered = "1";
  }

  // ── ŞİKÂYET VE ENGELLEME ──
  let reportTarget = null;

  // Şikâyet edilen içerikler bu cihazda gizli kalır ("message-12" gibi anahtarlar)
  function hiddenContentKeys() {
    try {
      const keys = JSON.parse(localStorage.getItem("hidden_content") || "[]");
      return Array.isArray(keys) ? keys : [];
    } catch (e) {
      return [];
    }
  }

  function withoutHiddenContent(data) {
    const hidden = new Set(hiddenContentKeys());
    if (!hidden.size) return data;
    return {
      ...data,
      messages: data.messages.filter(m => !hidden.has(`message-${m.id}`)),
      gifts: data.gifts.map(g => ({
        ...g,
        ...(hidden.has(`gift-${g.id}`) ? { gift_photo: null, gift_link: null, can_report_photo: false } : {}),
        comments: (g.comments || []).filter(c => !hidden.has(`comment-${c.id}`))
      }))
    };
  }

  function moderationActions(type, item, className) {
    return `
      ${item.can_report ? `<button type="button" class="${className}" onclick="openReportModal('${type}', ${item.id})">${getTransVal("act_report", "Şikâyet et")}</button>` : ""}
      ${item.can_block ? `<button type="button" class="${className}" data-author="${escapeHtml(item.user_name)}" onclick="blockAuthor('${type}', ${item.id}, this.dataset.author)">${getTransVal("act_block", "Kişiyi engelle")}</button>` : ""}
    `;
  }

  function openReportModal(type, id) {
    reportTarget = { type, id };
    document.getElementById("reportReason").value = "offensive";
    openModal("reportModal");
  }

  // Sunucunun Türkçe hatası yerine seçili dildeki genel metin yalnızca bağlantı hatasında kullanılır
  function postModeration(path, body) {
    return fetch(`/api/moderation/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, parent_slug: orgData.parent_slug, slug: orgData.slug })
    })
      .then(r => r.json())
      .catch(() => ({ success: false }))
      .then(d => {
        if (!d.success) alert(d.error || getTransVal("moderation_failed", "İşlem yapılamadı. Lütfen tekrar deneyin."));
        return d.success;
      });
  }

  function reloadContent() {
    return fetch(`/api/organizations/slug/${parentSlug}/${orgSlug}`)
      .then(r => r.json())
      .then(data => { if (data.success) renderPage(data); });
  }

  function submitReport(btn) {
    if (!reportTarget) return;
    const { type, id } = reportTarget;
    btn.disabled = true;
    postModeration("report", { content_type: type, content_id: id, reason: document.getElementById("reportReason").value })
      .then(ok => {
        if (!ok) return;
        localStorage.setItem("hidden_content", JSON.stringify([...hiddenContentKeys(), `${type}-${id}`].slice(-500)));
        closeModal("reportModal");
        alert(getTransVal("report_thanks", "Şikâyetiniz bize ulaştı. Bu içeriği artık görmeyeceksiniz."));
        return reloadContent();
      })
      .finally(() => { btn.disabled = false; });
  }

  function blockAuthor(type, id, name) {
    if (!localStorage.getItem("user")) {
      alert(getTransVal("block_login", "Birini engellemek için önce giriş yapmanız gerekiyor."));
      return;
    }
    const question = getTransVal("block_confirm", "{name} adlı kişiyi engellemek istiyor musunuz?").replace("{name}", () => name);
    if (!confirm(question)) return;
    postModeration("block", { content_type: type, content_id: id }).then(ok => { if (ok) return reloadContent(); });
  }

  // ── LAZY RENDER MESAJ DETAYLARI ──
  function renderMessageDetails(msgId) {
    const body = document.getElementById(`msg-acc-body-${msgId}`);
    if (!body || body.dataset.rendered) return; // Zaten render edilmiş
    
    const msg = allMessagesData.find(m => m.id === msgId);
    if (!msg) return;
    
    const actionButtons = `
      ${msg.can_edit ? `<button class="gift-act" style="color: var(--pink);" onclick="startEditMessage(${msg.id}, this)">${getTransVal("act_edit", "Düzenle")}</button>` : ""}
      ${msg.can_delete ? `<button class="gift-act" style="color: #E24B4A;" onclick="deleteMessage(${msg.id}, this)">${getTransVal("act_delete", "Sil")}</button>` : ""}
      ${moderationActions("message", msg, "gift-act")}
    `;

    const msgReplies = allMessagesData.filter(r => r.parent_id === msg.id);
    const repliesHtml = msgReplies.map(r => {
      const replyActions = `
        ${r.can_edit ? `<button type="button" class="reply-act" onclick="startEditMessage(${r.id}, this)">${getTransVal("act_edit", "Düzenle")}</button>` : ""}
        ${r.can_delete ? `<button type="button" class="reply-act delete" onclick="deleteMessage(${r.id}, this)">${getTransVal("act_delete", "Sil")}</button>` : ""}
        ${moderationActions("message", r, "reply-act")}
      `;
      const repInitials = r.user_name.substring(0,2).toUpperCase();
      return `
        <div class="reply-bubble" data-id="${r.id}">
          <div class="gc-avatar">${escapeHtml(repInitials)}</div>
          <div class="reply-content">
            <strong>${escapeHtml(r.user_name)}</strong>
            <div class="msg-text">${escapeHtml(r.message)}</div>
            <div class="reply-footer-row">
              <span class="reply-time">${getTransVal("txt_just_now", "şimdi")}</span> ${replyActions}
            </div>
          </div>
        </div>
      `;
    }).join("");

    let mediaHtml = "";
    if (msg.media_url) {
      if (msg.media_type === "Video") {
        mediaHtml = `<video src="${escapeHtml(safeUrl(msg.media_url))}" controls style="max-width:100%; border-radius: var(--radius-md); max-height: 250px; margin-top: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.05);"></video>`;
      } else if (msg.media_type === "Image") {
        mediaHtml = `<img src="${escapeHtml(safeUrl(msg.media_url))}" style="max-width:100%; border-radius: var(--radius-md); max-height: 250px; margin-top: 10px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); cursor: pointer;" onclick="window.open(this.src, '_blank')" />`;
      } else if (msg.media_type === "Audio") {
        mediaHtml = `<audio src="${escapeHtml(safeUrl(msg.media_url))}" controls style="width:100%; margin-top: 10px;"></audio>`;
      }
    }

    let timeCapsuleHtml = "";
    const isLocked = msg.is_time_capsule && msg.unlock_date && (new Date(msg.unlock_date) > new Date());
    
    if (isLocked) {
      const activeLang = document.documentElement.lang || localStorage.getItem("preferred_language") || "tr";
      timeCapsuleHtml = `
        <div style="background: linear-gradient(135deg, #FFF9E6 0%, #FFF3CD 100%); border: 1.5px dashed #FFEBAA; border-radius: var(--radius-md); padding: 16px; margin: 10px 0; display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center;">
          <div style="font-size: 13.5px; font-weight: 700; color: #856404;">${getTransVal("txt_locked_title", "Bu Mesaj Zaman Kapsülü Olarak Kilitlenmiştir!")}</div>
          <div style="font-size: 12px; color: #856404; opacity: 0.8;">${getTransVal("txt_locked_desc", "Çocuğumuz 18 yaşına gelene kadar bu mesaj ve yüklenen tüm medyalar gizli kalacaktır.")}</div>
          <div style="font-size: 11px; background: rgba(0,0,0,0.05); padding: 4px 10px; border-radius: 12px; font-weight: 700; margin-top: 4px; color: #856404;">
            ${getTransVal("txt_unlock_date", "Açılış Tarihi")}: ${new Date(msg.unlock_date).toLocaleDateString(activeLang === "de" ? "de-DE" : activeLang === "en" ? "en-US" : "tr-TR", { day:'numeric', month:'long', year:'numeric', timeZone: "UTC" })}
          </div>
        </div>
      `;
    } else if (msg.is_time_capsule) {
      timeCapsuleHtml = `
        <div style="font-size: 11px; background: #e2f0d9; color: #385723; padding: 4px 8px; border-radius: 12px; display: inline-flex; align-items: center; gap: 4px; font-weight: 700; margin-top: 8px; margin-bottom: 8px;">
          ${getTransVal("txt_unlocked_status", "Zaman Kapsülü Açıldı!")}
        </div>
      `;
    }

    const bodyText = isLocked ? "" : msg.message;

    body.innerHTML = `
      <div class="msg-body" data-id="${msg.id}" style="margin-bottom: 12px;">
        <div class="msg-text" style="font-size: 13.5px; line-height: 1.5; color: var(--text);">${escapeHtml(bodyText)}</div>
        ${timeCapsuleHtml}
        ${mediaHtml}
      </div>
      
      <div class="gift-acc-footer-actions" style="margin-top: 0; padding-top: 0; border-top: none; gap: 14px;">
        <button class="gift-act" onclick="likeMessage(this,${msg.id})">♥ <span>${msg.likes||0}</span></button>
        <button class="gift-act" onclick="toggleCommentSection(${msg.id})"><span>${msgReplies.length}</span> ${getTransVal("act_msg_comments_count", "Yorum")}</button>
        ${actionButtons}
      </div>
      
      <!-- Yorumlar Bölümü -->
      <div class="msg-comments-section" id="comments-section-${msg.id}" style="display: none; margin-top: 12px;">
        <div class="msg-replies-list" id="replies-list-${msg.id}" style="display: flex; flex-direction: column; gap: 8px;">
          ${repliesHtml}
        </div>
        
        <!-- Inline Comment Input Bar -->
        <div class="inline-comment-bar" style="margin-top: 8px;">
          <input type="text" id="comment-input-${msg.id}" placeholder="${getTransVal("act_msg_comments_section_title", "Bir yorum yaz...")}" onkeypress="handleCommentKeyPress(event, ${msg.id})" style="font-size: 12px;" />
          <button onclick="submitInlineComment(${msg.id})" style="font-size: 12px; padding: 4px 10px;">${getTransVal("btn_msg_submit", "Gönder")}</button>
        </div>
      </div>
    `;
    body.dataset.rendered = "1";
  }

  // ── MODAL YÖNETİMİ ──
  function openModal(id) { document.getElementById(id).classList.add("open"); }
  function closeModal(id) {
    document.getElementById(id).classList.remove("open");
    if (id === "buyModal") {
      document.getElementById("buyStep1").classList.add("active");
      document.getElementById("buyStep2").classList.remove("active");
      document.getElementById("buyerName").value = "";
      document.getElementById("buyerContact").value = "";
      document.getElementById("buyerAnon").checked = false;
    }
    if (id === "msgModal") {
      document.getElementById("msgText").value = "";
      document.getElementById("msgName").value = "";
      document.getElementById("msgContact").value = "";
      document.getElementById("msgTimeCapsule").checked = false;
      clearUploadedMedia();
    }
    if (id === "commentModal") {
      document.getElementById("commentText").value = "";
      document.getElementById("commentName").value = "";
      document.getElementById("commentContact").value = "";
    }
  }
  
  document.addEventListener("keydown", e => { if (e.key === "Escape") document.querySelectorAll(".modal-overlay.open").forEach(m => m.classList.remove("open")); });
  
  document.querySelectorAll(".modal-overlay").forEach(overlay => {
    overlay.addEventListener("click", e => { if (e.target === overlay) overlay.classList.remove("open"); });
  });

  // ── MEDYA YÜKLEME ──
  function handleMediaUpload(input) {
    const file = input.files[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      alert("Dosya boyutu çok büyük! Maksimum limit 15MB'tır.");
      input.value = "";
      return;
    }

    clearUploadedMedia({ keepInput: true });
    pendingMediaFile = file;

    if (JSON.parse(localStorage.getItem("user") || "null")) {
      startMediaUpload();
    } else {
      // Yükleme oturum ister: misafirin dosyası, adını yazıp mesajı gönderdiğinde yüklenir
      const statusSpan = document.getElementById("mediaUploadStatus");
      statusSpan.textContent = getTransVal("lbl_media_status_ready", "Hazır, mesajınızla birlikte yüklenecek.");
      statusSpan.style.color = "green";
      const kind = file.type.split("/")[0];
      showMediaPreview(URL.createObjectURL(file), kind === "video" ? "Video" : kind === "audio" ? "Audio" : "Image");
    }
  }

  // Bekleyen dosyayı yükler. Başarılıysa true, değilse uyarı gösterip false döner
  function startMediaUpload() {
    const file = pendingMediaFile;
    const statusSpan = document.getElementById("mediaUploadStatus");
    const progressContainer = document.getElementById("mediaProgressContainer");
    const progressBar = document.getElementById("mediaProgressBar");

    statusSpan.textContent = getTransVal("lbl_media_status_loading", "Yükleniyor...");
    statusSpan.style.color = "var(--pink)";
    progressContainer.style.display = "block";
    progressBar.style.width = "10%";

    const upload = new Promise(resolve => {
      const fail = (message) => {
        if (mediaUpload !== upload) return resolve(false); // bu arada başka dosya seçildi
        mediaUpload = null;
        progressContainer.style.display = "none";
        statusSpan.textContent = message;
        statusSpan.style.color = "red";
        alert(message);
        resolve(false);
      };

      const formData = new FormData();
      formData.append("file", file);

      const xhr = new XMLHttpRequest();
      xhr.open("POST", `${window.GozbebegimAppConfig.apiBase}/api/upload`, true);
      const user = JSON.parse(localStorage.getItem("user") || "null");
      if (user && user.token) xhr.setRequestHeader("Authorization", `Bearer ${user.token}`);

      xhr.upload.onprogress = function(e) {
        if (e.lengthComputable && mediaUpload === upload) {
          const percent = Math.round((e.loaded / e.total) * 100);
          progressBar.style.width = percent + "%";
          statusSpan.textContent = `${getTransVal("lbl_media_status_loading", "Yükleniyor...")} %${percent}`;
        }
      };

      xhr.onload = function() {
        let res = {};
        try { res = JSON.parse(xhr.responseText); } catch (e) { /* sunucu JSON dönmedi */ }
        if (!res.success) return fail(res.error || "Dosya yüklenirken sunucu hatası oluştu.");
        if (mediaUpload !== upload) return resolve(false);

        pendingMediaFile = null;
        uploadedMediaUrl = res.url;
        uploadedMediaType = res.media_type;
        progressContainer.style.display = "none";
        statusSpan.textContent = getTransVal("lbl_media_status_success", "Yükleme Başarılı!");
        statusSpan.style.color = "green";
        showMediaPreview(res.url, res.media_type);
        resolve(true);
      };

      xhr.onerror = () => fail("Yükleme sırasında bağlantı hatası oluştu.");
      // Söz değişkeni atandıktan sonra gönder
      setTimeout(() => xhr.send(formData), 0);
    });
    mediaUpload = upload;
    return upload;
  }

  // Seçilen dosya varsa yüklenmesini bekler; yüklenemediyse mesaj dosyasız gönderilmez
  function waitForMedia() {
    if (!pendingMediaFile) return Promise.resolve(true);
    return mediaUpload || startMediaUpload();
  }

  function showMediaPreview(url, type) {
    const previewContainer = document.getElementById("mediaPreviewContainer");
    const contentDiv = document.getElementById("mediaPreviewContent");
    
    previewContainer.style.display = "block";
    contentDiv.innerHTML = "";

    if (type === "Video") {
      contentDiv.innerHTML = `<video src="${url}" controls style="max-width: 100%; max-height: 150px; border-radius: var(--radius-md);"></video>`;
    } else if (type === "Image") {
      contentDiv.innerHTML = `<img src="${url}" style="max-width: 100%; max-height: 150px; border-radius: var(--radius-md); object-fit: contain;" />`;
    } else if (type === "Audio") {
      contentDiv.innerHTML = `<audio src="${url}" controls style="width: 100%;"></audio>`;
    }
  }

  function clearUploadedMedia({ keepInput = false } = {}) {
    pendingMediaFile = null;
    mediaUpload = null;
    const progressContainer = document.getElementById("mediaProgressContainer");
    if (progressContainer) progressContainer.style.display = "none";
    uploadedMediaUrl = null;
    uploadedMediaType = "Text";
    const mediaInput = document.getElementById("msgMediaFile");
    if (mediaInput && !keepInput) mediaInput.value = "";
    const statusSpan = document.getElementById("mediaUploadStatus");
    if (statusSpan) {
      statusSpan.textContent = "Medya seçilmedi (Maks 15 sn tebrik videosu)";
      statusSpan.style.color = "var(--text-sec)";
    }
    const previewContainer = document.getElementById("mediaPreviewContainer");
    if (previewContainer) previewContainer.style.display = "none";
  }

  // ── TEBRİK MESAJI MODAL ──
  function openMsgModal() {
    const val = document.getElementById("genInput").value.trim();
    document.getElementById("msgText").value = val;

    const currentUser = JSON.parse(localStorage.getItem("user") || "null");
    if (currentUser) {
      document.getElementById("msgGuestFields").style.display = "none";
      document.getElementById("msgLoggedInFields").style.display = "block";
      document.getElementById("msgLoggedInUser").textContent = `${currentUser.first_name} ${currentUser.last_name}`;
      document.getElementById("msgModalSub").textContent = "Hesabınız açık. Tebrik mesajınız bu profil altında yayınlanacaktır.";
    } else {
      document.getElementById("msgGuestFields").style.display = "block";
      document.getElementById("msgLoggedInFields").style.display = "none";
      document.getElementById("msgName").value = "";
      document.getElementById("msgContact").value = "";
      document.getElementById("msgModalSub").textContent = "Giriş yapmadınız. Mesaj panosuna yazabilmek için adınızı ve iletişim bilginizi girerek misafir hesabı oluşturabilirsiniz.";
    }

    openModal("msgModal");
  }

  function submitMsg() {
    if (isSendingMsg) return;
    const msg = document.getElementById("msgText").value.trim();
    if (!msg) { alert("Lütfen tebrik mesajınızı yazın."); return; }

    const isTimeCapsule = document.getElementById("msgTimeCapsule").checked;
    let unlockDate = null;
    if (isTimeCapsule && orgData) {
      const eventDate = new Date(orgData.date);
      let yearsToAdd = 18;
      const currentAge = orgData.age_milestone || orgData.child_age || 0;
      if (currentAge < 18) {
        yearsToAdd = 18 - currentAge;
      }
      eventDate.setFullYear(eventDate.getFullYear() + yearsToAdd);
      unlockDate = eventDate.toISOString().split("T")[0];
    }

    const payload = {
      org_id: organizationId,
      message: msg,
      is_time_capsule: isTimeCapsule ? 1 : 0,
      unlock_date: unlockDate
    };
    const postMessage = () => waitForMedia().then(ready => {
      if (!ready) return null;
      return fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, media_url: uploadedMediaUrl, media_type: uploadedMediaType })
      });
    });

    const currentUser = JSON.parse(localStorage.getItem("user") || "null");

    if (currentUser) {
      const name = `${currentUser.first_name} ${currentUser.last_name}`;
      payload.user_name = name;
      isSendingMsg = true;
      postMessage().then(r => r ? r.json() : null).then(d => {
        if (!d) return;
        if (d.success) {
          closeModal("msgModal");
          document.getElementById("genInput").value = "";
          location.reload();
        } else {
          alert(d.error || "Mesaj gönderilemedi.");
        }
      }).catch(err => {
        console.error("Message submit error:", err);
        alert("İşlem gerçekleştirilemedi.");
      }).finally(() => { isSendingMsg = false; });
    } else {
      const fullName = document.getElementById("msgName").value.trim();
      const contact = document.getElementById("msgContact").value.trim();

      if (!fullName) { alert("Lütfen adınızı ve soyadınızı girin."); return; }
      if (!contact) { alert("Mesaj bırakabilmek için lütfen e-posta veya telefon numaranızı girin."); return; }

      const parts = fullName.split(/\s+/);
      const firstName = parts[0];
      const lastName = parts.slice(1).join(" ") || " ";

      const guestPayload = { first_name: firstName, last_name: lastName };

      if (contact.includes("@")) {
        guestPayload.email = contact;
      } else {
        guestPayload.phone_number = contact;
      }

      isSendingMsg = true;
      fetch("/api/auth/guest-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(guestPayload)
      })
      .then(r => r.json())
      .then(authData => {
        if (!authData.success) {
          alert(authData.error || "Misafir kaydı yapılırken bir hata oluştu.");
          return null;
        }

        localStorage.setItem("user", JSON.stringify(authData.user));
        
        const navLink = document.getElementById("navAuthLink");
        if (navLink) {
          navLink.textContent = "Hesabım";
          navLink.href = "/dashboard";
        }

        payload.user_name = fullName;
        return postMessage();
      })
      .then(r => r ? r.json() : null)
      .then(d => {
        if (d && d.success) {
          closeModal("msgModal");
          document.getElementById("genInput").value = "";
          location.reload();
        } else if (d) {
          alert(d.error || "Mesaj gönderilemedi.");
        }
      })
      .catch(err => {
        console.error("Message submit error:", err);
        alert("İşlem gerçekleştirilemedi.");
      })
      .finally(() => { isSendingMsg = false; });
    }
  }

  // ── TAKI KÖŞESİ ──
  function switchGiftsTab(tab) {
    const tabNeeds = document.getElementById("tabNeeds");
    const tabGold = document.getElementById("tabGold");
    const needsListContainer = document.getElementById("needsListContainer");
    const goldSection = document.getElementById("goldGiftingSection");
    const manualCard = document.getElementById("manualGiftCard");

    if (tab === "needs") {
      tabNeeds.style.color = "var(--pink)";
      tabNeeds.style.borderBottom = "2px solid var(--pink)";
      tabNeeds.style.fontWeight = "700";

      tabGold.style.color = "var(--text-sec)";
      tabGold.style.borderBottom = "none";
      tabGold.style.fontWeight = "600";

      if (needsListContainer) needsListContainer.style.display = "block";
      if (manualCard) manualCard.style.display = "flex";
      if (goldSection) goldSection.style.display = "none";
    } else {
      tabGold.style.color = "var(--pink)";
      tabGold.style.borderBottom = "2px solid var(--pink)";
      tabGold.style.fontWeight = "700";

      tabNeeds.style.color = "var(--text-sec)";
      tabNeeds.style.borderBottom = "none";
      tabNeeds.style.fontWeight = "600";

      if (needsListContainer) needsListContainer.style.display = "none";
      if (manualCard) manualCard.style.display = "none";
      if (goldSection) goldSection.style.display = "flex";

      const currentUser = JSON.parse(localStorage.getItem("user") || "null");
      if (currentUser) {
        const takiNameEl = document.getElementById("takiName");
        const takiPhoneEl = document.getElementById("takiPhone");
        if (takiNameEl) takiNameEl.value = `${currentUser.first_name} ${currentUser.last_name}`;
        if (takiPhoneEl) takiPhoneEl.value = currentUser.phone_number || currentUser.email || "";
      }

      if (orgData) {
        if (orgData.iban) {
          document.getElementById("takiIbanBox").style.display = "flex";
          document.getElementById("takiIbanName").textContent = orgData.iban_name || "Ebeveyn Alıcı Hesabı";
          document.getElementById("takiIbanText").textContent = orgData.iban;
        }
      }
    }
  }

  function isCustomCashType(type) {
    return type === "Nakit Para" || type === "Diğer Nakit" || type === "Custom";
  }

  function showTakiStatus(msg, isError) {
    const box = document.getElementById("takiStatusMsg");
    if (!box) return;
    box.textContent = msg;
    box.style.display = "block";
    box.style.background = isError ? "#FDF2F2" : "#E8F7F1";
    box.style.color = isError ? "#E24B4A" : "#0F6E56";
    box.style.border = isError ? "1px solid #FDE8E8" : "1px solid #BCE5D6";
  }

  function selectTaki(type, btnEl) {
    selectedTakiType = type;
    document.querySelectorAll(".taki-btn").forEach(btn => {
      btn.style.background = "var(--input-bg, #fafafa)";
      btn.style.border = "var(--border)";
      btn.style.color = "var(--text-sec)";
      btn.style.fontWeight = "600";
    });

    const activeBtn = btnEl || (typeof event !== "undefined" && event.currentTarget ? event.currentTarget : null);
    if (activeBtn) {
      activeBtn.style.background = "var(--pink-light)";
      activeBtn.style.border = "1.5px solid var(--pink-border)";
      activeBtn.style.color = "var(--pink-dark)";
      activeBtn.style.fontWeight = "700";
    }

    const amountGroup = document.getElementById("takiAmountGroup");
    if (amountGroup) {
      amountGroup.style.display = isCustomCashType(type) ? "flex" : "none";
    }
  }

  function copyTakiIban() {
    const ibanText = document.getElementById("takiIbanText").textContent;
    const copyBtn = document.getElementById("takiCopyBtn");
    if (ibanText && !ibanText.includes("TR00")) {
      navigator.clipboard.writeText(ibanText).then(() => {
        if (copyBtn) {
          const orig = copyBtn.textContent;
          copyBtn.textContent = "Kopyalandı ✓";
          setTimeout(() => { copyBtn.textContent = orig; }, 2000);
        }
      }).catch(() => {});
    }
  }

  function submitTaki() {
    const nameEl = document.getElementById("takiName");
    const phoneEl = document.getElementById("takiPhone");
    const anonEl = document.getElementById("takiAnon");
    const amountEl = document.getElementById("takiAmount");
    const submitBtn = document.getElementById("takiSubmitBtn");

    const name = nameEl ? nameEl.value.trim() : "";
    const phone = phoneEl ? phoneEl.value.trim() : "";
    const anon = anonEl ? anonEl.checked : false;
    const rawAmount = amountEl ? amountEl.value : "";

    if (!name || !phone) {
      showTakiStatus("Lütfen adınızı ve telefon/e-posta bilginizi girin.", true);
      return;
    }

    let finalAmount = null;
    if (isCustomCashType(selectedTakiType)) {
      if (!rawAmount || Number(rawAmount) <= 0) {
        showTakiStatus("Lütfen geçerli bir tutar girin.", true);
        return;
      }
      finalAmount = Number(rawAmount);
    } else {
      const numMatch = String(selectedTakiType).match(/(\d+(?:[.,]\d+)?)/);
      if (numMatch) finalAmount = Number(numMatch[1].replace(",", "."));
    }

    const payload = {
      org_id: organizationId,
      buyer_name: name,
      buyer_phone: phone,
      gift_type: selectedTakiType,
      amount: finalAmount,
      is_anonymous: anon ? 1 : 0
    };

    if (submitBtn) submitBtn.disabled = true;

    fetch("/api/gifting", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
      if (submitBtn) submitBtn.disabled = false;
      if (data.success) {
        showTakiStatus(data.message || "Bildiriminiz iletildi! Teşekkür ederiz", false);
        if (amountEl) amountEl.value = "";
        if (anonEl) anonEl.checked = false;
      } else {
        showTakiStatus(data.error || "Bildirim iletilemedi.", true);
      }
    })
    .catch(err => {
      console.error("Gifting error:", err);
      if (submitBtn) submitBtn.disabled = false;
      showTakiStatus("Bağlantı hatası oluştu.", true);
    });
  }

  // ── HEDİYE AL ──
  function openBuyModal(giftId, giftName) {
    currentGiftId = giftId;
    const giftObj = giftsData.find(g => g.id === giftId);
    document.getElementById("buyGiftName").textContent = giftName || (giftObj ? giftObj.name : "");
    
    const currentUser = JSON.parse(localStorage.getItem("user") || "null");
    if (currentUser) {
      document.getElementById("buyGuestFields").style.display = "none";
      document.getElementById("buyLoggedInFields").style.display = "block";
      document.getElementById("buyLoggedInUser").textContent = `${currentUser.first_name} ${currentUser.last_name} (${currentUser.phone_number || currentUser.email})`;
      document.getElementById("buyModalSub").textContent = "Hesabınız açık, onaylayarak bu hediyeyi hızlıca üzerinize rezerve edebilirsiniz.";
    } else {
      document.getElementById("buyGuestFields").style.display = "block";
      document.getElementById("buyLoggedInFields").style.display = "none";
      document.getElementById("buyerName").value = "";
      document.getElementById("buyerContact").value = "";
      document.getElementById("buyModalSub").textContent = "Giriş yapmadınız. Listede adınızın görünmesi için bilgilerinizi girerek misafir hesabı oluşturabilirsiniz.";
    }
    
    openModal("buyModal");
  }

  function submitBuy() {
    const anon = document.getElementById("buyerAnon").checked;
    const currentUser = JSON.parse(localStorage.getItem("user") || "null");

    if (currentUser) {
      const buyerName = `${currentUser.first_name} ${currentUser.last_name}`;
      const buyerPhone = currentUser.phone_number || currentUser.email || "";

      fetch(`/api/gifts/buy/${currentGiftId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyer_name: buyerName,
          buyer_phone: buyerPhone,
          is_anonymous: anon
        })
      }).then(r => r.json()).then(d => {
        if (d.success) {
          document.getElementById("buyStep1").classList.remove("active");
          document.getElementById("buyStep2").classList.add("active");
          if (typeof refreshPageData === "function") refreshPageData();
        } else {
          alert(d.error || "Bir hata oluştu.");
        }
      });
    } else {
      const fullName = document.getElementById("buyerName").value.trim();
      const contact = document.getElementById("buyerContact").value.trim();

      if (!fullName) { alert("Lütfen adınızı ve soyadınızı girin."); return; }
      if (!contact) { alert("Lütfen e-posta adresinizi veya telefon numaranızı girin."); return; }

      const parts = fullName.split(/\s+/);
      const firstName = parts[0];
      const lastName = parts.slice(1).join(" ") || " ";

      const payload = { first_name: firstName, last_name: lastName };

      if (contact.includes("@")) {
        payload.email = contact;
      } else {
        payload.phone_number = contact;
      }

      fetch("/api/auth/guest-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
      .then(r => r.json())
      .then(authData => {
        if (!authData.success) {
          alert(authData.error || "Misafir kaydı yapılırken bir hata oluştu.");
          return null;
        }

        localStorage.setItem("user", JSON.stringify(authData.user));
        
        const navLink = document.getElementById("navAuthLink");
        if (navLink) {
          navLink.textContent = "Hesabım";
          navLink.href = "/dashboard";
        }

        return fetch(`/api/gifts/buy/${currentGiftId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            buyer_name: fullName,
            buyer_phone: contact,
            is_anonymous: anon
          })
        });
      })
      .then(r => r ? r.json() : null)
      .then(giftData => {
        if (giftData && giftData.success) {
          document.getElementById("buyStep1").classList.remove("active");
          document.getElementById("buyStep2").classList.add("active");
          if (typeof refreshPageData === "function") refreshPageData();
        } else if (giftData) {
          alert(giftData.error || "Hediye rezerve edilirken bir hata oluştu.");
        }
      })
      .catch(err => {
        console.error("Reservation guest signup error:", err);
        alert("İşlem gerçekleştirilemedi.");
      });
    }
  }

  // ── REZERVASYONDAN VAZGEÇ ──
  function releaseGift(giftId) {
    if (!confirm(getTransVal("txt_release_confirm", "Bu hediyenin rezervasyonu kaldırılsın mı? Hediye yeniden herkese açılır."))) return;
    fetch(`/api/gifts/release/${giftId}`, { method: "POST" })
      .then(r => r.json())
      .then(d => {
        if (!d.success) { alert(d.error || "Bir hata oluştu."); return; }
        location.reload();
      })
      .catch(err => {
        console.error("Release gift error:", err);
        alert("İşlem gerçekleştirilemedi.");
      });
  }

  // ── HEDİYEYİ ALDIM BEYANI ──
  function proceedToBoughtAfterReserve() {
    const reservedGiftId = currentGiftId;
    closeModal("buyModal");
    if (reservedGiftId) {
      openBoughtModal(reservedGiftId);
    }
  }

  function openBoughtModal(giftId, giftName) {
    currentGiftId = giftId;
    const gift = giftsData.find(g => g.id === giftId);
    document.getElementById("boughtGiftName").textContent = giftName || (gift ? gift.name : "");
    document.getElementById("boughtLink").value = "";
    
    const nameField = document.getElementById("boughtBuyerName");
    if (gift && gift.buyer_name) {
      nameField.value = gift.buyer_name;
    } else {
      nameField.value = localStorage.getItem("guestName") || "";
    }
    
    document.getElementById("uploadPlaceholder").style.display = "block";
    const preview = document.getElementById("photoPreview");
    preview.src = "";
    preview.style.display = "none";
    document.getElementById("photoInput").value = "";
    
    openModal("boughtModal");
  }

  function previewPhoto(input) {
    if (input.files && input.files[0]) {
      document.getElementById("uploadPlaceholder").style.display = "none";
      const preview = document.getElementById("photoPreview");
      preview.src = URL.createObjectURL(input.files[0]);
      preview.style.display = "block";
    }
  }

  function submitBought() {
    const buyerName = document.getElementById("boughtBuyerName").value.trim();
    if (!buyerName) { alert("Lütfen satın alan kişinin adını girin."); return; }
    
    localStorage.setItem("guestName", buyerName);

    const link = document.getElementById("boughtLink").value.trim();
    const photoInput = document.getElementById("photoInput");
    const anon = document.getElementById("boughtAnon").checked;

    const sendData = (base64Photo) => {
      fetch(`/api/gifts/bought/${currentGiftId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          buyer_name: buyerName, 
          gift_link: link, 
          gift_photo: base64Photo,
          is_anonymous: anon 
        })
      }).then(r => r.json()).then(d => {
        if (!d.success) { alert(d.error || "Bir hata oluştu."); return; }
        closeModal("boughtModal");
        location.reload();
      });
    };

    if (photoInput.files && photoInput.files[0]) {
      const reader = new FileReader();
      reader.onload = function(e) {
        sendData(e.target.result);
      };
      reader.readAsDataURL(photoInput.files[0]);
    } else {
      sendData(null);
    }
  }

  // ── YORUMLAR (MODAL) ──
  function openCommentModal(giftId, giftName, gcList) {
    currentCommentGiftId = giftId;
    currentCommentGiftEl = gcList;
    document.getElementById("commentGiftName").textContent = giftName;
    document.getElementById("commentText").value = "";

    const currentUser = JSON.parse(localStorage.getItem("user") || "null");
    if (currentUser) {
      document.getElementById("commentGuestFields").style.display = "none";
      document.getElementById("commentLoggedInFields").style.display = "block";
      document.getElementById("commentLoggedInUser").textContent = `${currentUser.first_name} ${currentUser.last_name}`;
    } else {
      document.getElementById("commentGuestFields").style.display = "block";
      document.getElementById("commentLoggedInFields").style.display = "none";
      document.getElementById("commentName").value = "";
      document.getElementById("commentContact").value = "";
    }

    openModal("commentModal");
  }

  function submitComment() {
    const comment = document.getElementById("commentText").value.trim();
    if (!comment) { alert("Lütfen yorumunuzu yazın."); return; }

    const currentUser = JSON.parse(localStorage.getItem("user") || "null");
    const parentId = window.pendingCommentParentId || null;

    if (currentUser) {
      const name = `${currentUser.first_name} ${currentUser.last_name}`;
      fetch(`/api/gifts/comment/${currentCommentGiftId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_name: name, comment, parent_id: parentId })
      }).then(r => r.json()).then(d => {
        if (d.success) {
          closeModal("commentModal");
          refreshPageData();
        } else {
          alert(d.error || "Yorum gönderilemedi.");
        }
      });
    } else {
      const fullName = document.getElementById("commentName").value.trim();
      const contact = document.getElementById("commentContact").value.trim();

      if (!fullName) { alert("Lütfen adınızı ve soyadınızı girin."); return; }
      if (!contact) { alert("Yorum bırakabilmek için lütfen e-posta veya telefon numaranızı girin."); return; }

      const parts = fullName.split(/\s+/);
      const firstName = parts[0];
      const lastName = parts.slice(1).join(" ") || " ";

      const payload = { first_name: firstName, last_name: lastName };

      if (contact.includes("@")) {
        payload.email = contact;
      } else {
        payload.phone_number = contact;
      }

      fetch("/api/auth/guest-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
      .then(r => r.json())
      .then(authData => {
        if (!authData.success) {
          alert(authData.error || "Misafir kaydı yapılırken bir hata oluştu.");
          return null;
        }

        localStorage.setItem("user", JSON.stringify(authData.user));
        
        const navLink = document.getElementById("navAuthLink");
        if (navLink) {
          navLink.textContent = "Hesabım";
          navLink.href = "/dashboard";
        }

        return fetch(`/api/gifts/comment/${currentCommentGiftId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_name: fullName, comment, parent_id: parentId })
        });
      })
      .then(r => r ? r.json() : null)
      .then(d => {
        if (d && d.success) {
          closeModal("commentModal");
          refreshPageData();
        } else if (d) {
          alert(d.error || "Yorum gönderilemedi.");
        }
      })
      .catch(err => {
        console.error("Comment submit error:", err);
        alert("İşlem gerçekleştirilemedi.");
      });
    }
  }

  // ── AKILLI CEVAPLAMA VE ETKİLEŞİM ──
  let currentCommentReplyToId = {};

  function setReplyCommentState(commentId, authorName, giftId) {
    currentCommentReplyToId[giftId] = commentId;
    
    const indicator = document.getElementById(`reply-indicator-${giftId}`);
    const nameSpan = document.getElementById(`reply-target-name-${giftId}`);
    if (indicator && nameSpan) {
      nameSpan.textContent = authorName;
      indicator.style.display = "flex";
    }
    
    const input = document.getElementById(`gc-input-${giftId}`);
    if (input) {
      input.focus();
      input.placeholder = `@${authorName} kullanıcısına cevap yaz...`;
      if (!input.value.startsWith(`@${authorName}`)) {
        input.value = `@${authorName} ` + input.value.trim();
      }
    }
  }

  function cancelReplyCommentState(giftId) {
    delete currentCommentReplyToId[giftId];
    
    const indicator = document.getElementById(`reply-indicator-${giftId}`);
    if (indicator) {
      indicator.style.display = "none";
    }
    
    const input = document.getElementById(`gc-input-${giftId}`);
    if (input) {
      input.placeholder = "Yorum yaz...";
    }
  }

  function reactToComment(commentId, type, giftId) {
    fetch(`/api/gifts/comment/${commentId}/react`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type })
    })
    .then(r => r.json())
    .then(d => {
      if (d.success) {
        const likeSpan = document.getElementById(`react-like-${commentId}`);
        const laughSpan = document.getElementById(`react-laugh-${commentId}`);
        if (likeSpan && type === 'like') likeSpan.textContent = d.likes;
        if (laughSpan && type === 'laugh') laughSpan.textContent = d.laughs;
      }
    })
    .catch(err => console.error("Reaction failed:", err));
  }

  function submitGiftComment(giftId) {
    const input = document.getElementById(`gc-input-${giftId}`);
    const comment = input ? input.value.trim() : "";
    if (!comment) return;

    const parentId = currentCommentReplyToId[giftId] || null;
    const currentUser = JSON.parse(localStorage.getItem("user") || "null");

    if (currentUser) {
      const name = `${currentUser.first_name} ${currentUser.last_name}`;
      fetch(`/api/gifts/comment/${giftId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_name: name, comment, parent_id: parentId })
      })
      .then(r => r.json())
      .then(d => {
        if (d.success) {
          input.value = "";
          cancelReplyCommentState(giftId);
          refreshPageData();
        } else {
          alert(d.error || "Yorum gönderilemedi.");
        }
      });
    } else {
      currentCommentGiftId = giftId;
      currentCommentGiftEl = document.getElementById(`gc-list-${giftId}`);
      
      window.pendingCommentText = comment;
      window.pendingCommentParentId = parentId;

      document.getElementById("commentGiftName").textContent = "Hediye Yorumu";
      document.getElementById("commentText").value = comment;
      document.getElementById("commentGuestFields").style.display = "block";
      document.getElementById("commentLoggedInFields").style.display = "none";
      document.getElementById("commentName").value = "";
      document.getElementById("commentContact").value = "";

      openModal("commentModal");
    }
  }

  function refreshPageData() {
    fetch(`/api/organizations/slug/${parentSlug}/${orgSlug}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          data = withoutHiddenContent(data);
          giftsData = data.gifts;
          // Render the currently opened card's detail again
          giftsData.forEach(g => {
            const body = document.getElementById(`gift-acc-body-${g.id}`);
            if (body && body.style.display === "block") {
              body.dataset.rendered = ""; // Reset render state
              renderGiftDetails(g.id);
            }
          });
          // Update counters
          renderGiftsSkeleton(data.gifts);
        }
      });
  }

  // ── MANUEL HEDİYE EKLEME ──
  function openManualModal() { openModal("manualModal"); }
  function submitManual() {
    const name = document.getElementById("manualGiftName").value.trim();
    const cat = document.getElementById("manualCategory").value;
    const buyer = document.getElementById("manualBuyerName").value.trim();
    const phone = document.getElementById("manualPhone").value.trim() || "0000000000";
    const anon = document.getElementById("manualAnon").checked;
    if (!name || !buyer) { alert("Lütfen hediye adını ve adınızı girin."); return; }
    fetch("/api/gifts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ org_id: organizationId, name, category: cat, buyer_name: buyer, buyer_phone: phone, is_anonymous: anon })
    }).then(r => r.json()).then(d => {
      if (d.success) { closeModal("manualModal"); location.reload(); }
    });
  }

  function showInlineManualForm() {
    const currentUser = JSON.parse(localStorage.getItem("user") || "null");
    if (!currentUser) {
      const fullName = prompt("Listeye hediye ekleyebilmek için lütfen adınızı ve soyadınızı girin:");
      if (!fullName || !fullName.trim()) return;

      const parts = fullName.trim().split(/\s+/);
      const firstName = parts[0];
      const lastName = parts.slice(1).join(" ") || " ";

      fetch("/api/auth/guest-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
          email: `${firstName.toLowerCase()}-${Date.now()}@temp.com`
        })
      })
      .then(r => r.json())
      .then(authData => {
        if (authData.success) {
          localStorage.setItem("user", JSON.stringify(authData.user));
          const navLink = document.getElementById("navAuthLink");
          if (navLink) {
            navLink.textContent = "Hesabım";
            navLink.href = "/dashboard";
          }
          document.getElementById("manualGiftStatic").style.display = "none";
          document.getElementById("manualGiftForm").style.display = "flex";
          document.getElementById("inlineGiftName").focus();
        } else {
          alert(authData.error || "Misafir girişi başarısız.");
        }
      });
    } else {
      document.getElementById("manualGiftStatic").style.display = "none";
      document.getElementById("manualGiftForm").style.display = "flex";
      document.getElementById("inlineGiftName").focus();
    }
  }

  function hideInlineManualForm() {
    document.getElementById("manualGiftStatic").style.display = "flex";
    document.getElementById("manualGiftForm").style.display = "none";
    document.getElementById("inlineGiftName").value = "";
  }

  function submitInlineManual() {
    const name = document.getElementById("inlineGiftName").value.trim();
    const cat = document.getElementById("inlineGiftCategory").value;
    if (!name) { alert("Lütfen hediye adını girin."); return; }

    const currentUser = JSON.parse(localStorage.getItem("user") || "null");
    if (!currentUser) { alert("Oturum bulunamadı. Lütfen sayfayı yenileyip tekrar deneyin."); return; }

    const buyerName = `${currentUser.first_name} ${currentUser.last_name}`;
    const buyerPhone = currentUser.phone_number || "0000000000";

    fetch("/api/gifts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        org_id: organizationId,
        name,
        category: cat,
        buyer_name: buyerName,
        buyer_phone: buyerPhone,
        is_bought: 1, // Rezerve edildi olarak ekle
        is_anonymous: false
      })
    })
    .then(r => r.json())
    .then(d => {
      if (d.success) {
        location.reload();
      }
    });
  }

  // ── SAYFA RENDER ANA METODU ──
  function renderPage(data) {
    data = withoutHiddenContent(data);
    const org = data.organization;
    organizationId = org.id;
    orgData = org;
    giftsData = data.gifts;
    allMessagesData = data.messages;
    messagesData = data.messages.filter(m => !m.parent_id);

    if (org.child_gender === "Erkek") {
      document.documentElement.style.setProperty("--pink", "#2C6FA8");
      document.documentElement.style.setProperty("--pink-dark", "#1C5A90");
      document.documentElement.style.setProperty("--pink-light", "#E6F1FB");
      document.documentElement.style.setProperty("--pink-border", "#B2D1F0");
      document.documentElement.style.setProperty("--cover-start", "#E6F1FB");
      document.documentElement.style.setProperty("--cover-mid", "#B2D1F0");
      document.documentElement.style.setProperty("--cover-end", "#D6E4F5");
      document.documentElement.style.setProperty("--bg", "#f0f6fc");
      document.documentElement.style.setProperty("--surface", "#e6eef7");
      document.documentElement.style.setProperty("--border", "0.5px solid #d8e5f2");
      document.documentElement.style.setProperty("--nav-bg", "rgba(240,246,252,0.92)");
      document.documentElement.style.setProperty("--comments-bg", "#f4f8fc");
    }

    document.title = `${org.title} — gözbebeğim.com`;
    // Korumalı listenin linkini yalnızca aile paylaşır
    document.querySelector(".share-row").hidden = Boolean(org.is_protected) && !org.is_owner;
    document.getElementById("pageTitle").textContent = org.title;
    document.getElementById("urlSpan").textContent = `gozbebegim.com/${parentSlug}/${orgSlug}`;

    document.body.dataset.occasion = { "Doğum":"dogum", "Sünnet":"sunnet", "Yaş Günü":"yasgunu", "Mezuniyet":"mezuniyet" }[org.type] || "dogum";

    const activeLang = document.documentElement.lang || localStorage.getItem("preferred_language") || "tr";
    const d = new Date(org.date);
    const formattedDate = d.toLocaleDateString(activeLang === "de" ? "de-DE" : activeLang === "en" ? "en-US" : "tr-TR", { day:"numeric", month:"long", year:"numeric", timeZone: "UTC" });

    document.getElementById("subMeta").innerHTML = `${escapeHtml(org.city)}<span>·</span>${formattedDate}<span>·</span>${escapeHtml(org.parent_first_name)} ${escapeHtml(org.parent_last_name)}`;
    document.getElementById("statusBadge").textContent = org.status === "Active" ? (activeLang === "de" ? "Aktiv" : activeLang === "en" ? "Active" : "Aktif") : (activeLang === "de" ? "Archiviert" : activeLang === "en" ? "Archived" : "Arşivlendi");
    document.getElementById("infoChildName").textContent = org.child_name;
    document.getElementById("infoGender").textContent = org.child_gender === "Kız" ? (activeLang === "tr" ? "Kız" : activeLang === "de" ? "Mädchen" : "Girl") : org.child_gender === "Erkek" ? (activeLang === "tr" ? "Erkek" : activeLang === "de" ? "Junge" : "Boy") : "—";
    document.getElementById("infoDate").textContent = formattedDate;
    document.getElementById("infoLocation").textContent = org.hospital_name || org.hospital || (activeLang === "de" ? "Zuhause / Salon" : activeLang === "en" ? "Home / Venue" : "Ev / Salon");
    document.getElementById("infoParent1").textContent = `${org.parent_first_name} ${org.parent_last_name}`;
    document.getElementById("infoNote").textContent = org.notes || org.family_note || "—";

    const hospCard = document.getElementById("hospitalCard");
    if (org.hospital_name) {
      hospCard.style.display = "block";
      document.getElementById("displayHospitalName").textContent = org.hospital_name;
      document.getElementById("displayHospitalRoom").textContent = org.hospital_room || "—";
      document.getElementById("displayVisitHours").textContent = org.visit_hours || "—";
      
      const btnMaps = document.getElementById("btnMaps");
      let mapsUrl = org.maps_link;
      if (mapsUrl && mapsUrl.includes("maslak-acibadem")) {
        mapsUrl = "https://www.google.com/maps/search/?api=1&query=Ac%C4%B1badem+Maslak+Hastanesi";
      }
      if (mapsUrl) {
        btnMaps.href = safeUrl(mapsUrl);
        btnMaps.style.display = "flex";
      } else {
        btnMaps.style.display = "none";
      }
    } else {
      hospCard.style.display = "none";
    }

    const ageLabel = document.getElementById("infoAgeLabel");
    const ageVal = document.getElementById("infoAgeVal");
    if (org.type === "Yaş Günü") { 
      ageLabel.textContent = getTransVal("info_period_birthday", "Kaçıncı Yaş Günü?"); 
      ageVal.textContent = org.age_milestone ? `${org.age_milestone}. ${getTransVal("info_val_age", "Yaş")}` : "—"; 
    }
    else if (org.type === "Sünnet") { 
      ageLabel.textContent = getTransVal("info_period_circumcision", "Sünnet Yaşı"); 
      ageVal.textContent = org.age_milestone ? `${org.age_milestone} ${getTransVal("info_val_age", "Yaş")}` : "—"; 
    }
    else if (org.type === "Doğum") { 
      ageLabel.textContent = getTransVal("info_period_birth", "Dönem"); 
      ageVal.textContent = getTransVal("info_val_newborn", "Yeni Doğan"); 
    }
    else { 
      ageLabel.textContent = getTransVal("info_period_graduation", "Dönem"); 
      ageVal.textContent = org.child_age ? `${org.child_age} ${getTransVal("info_val_age", "Yaş")}` : "—"; 
    }

    const tabGold = document.getElementById("tabGold");
    if (tabGold) {
      if (org.iban) {
        tabGold.style.display = "inline-flex";
        
        // Gelişmiş Gifting Alanı görünümünü ayarla
        const giftingTitle = document.getElementById("giftingTitle");
        const giftingDesc = document.getElementById("giftingDesc");
        const takiIbanBox = document.getElementById("takiIbanBox");
        const takiForm = document.getElementById("takiForm");
        const activeLang = document.documentElement.lang || localStorage.getItem("preferred_language") || "tr";
        
        if (activeLang === "de") {
          if (giftingTitle) giftingTitle.textContent = "Geldgeschenke & SEPA IBAN";
          if (giftingDesc) giftingDesc.textContent = "Möchten Sie den Eltern ein Geldgeschenk machen? Überweisen Sie den Betrag einfach direkt per SEPA-Überweisung auf das untenstehende Konto.";
          document.getElementById("takiIbanLabel").textContent = "EMPFÄNGER-IBAN";
          document.getElementById("takiFormTitle").textContent = "Mitteilung über gesendetes Geschenk machen";
          document.getElementById("takiName").setAttribute("placeholder", "Ihr Name");
          document.getElementById("takiSubmitBtn").textContent = "Absenden";
          document.getElementById("takiPresetGifts").innerHTML = `
            <button class="add-btn taki-btn" type="button" onclick="selectTaki('20 €', this)" style="font-size: 11px; padding: 6px 0;">20 €</button>
            <button class="add-btn taki-btn" type="button" onclick="selectTaki('50 €', this)" style="font-size: 11px; padding: 6px 0;">50 €</button>
            <button class="add-btn taki-btn" type="button" onclick="selectTaki('100 €', this)" style="font-size: 11px; padding: 6px 0;">100 €</button>
            <button class="add-btn taki-btn" type="button" onclick="selectTaki('Custom', this)" style="font-size: 11px; padding: 6px 0;">Anderer</button>
          `;
          document.getElementById("takiAmount").setAttribute("placeholder", "Betrag eingeben (€)");
        } else if (activeLang === "en") {
          if (giftingTitle) giftingTitle.textContent = "Cash Gift Corner";
          if (giftingDesc) giftingDesc.textContent = "Would you like to send a cash gift to the parents? Simply transfer the amount directly via bank wire/transfer to the account below.";
          document.getElementById("takiIbanLabel").textContent = "RECIPIENT ACCOUNT (IBAN)";
          document.getElementById("takiFormTitle").textContent = "Notify Parents of Sent Gift";
          document.getElementById("takiName").setAttribute("placeholder", "Your Full Name");
          document.getElementById("takiSubmitBtn").textContent = "Submit Notification";
          document.getElementById("takiPresetGifts").innerHTML = `
            <button class="add-btn taki-btn" type="button" onclick="selectTaki('20 USD', this)" style="font-size: 11px; padding: 6px 0;">$20</button>
            <button class="add-btn taki-btn" type="button" onclick="selectTaki('50 USD', this)" style="font-size: 11px; padding: 6px 0;">$50</button>
            <button class="add-btn taki-btn" type="button" onclick="selectTaki('100 USD', this)" style="font-size: 11px; padding: 6px 0;">$100</button>
            <button class="add-btn taki-btn" type="button" onclick="selectTaki('Custom', this)" style="font-size: 11px; padding: 6px 0;">Other</button>
          `;
          document.getElementById("takiAmount").setAttribute("placeholder", "Enter amount ($)");
        }
        
        if (takiIbanBox) {
          takiIbanBox.style.display = "flex";
          document.getElementById("takiIbanName").textContent = org.iban_name || (activeLang === "de" || activeLang === "en" ? "Parent Account" : "Ebeveyn Alıcı Hesabı");
          document.getElementById("takiIbanText").textContent = org.iban;
        }
        if (takiForm) takiForm.style.display = "flex";
      } else {
        tabGold.style.display = "none";
      }
    }

    renderGiftsSkeleton(data.gifts);
    renderMessagesSkeleton(data.messages);
  }

  // ── HEDİYE FİLTRE ÇUBUĞU ──
  function setGiftFilter(filterKey) {
    activeGiftFilter = filterKey;
    renderGiftsSkeleton(giftsData);
  }

  function renderGiftFilterBar(gifts) {
    const bar = document.getElementById("giftFilterBar");
    if (!bar) return;
    const categories = Array.from(new Set(gifts.map(g => g.category).filter(Boolean)));
    const chips = [
      { key: "ALL", label: getTransVal("filter_all", "Tümü") },
      { key: "OPEN", label: getTransVal("filter_available", "Alınabilirler") },
      ...categories.map(cat => ({ key: `CAT:${cat}`, label: cat }))
    ];
    bar.innerHTML = "";
    chips.forEach(chip => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `filter-chip${activeGiftFilter === chip.key ? " active" : ""}`;
      btn.textContent = chip.label;
      btn.onclick = () => setGiftFilter(chip.key);
      bar.appendChild(btn);
    });
  }

  // ── RENDER HEDİYE İSKELETLERİ (HIGH-SPEED INITIAL LOAD) ──
  function renderGiftsSkeleton(gifts) {
    const boughtList = document.getElementById("boughtGiftsList");
    const openList = document.getElementById("openGiftsList");
    const boughtSectionLabel = document.getElementById("boughtSectionLabel");
    boughtList.innerHTML = "";
    openList.innerHTML = "";

    renderGiftFilterBar(gifts);
    
    let boughtCount = 0, openCount = 0, reservedCount = 0;
    const buyers = new Set();

    gifts.forEach(gift => {
      if (gift.is_bought === 2) {
        boughtCount++;
        if (gift.buyer_name && !gift.is_anonymous) gift.buyer_name.split("·").forEach(n => buyers.add(n.trim()));
      } else if (gift.is_bought === 1) {
        reservedCount++;
      } else {
        openCount++;
      }
    });

    const visibleGifts = gifts.filter(gift => {
      if (activeGiftFilter === "OPEN") return gift.is_bought === 0;
      if (activeGiftFilter.startsWith("CAT:")) return gift.category === activeGiftFilter.slice(4);
      return true;
    });

    let visibleBought = 0;
    visibleGifts.forEach(gift => {
      const card = document.createElement("div");
      card.className = "gift-accordion-card";
      card.id = `gift-card-${gift.id}`;

      if (gift.is_bought === 2) {
        visibleBought++;
        card.innerHTML = `
          <div class="gift-acc-header" onclick="toggleGiftAccordion(this, ${gift.id})">
            <div class="gift-acc-left">
              <span class="gift-acc-icon is-done">✓</span>
              <span class="gift-acc-name">${escapeHtml(gift.name)}</span>
            </div>
            <div class="gift-acc-right">
              <span class="gift-acc-status-badge status-done">${getTransVal("status_done", "Alındı")}</span>
              <span class="gift-acc-cat">${escapeHtml(gift.category)}</span>
              <span class="gift-acc-chevron">▼</span>
            </div>
          </div>
          <div class="gift-acc-body" id="gift-acc-body-${gift.id}" style="display: none;">
            <div style="font-size: 13px; text-align: center; color: var(--text-sec); padding: 8px 0;">${getTransVal("header_loading", "Yükleniyor...")}</div>
          </div>
        `;
        boughtList.appendChild(card);
      } else if (gift.is_bought === 1) {
        card.innerHTML = `
          <div class="gift-acc-header" onclick="toggleGiftAccordion(this, ${gift.id})">
            <div class="gift-acc-left">
              <span class="gift-acc-icon is-reserved"></span>
              <span class="gift-acc-name">${escapeHtml(gift.name)}</span>
            </div>
            <div class="gift-acc-right">
              <span class="gift-acc-status-badge status-reserved">${getTransVal("status_reserved", "Alınacak")}</span>
              <span class="gift-acc-cat">${escapeHtml(gift.category)}</span>
              <span class="gift-acc-chevron">▼</span>
            </div>
          </div>
          <div class="gift-acc-body" id="gift-acc-body-${gift.id}" style="display: none;">
            <div style="font-size: 13px; text-align: center; color: var(--text-sec); padding: 8px 0;">${getTransVal("header_loading", "Yükleniyor...")}</div>
          </div>
        `;
        openList.appendChild(card);
      } else {
        let headerIcon = "○";
        let headerIconStyle = "background:var(--surface);border:var(--border);";
        let quickActionText = getTransVal("mock_gift_action_buy", "Al");

        if (gift.is_group) {
          headerIcon = "";
          headerIconStyle = "background:var(--blue-bg);color:#1E88E5;";
          quickActionText = getTransVal("btn_join", "Katıl");
        }

        card.innerHTML = `
          <div class="gift-acc-header" onclick="toggleGiftAccordion(this, ${gift.id})">
            <div class="gift-acc-left">
              <span class="gift-acc-icon" style="${headerIconStyle}">${headerIcon}</span>
              <span class="gift-acc-name">${escapeHtml(gift.name)}</span>
            </div>
            <div class="gift-acc-right">
              <button type="button" class="quick-reserve-btn" onclick="event.stopPropagation(); openBuyModal(${gift.id})">${quickActionText}</button>
              <span class="gift-acc-cat">${escapeHtml(gift.category)}</span>
              <span class="gift-acc-chevron">▼</span>
            </div>
          </div>
          <div class="gift-acc-body" id="gift-acc-body-${gift.id}" style="display: none;">
            <div style="font-size: 13px; text-align: center; color: var(--text-sec); padding: 8px 0;">${getTransVal("header_loading", "Yükleniyor...")}</div>
          </div>
        `;
        openList.appendChild(card);
      }
    });

    if (boughtSectionLabel) {
      boughtSectionLabel.style.display = visibleBought > 0 ? "block" : "none";
    }

    const total = gifts.length || 1;
    document.getElementById("statGuests").textContent = buyers.size || "—";
    document.getElementById("statBought").textContent = boughtCount;
    document.getElementById("statWaiting").textContent = openCount + reservedCount;
    document.getElementById("statPercent").textContent = `%${Math.floor((boughtCount/total)*100)}`;
  }

  // ── RENDER MESAJ İSKELETLERİ (HIGH-SPEED INITIAL LOAD) ──
  function renderMessagesSkeleton(messages) {
    const list = document.getElementById("msgList");
    list.innerHTML = "";
    
    allMessagesData = messages;
    messagesData = messages.filter(m => !m.parent_id);
    const roots = messagesData;
    const replies = messages.filter(m => m.parent_id);

    roots.forEach(msg => {
      const div = document.createElement("div");
      div.className = "msg-accordion-card";
      div.id = `msg-card-${msg.id}`;

      const isLocked = msg.is_time_capsule && msg.unlock_date && (new Date(msg.unlock_date) > new Date());
      const previewText = isLocked ? getTransVal("preview_locked_msg", "Geleceğe Kilitli Mektup") : msg.message;
      const msgReplies = replies.filter(r => r.parent_id === msg.id);

      div.innerHTML = `
        <div class="msg-acc-header" onclick="toggleMsgAccordion(this, ${msg.id})">
          <div class="msg-acc-left">
            <span class="msg-acc-name">${escapeHtml(msg.user_name)}</span>
            <span class="msg-acc-preview">${escapeHtml(previewText)}</span>
          </div>
          <div class="msg-acc-right">
            <span class="msg-acc-date">♥ ${msg.likes||0}</span>
            <span class="msg-acc-chevron">▼</span>
          </div>
        </div>
        <div class="msg-acc-body" id="msg-acc-body-${msg.id}" style="display: none;">
          <div style="font-size: 13px; text-align: center; color: var(--text-sec); padding: 8px 0;">${getTransVal("header_loading", "Yükleniyor...")}</div>
        </div>
      `;
      list.appendChild(div);
    });
  }

  // ── MESAJ BEĞENİ VE ETKİLEŞİM ──
  function likeMessage(btn, msgId) {
    fetch(`/api/messages/like/${msgId}`, { method:"POST" }).then(r=>r.json()).then(d => {
      if (d.success) {
        btn.classList.add("liked");
        btn.querySelector("span").textContent = d.likes;
      }
    });
  }

  function toggleCommentSection(msgId) {
    const section = document.getElementById(`comments-section-${msgId}`);
    if (!section) return;
    if (section.style.display === "none" || !section.style.display) {
      section.style.display = "flex";
      const el = document.getElementById(`comment-input-${msgId}`);
      if (el) el.focus();
    } else {
      section.style.display = "none";
    }
  }

  function handleCommentKeyPress(event, msgId) {
    if (event.key === "Enter") {
      submitInlineComment(msgId);
    }
  }

  function submitInlineComment(msgId) {
    const input = document.getElementById(`comment-input-${msgId}`);
    const text = input.value.trim();
    if (!text) return;

    const currentUser = JSON.parse(localStorage.getItem("user") || "null");

    const sendComment = (name) => {
      fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ org_id: organizationId, user_name: name, message: text, parent_id: msgId })
      }).then(r => r.json()).then(d => {
        if (d.success) {
          input.value = "";
          appendInlineCommentToDOM(msgId, name, text, d.message_data.id);
          const countSpan = document.querySelector(`button[onclick*="toggleCommentSection(${msgId})"] span`);
          if (countSpan) {
            countSpan.textContent = (parseInt(countSpan.textContent) || 0) + 1;
          }
        } else {
          alert(d.error || "Yorum gönderilemedi.");
        }
      });
    };

    if (currentUser) {
      sendComment(`${currentUser.first_name} ${currentUser.last_name}`);
    } else {
      const name = prompt("Lütfen yorum yazabilmek için adınızı girin:");
      if (!name || !name.trim()) return;

      const parts = name.trim().split(/\s+/);
      const firstName = parts[0];
      const lastName = parts.slice(1).join(" ") || " ";

      fetch("/api/auth/guest-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
          email: `${firstName.toLowerCase()}-${Date.now()}@temp.com`
        })
      })
      .then(r => r.json())
      .then(authData => {
        if (authData.success) {
          localStorage.setItem("user", JSON.stringify(authData.user));
          const navLink = document.getElementById("navAuthLink");
          if (navLink) {
            navLink.textContent = "Hesabım";
            navLink.href = "/dashboard";
          }
          sendComment(`${authData.user.first_name} ${authData.user.last_name}`);
        }
      });
    }
  }

  function appendInlineCommentToDOM(msgId, name, text, id) {
    const list = document.getElementById(`replies-list-${msgId}`);
    if (!list) return;

    const initials = name.substring(0, 2).toUpperCase();
    const div = document.createElement("div");
    div.className = "reply-bubble";
    div.dataset.id = id;

    const actionButtons = `
      · <span class="reply-act" onclick="startEditMessage(${id}, this)">Düzenle</span>
      · <span class="reply-act delete" onclick="deleteMessage(${id}, this)">Sil</span>
    `;

    div.innerHTML = `
      <div class="gc-avatar">${escapeHtml(initials)}</div>
      <div class="reply-content">
        <strong>${escapeHtml(name)}</strong>
        <div class="msg-text">${escapeHtml(text)}</div>
        <div class="reply-footer-row">
          <span class="reply-time">şimdi</span> ${actionButtons}
        </div>
      </div>
    `;
    list.appendChild(div);
  }

  function startEditMessage(msgId, btn) {
    const msgBody = btn.closest("[data-id]");
    const textEl = msgBody.querySelector(".msg-text");
    const originalText = textEl.textContent.trim();

    if (msgBody.dataset.editing) return;
    msgBody.dataset.editing = "1";

    const editContainer = document.createElement("div");
    editContainer.style.display = "flex";
    editContainer.style.flexDirection = "column";
    editContainer.style.gap = "8px";
    editContainer.style.marginTop = "8px";

    const input = document.createElement("input");
    input.type = "text";
    input.value = originalText;
    input.className = "form-input";
    input.style.padding = "6px 12px";
    input.style.fontSize = "13px";

    const buttonRow = document.createElement("div");
    buttonRow.style.display = "flex";
    buttonRow.style.gap = "6px";

    const saveBtn = document.createElement("button");
    saveBtn.textContent = "Kaydet";
    saveBtn.className = "modal-btn-primary";
    saveBtn.style.padding = "4px 10px";
    saveBtn.style.fontSize = "11px";
    saveBtn.style.borderRadius = "12px";
    saveBtn.onclick = () => {
      const newText = input.value.trim();
      if (!newText) return;
      fetch(`/api/messages/${msgId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: newText })
      }).then(r => r.json()).then(d => {
        if (d.success) {
          textEl.textContent = newText;
          editContainer.remove();
          delete msgBody.dataset.editing;
        } else {
          alert(d.error || "Mesaj güncellenemedi.");
        }
      });
    };

    const cancelBtn = document.createElement("button");
    cancelBtn.textContent = "İptal";
    cancelBtn.className = "modal-btn-ghost";
    cancelBtn.style.padding = "4px 10px";
    cancelBtn.style.fontSize = "11px";
    cancelBtn.style.borderRadius = "12px";
    cancelBtn.onclick = () => {
      editContainer.remove();
      delete msgBody.dataset.editing;
    };

    buttonRow.appendChild(saveBtn);
    buttonRow.appendChild(cancelBtn);
    editContainer.appendChild(input);
    editContainer.appendChild(buttonRow);

    textEl.after(editContainer);
  }

  function deleteMessage(msgId, btn) {
    if (!confirm("Bu kaydı silmek istediğinize emin misiniz?")) return;
    fetch(`/api/messages/${msgId}`, {
      method: "DELETE"
    }).then(r => r.json()).then(d => {
      if (d.success) {
        const msgItem = btn.closest(".reply-bubble") || btn.closest(".msg-accordion-card");
        if (msgItem.classList.contains("reply-bubble")) {
          const list = msgItem.closest(".msg-replies-list");
          if (list) {
            const parentMsgId = list.id.replace("replies-list-", "");
            const countSpan = document.querySelector(`button[onclick*="toggleCommentSection(${parentMsgId})"] span`);
            if (countSpan) {
              countSpan.textContent = Math.max(0, (parseInt(countSpan.textContent) || 0) - 1);
            }
          }
        }
        msgItem.remove();
      } else {
        alert(d.error || "Mesaj silinemedi.");
      }
    });
  }

  function startEditGiftComment(commentId, btn) {
    const gcItem = btn.closest("[data-comment-id]");
    const textEl = gcItem.querySelector(".comment-msg-text");
    const originalText = textEl.textContent.trim();

    if (gcItem.dataset.editing) return;
    gcItem.dataset.editing = "1";

    const editContainer = document.createElement("div");
    editContainer.style.display = "flex";
    editContainer.style.flexDirection = "column";
    editContainer.style.gap = "6px";
    editContainer.style.marginTop = "6px";

    const input = document.createElement("input");
    input.type = "text";
    input.value = originalText;
    input.className = "form-input";
    input.style.padding = "4px 8px";
    input.style.fontSize = "12px";

    const buttonRow = document.createElement("div");
    buttonRow.style.display = "flex";
    buttonRow.style.gap = "6px";

    const saveBtn = document.createElement("button");
    saveBtn.textContent = "Kaydet";
    saveBtn.className = "modal-btn-primary";
    saveBtn.style.padding = "3px 8px";
    saveBtn.style.fontSize = "10px";
    saveBtn.style.borderRadius = "8px";
    saveBtn.onclick = () => {
      const newText = input.value.trim();
      if (!newText) return;
      fetch(`/api/gifts/comment/${commentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comment: newText })
      }).then(r => r.json()).then(d => {
        if (d.success) {
          textEl.textContent = newText;
          editContainer.remove();
          delete gcItem.dataset.editing;
        } else {
          alert(d.error || "Yorum güncellenemedi.");
        }
      });
    };

    const cancelBtn = document.createElement("button");
    cancelBtn.textContent = "İptal";
    cancelBtn.className = "modal-btn-ghost";
    cancelBtn.style.padding = "3px 8px";
    cancelBtn.style.fontSize = "10px";
    cancelBtn.style.borderRadius = "8px";
    cancelBtn.onclick = () => {
      editContainer.remove();
      delete gcItem.dataset.editing;
    };

    buttonRow.appendChild(saveBtn);
    buttonRow.appendChild(cancelBtn);
    editContainer.appendChild(input);
    editContainer.appendChild(buttonRow);

    textEl.after(editContainer);
  }

  function deleteGiftComment(commentId, btn) {
    if (!confirm("Bu yorumu silmek istediğinize emin misiniz?")) return;
    fetch(`/api/gifts/comment/${commentId}`, {
      method: "DELETE"
    }).then(r => r.json()).then(d => {
      if (d.success) {
        const gcItem = btn.closest(".gc-item");
        if (gcItem) gcItem.remove();
      } else {
        alert(d.error || "Yorum silinemedi.");
      }
    });
  }

  function toggleLike(btn) {
    const s = btn.querySelector("span");
    const n = parseInt(s.textContent)||0;
    if (btn.dataset.liked) { btn.dataset.liked=""; btn.classList.remove("liked"); s.textContent=n-1; }
    else { btn.dataset.liked="1"; btn.classList.add("liked"); s.textContent=n+1; }
  }

  function toggleComments(btn) {
    const card = btn.closest(".gift-accordion-card") || btn.closest(".gift-card");
    const box = card ? card.querySelector(".gift-comments") : null;
    if (box) box.classList.toggle("open");
  }

  function copyUrl() {
    navigator.clipboard.writeText(shareLink()).catch(()=>{});
    const hint = document.getElementById("copyHint");
    hint.textContent = "Kopyalandı ✓";
    hint.style.color = "var(--green-txt)";
    setTimeout(()=>{ hint.textContent="Kopyala"; hint.style.color=""; }, 2000);
  }

  function shareOnWhatsApp() {
    const activeLang = document.documentElement.lang || localStorage.getItem("preferred_language") || "tr";
    const title = (orgData && orgData.title) ? orgData.title : "gözbebeğim.com";
    const msg = activeLang === "en"
      ? `${title}\nBrowse our gift registry and leave a memory here:\n${shareLink()}`
      : activeLang === "de"
      ? `${title}\nHier findet ihr unsere Wunschliste und das Gästebuch:\n${shareLink()}`
      : `${title}\nAynı hediyeden iki tane alınmaması için ihtiyaç listemizi ve anı sayfamızı burada topladık:\n${shareLink()}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  }

  function loadMockData() {
    const activeLang = document.documentElement.lang || localStorage.getItem("preferred_language") || "tr";
    
    orgData = {
      id: 1,
      title: activeLang === "de" ? "Baby-Wunschliste von Emma" : activeLang === "en" ? "Emma's Baby Shower" : "Zeynep'in Hoş Geldin Partisi",
      type: "Doğum",
      date: new Date().toISOString(),
      city: activeLang === "de" ? "Berlin" : activeLang === "en" ? "New York" : "İstanbul",
      parent_first_name: activeLang === "de" || activeLang === "en" ? "Sarah" : "Ayşe",
      parent_last_name: activeLang === "de" || activeLang === "en" ? "Thomas" : "Demir",
      child_name: "Emma",
      child_gender: "Kız",
      notes: activeLang === "de" ? "Wir freuen uns riesig auf unser Baby Emma! Vielen Dank für eure Liebe und Unterstützung." : activeLang === "en" ? "We are so excited to welcome baby Emma! Thank you for your love and support." : "Zeynep bebeğimize kavuşmayı sabırsızlıkla bekliyoruz! Sevgilerimizle.",
      status: "Active",
    };

    organizationId = orgData.id;

    const mockGifts = activeLang === "de" ? [
      { id:101, name:"Kinderwagen (Kombi-Reisesystem)", category:"Kinderwagen & Sitze", is_bought:2, buyer_name:"Tante Emma", is_anonymous:0, comments:[] },
      { id:102, name:"Babyschlafsack", category:"Schlafen", is_bought:2, buyer_name:"Sven K.", is_anonymous:0, comments:[] },
      { id:103, name:"Rosa Bio-Babydecke", category:"Schlafen", is_bought:1, buyer_name:"Anonim", is_anonymous:1, comments:[] },
      { id:104, name:"Hochstuhl", category:"Füttern", is_bought:0, is_group:1, group_target:3, group_current:2, comments:[] },
      { id:105, name:"Schnuller-Set", category:"Füttern", is_bought:0, comments:[] },
      { id:106, name:"Babyphone & Kamera-Monitor", category:"Sicherheit", is_bought:0, comments:[] },
    ] : activeLang === "en" ? [
      { id:101, name:"Baby stroller (Travel system)", category:"Strollers & Car Seats", is_bought:2, buyer_name:"Aunt Sarah", is_anonymous:0, comments:[] },
      { id:102, name:"Baby sleeping bag", category:"Sleeping", is_bought:2, buyer_name:"Sven K.", is_anonymous:0, comments:[] },
      { id:103, name:"Pink organic baby blanket", category:"Sleeping", is_bought:1, buyer_name:"Anonymous", is_anonymous:1, comments:[] },
      { id:104, name:"High chair", category:"Feeding", is_bought:0, is_group:1, group_target:3, group_current:2, comments:[] },
      { id:105, name:"Pacifier set", category:"Feeding", is_bought:0, comments:[] },
      { id:106, name:"Baby monitor & camera", category:"Safety", is_bought:0, comments:[] },
    ] : [
      { id:101, name:"Bebek arabası (Travel sistem)", category:"Ulaşım", is_bought:2, buyer_name:"Fatma Teyze", is_anonymous:0, comments:[] },
      { id:102, name:"Uyku tulumu", category:"Uyku", is_bought:2, buyer_name:"Selin K.", is_anonymous:0, comments:[] },
      { id:103, name:"Pembe organik bebek battaniyesi", category:"Uyku", is_bought:1, buyer_name:"Anonim", is_anonymous:1, comments:[] },
      { id:104, name:"Mama sandalyesi", category:"Beslenme", is_bought:0, is_group:1, group_target:3, group_current:2, comments:[] },
      { id:105, name:"Emzik seti", category:"Beslenme", is_bought:0, comments:[] },
      { id:106, name:"Bebek telsizi & monitörü", category:"Güvenlik", is_bought:0, comments:[] },
    ];

    const mockMessages = activeLang === "de" ? [
      { id:1, user_name:"Tante Emma", message:"Willkommen kleine Emma! Wir können es kaum erwarten, dich zu kuscheln! 💕", likes:5 },
      { id:2, user_name:"Sven K.", message:"Herzlichen Glückwunsch an die frischgebackenen Eltern! 🌸", likes:3 },
    ] : activeLang === "en" ? [
      { id:1, user_name:"Aunt Sarah", message:"Welcome little Emma! We cannot wait to cuddle you! 💕", likes:5 },
      { id:2, user_name:"Sven K.", message:"Big congratulations to the lovely new parents! 🌸", likes:3 },
    ] : [
      { id:1, user_name:"Fatma Teyze", message:"Zeynepciğim hoş geldin! Seni kucağımıza alacağımız günü sabırsızlıkla bekliyoruz! 💕", likes:5 },
      { id:2, user_name:"Selin K.", message:"Maşallah! Sağlıklı, mutlu, uzun ömürleri olsun inşallah 🌸", likes:3 },
    ];

    renderPage({
      success: true,
      organization: orgData,
      gifts: mockGifts,
      messages: mockMessages
    });
  }

  // ── BIND TO WINDOW FOR ACCESSIBILITY FROM INLINE HTML ONCLICK ──
  window.toggleGiftAccordion = toggleGiftAccordion;
  window.toggleMsgAccordion = toggleMsgAccordion;
  window.openModal = openModal;
  window.closeModal = closeModal;
  window.handleMediaUpload = handleMediaUpload;
  window.clearUploadedMedia = clearUploadedMedia;
  window.openMsgModal = openMsgModal;
  window.submitMsg = submitMsg;
  window.switchGiftsTab = switchGiftsTab;
  window.selectTaki = selectTaki;
  window.copyTakiIban = copyTakiIban;
  window.submitTaki = submitTaki;
  window.openBuyModal = openBuyModal;
  window.submitBuy = submitBuy;
  window.openBoughtModal = openBoughtModal;
  window.releaseGift = releaseGift;
  window.previewPhoto = previewPhoto;
  window.submitBought = submitBought;
  window.openCommentModal = openCommentModal;
  window.submitComment = submitComment;
  window.setReplyCommentState = setReplyCommentState;
  window.cancelReplyCommentState = cancelReplyCommentState;
  window.reactToComment = reactToComment;
  window.submitGiftComment = submitGiftComment;
  window.openManualModal = openManualModal;
  window.submitManual = submitManual;
  window.showInlineManualForm = showInlineManualForm;
  window.hideInlineManualForm = hideInlineManualForm;
  window.submitInlineManual = submitInlineManual;
  window.likeMessage = likeMessage;
  window.toggleCommentSection = toggleCommentSection;
  window.handleCommentKeyPress = handleCommentKeyPress;
  window.submitInlineComment = submitInlineComment;
  window.startEditMessage = startEditMessage;
  window.deleteMessage = deleteMessage;
  window.startEditGiftComment = startEditGiftComment;
  window.deleteGiftComment = deleteGiftComment;
  window.openReportModal = openReportModal;
  window.submitReport = submitReport;
  window.blockAuthor = blockAuthor;
  window.toggleLike = toggleLike;
  window.toggleComments = toggleComments;
  window.copyUrl = copyUrl;
  window.shareOnWhatsApp = shareOnWhatsApp;
  window.submitGuestCode = submitGuestCode;
  window.setGiftFilter = setGiftFilter;
  window.proceedToBoughtAfterReserve = proceedToBoughtAfterReserve;

  // Sayfa yüklendikten sonra aktif dili tekrar uygula (race condition fix)
  if (window.translatePage) {
    const savedLang = localStorage.getItem("preferred_language") || "tr";
    window.translatePage(savedLang);
  }
})();
