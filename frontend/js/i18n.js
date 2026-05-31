(function() {
  const translations = {
    tr: {
      nav_brand_span: "bebeğim",
      nav_login: "Giriş yap",
      nav_dashboard: "Hesabım",
      nav_logout: "Çıkış Yap",
      nav_signup: "Kayıt Ol",
      
      // Cover & Header
      badge_active: "● Aktif",
      badge_archived: "● Arşivlendi",
      header_loading: "Yükleniyor...",
      
      // Stats
      stat_guests: "Katılan",
      stat_bought: "Hediye alındı",
      stat_waiting: "Bekliyor",
      stat_percent: "Tamamlandı",
      
      // Pinned Info
      pinned_label: "📌 Sabit bilgiler",
      info_child_name: "Çocuk Adı",
      info_gender: "Cinsiyet",
      info_event_date: "Etkinlik Tarihi",
      info_location: "Yer / Hastane",
      info_parents: "Anne / Baba",
      info_period: "Dönem",
      info_family_note: "Aileden Not",
      
      // Hospital
      hosp_title: "🏥 Ziyaretçi & Hastane Bilgileri",
      hosp_room: "Oda Numarası",
      hosp_hours: "Ziyaret Saatleri",
      hosp_maps: "📍 Haritada Aç",
      
      // Message board
      sec_messages: "Genel mesajlar",
      input_msg_placeholder: "Tebrik mesajınızı yazın...",
      btn_send: "Gönder",
      msg_time_capsule_locked_title: "Bu Mesaj Zaman Kapsülü Olarak Kilitlenmiştir! 🔒⏳",
      msg_time_capsule_locked_desc: "Çocuğumuz 18 yaşına gelene kadar bu mesaj ve yüklenen tüm medyalar gizli kalacaktır.",
      msg_time_capsule_unlocked: "🔓 Zaman Kapsülü Açıldı!",
      msg_unlock_date: "Açılış Tarihi",
      msg_reply: "cevapladı",
      
      // Wishlist & Gifting Tabs
      tab_needs: "🎁 İhtiyaç Listesi",
      tab_gold: "🪙 Altın & EFT Takı Köşesi",
      lbl_bought_section: "Alınanlar",
      lbl_open_section: "Henüz alınmayanlar",
      gold_section_title: "Altın & EFT Takı Köşesi",
      gold_section_desc: "Bu bölüm test yayını sonrasında, çok yakında misafirlerinize aktif edilecektir! İlginiz için teşekkür ederiz.",
      
      // Gifting details
      gift_status_bought: "aldı",
      gift_status_reserved: "rezerve etti",
      gift_status_group: "katıldı",
      gift_status_open: "Henüz alınmadı",
      gift_reminder_bubble: "⏰ Satın aldıktan sonra lütfen \"Aldım\" butonuna basın.",
      gift_group_progress: "kişiden",
      btn_group_join: "Katıl",
      btn_reserve: "Bunu ben alacağım",
      btn_bought: "Aldım! 🎉",
      
      // Manual Add
      manual_add_title: "Listede olmayan bir hediye aldınız mı?",
      manual_add_subtitle: "Manuel ekleyin",
      btn_add: "Ekle",
      btn_cancel: "İptal",
      btn_save: "Kaydet",
      lbl_manual_input_title: "Almak istediğiniz hediyeyi yazın:",
      input_manual_placeholder: "Örn: Uçak oyuncağı",
      lbl_category: "Kategori:",
      cat_toy: "Oyuncak",
      cat_clothes: "Kıyafet",
      cat_bath: "Banyo",
      cat_sleep: "Uyku",
      cat_feed: "Beslenme",
      cat_transport: "Ulaşım",
      cat_other: "Diğer",
      
      // Modals
      modal_close: "✕",
      modal_msg_title: "Tebrik mesajı",
      modal_msg_sub: "Giriş yapmadınız. Mesaj panosuna yazabilmek için adınızı ve iletişim bilginizi girerek misafir hesabı oluşturabilirsiniz.",
      modal_msg_sub_loggedin: "Hesabınız açık. Tebrik mesajınız bu profil altında yayınlanacaktır.",
      modal_active_session: "Aktif Oturum:",
      lbl_fullname: "Adınız Soyadınız",
      input_fullname_placeholder: "Örn: Ayşe Kaya",
      lbl_contact: "E-posta veya Telefon",
      input_contact_placeholder: "ornek@mail.com veya 05XX XXX XX XX",
      lbl_your_message: "Mesajınız",
      input_your_message_placeholder: "Tebrik mesajınızı yazın...",
      lbl_add_media: "🎥 Medya Ekle (Video / Ses / Fotoğraf - Maks 15MB)",
      btn_select_file: "📁 Dosya Seç veya Video Çek",
      lbl_media_status_none: "Medya seçilmedi (Maks 15 sn tebrik videosu)",
      lbl_media_status_loading: "Yükleniyor...",
      lbl_media_status_success: "Yükleme Başarılı! 🎉",
      lbl_time_capsule: "⏳ 18 Yaş Zaman Kapsülü Yap",
      lbl_time_capsule_desc: "Bu mesaj ve video, çocuğun 18. yaş gününe kadar kilitli kalır, o gün açılır!",
      btn_msg_submit: "Gönder",
      
      modal_buy_title: "Hediye al",
      modal_buy_sub: "Lütfen bilgilerinizi girin. Platformumuzda misafir hesabı oluşturarak gelecekte kendi listelerinizi yönetebilirsiniz!",
      modal_buy_sub_loggedin: "Hesabınız açık, onaylayarak bu hediyeyi hızlıca üzerinize rezerve edebilirsiniz.",
      lbl_surprise_gift: "Sürpriz Hediye 🎁 (İsmimi ebeveynden gizle)",
      btn_confirm: "Onaylıyorum",
      modal_success_title: "Harika!",
      modal_success_desc: "Hediye listede rezerve edildi.<br />Aldığınızda bizi haberdar etmeyi unutmayın!",
      modal_success_btn: "Tamam",
      
      modal_bought_title: "Aldım! 🎉",
      modal_bought_sub: "Lütfen adınızı doğrulayın, isterseniz hediye fotoğrafını/linkini paylaşın.",
      lbl_buyer_verify: "Satın Alan Kişi (Adınız Soyadınız)",
      lbl_upload_photo_click: "Fotoğraf yüklemek için tıklayın",
      lbl_or_share_link: "Ya da link paylaşın (opsiyonel)",
      btn_skip: "Atla",
      btn_share: "Paylaş",
      
      modal_comment_title: "Yorum yaz",
      modal_comment_sub_loggedin: "Hesabınız açık. Yorumunuz bu isimle yayınlanacaktır.",
      lbl_comment: "Yorumunuz",
      input_comment_placeholder: "Nereden aldınız? Çok güzel!",
      
      modal_manual_title: "Hediye ekle",
      modal_manual_sub: "Listede olmayan bir hediye aldıysanız buradan ekleyin.",
      lbl_manual_gift_name: "Hediye adı",
      lbl_manual_buyer: "Adınız Soyadınız",
      lbl_phone_optional: "Telefon (opsiyonel)",
      lbl_anon_visible: "İsmim anonim görünsün",
      
      // Footer
      footer_text: "ile oluşturuldu",
      footer_create_list: "Liste oluştur",
      
      // Extra UI Actions
      act_comments: "💬 Yorumlar",
      act_reply: "Cevapla",
      act_edit: "Düzenle",
      act_delete: "Sil",
      act_save_edit: "Kaydet",
      act_cancel_edit: "İptal",
      act_reply_indicator: "kullanıcısına cevap veriliyor...",
      act_input_comment_placeholder: "Yorum yaz...",
      act_msg_comments_count: "Yorum",
      act_msg_comments_section_title: "Bir yorum yaz...",
      act_display_room_val: "Oda",
      act_display_hours_val: "Saatleri",
      act_url_copied_msg: "Kopyalandı ✓",
      act_url_copy_hint: "Kopyala",
      alert_file_size_error: "Dosya boyutu çok büyük! Maksimum limit 15MB'tır.",
      alert_server_error: "Dosya yüklenirken sunucu hatası oluştu.",
      alert_connection_error: "Yükleme sırasında bağlantı hatası oluştu."
    },
    en: {
      nav_brand_span: "baby",
      nav_login: "Login",
      nav_dashboard: "My Account",
      nav_logout: "Logout",
      nav_signup: "Sign Up",
      
      // Cover & Header
      badge_active: "● Active",
      badge_archived: "● Archived",
      header_loading: "Loading...",
      
      // Stats
      stat_guests: "Attending",
      stat_bought: "Gifts bought",
      stat_waiting: "Waiting",
      stat_percent: "Completed",
      
      // Pinned Info
      pinned_label: "📌 Quick Info",
      info_child_name: "Child Name",
      info_gender: "Gender",
      info_event_date: "Event Date",
      info_location: "Venue / Hospital",
      info_parents: "Parents",
      info_period: "Age Milestone",
      info_family_note: "Family Note",
      
      // Hospital
      hosp_title: "🏥 Hospital & Visitor Info",
      hosp_room: "Room Number",
      hosp_hours: "Visiting Hours",
      hosp_maps: "📍 Open on Map",
      
      // Message board
      sec_messages: "Guestbook messages",
      input_msg_placeholder: "Write your congratulations...",
      btn_send: "Send",
      msg_time_capsule_locked_title: "This Message is Locked as a Time Capsule! 🔒⏳",
      msg_time_capsule_locked_desc: "This message and uploaded media will remain hidden until our child turns 18.",
      msg_time_capsule_unlocked: "🔓 Time Capsule Unlocked!",
      msg_unlock_date: "Unlock Date",
      msg_reply: "replied",
      
      // Wishlist & Gifting Tabs
      tab_needs: "🎁 Wishlist",
      tab_gold: "🪙 Cash Gift Corner",
      lbl_bought_section: "Bought",
      lbl_open_section: "Not bought yet",
      gold_section_title: "Cash Gift Corner",
      gold_section_desc: "This section will be activated for guests very soon after our test launch! Thank you for your interest.",
      
      // Gifting details
      gift_status_bought: "bought this",
      gift_status_reserved: "reserved this",
      gift_status_group: "joined",
      gift_status_open: "Not bought yet",
      gift_reminder_bubble: "⏰ Please click \"I Bought It\" after purchasing.",
      gift_group_progress: "of",
      btn_group_join: "Join",
      btn_reserve: "I will buy this",
      btn_bought: "I Bought It! 🎉",
      
      // Manual Add
      manual_add_title: "Did you buy a gift not on the list?",
      manual_add_subtitle: "Add manually",
      btn_add: "Add",
      btn_cancel: "Cancel",
      btn_save: "Save",
      lbl_manual_input_title: "Enter the gift you bought:",
      input_manual_placeholder: "E.g., Baby stroller",
      lbl_category: "Category:",
      cat_toy: "Toys",
      cat_clothes: "Clothing",
      cat_bath: "Bath",
      cat_sleep: "Sleeping",
      cat_feed: "Feeding",
      cat_transport: "Strollers & Car Seats",
      cat_other: "Other",
      
      // Modals
      modal_close: "✕",
      modal_msg_title: "Congratulations",
      modal_msg_sub: "You are not logged in. You can enter your name and contact details to post a guestbook message.",
      modal_msg_sub_loggedin: "You are logged in. Your message will be posted under this account.",
      modal_active_session: "Active Session:",
      lbl_fullname: "Your Name",
      input_fullname_placeholder: "E.g., Jane Doe",
      lbl_contact: "Email or Phone",
      input_contact_placeholder: "jane@mail.com or phone number",
      lbl_your_message: "Your Message",
      input_your_message_placeholder: "Write your congratulations...",
      lbl_add_media: "🎥 Add Media (Video / Audio / Image - Max 15MB)",
      btn_select_file: "📁 Select File or Record Video",
      lbl_media_status_none: "No media selected (Max 15 sec congrats video)",
      lbl_media_status_loading: "Uploading...",
      lbl_media_status_success: "Upload Successful! 🎉",
      lbl_time_capsule: "⏳ Lock as 18th Birthday Time Capsule",
      lbl_time_capsule_desc: "This message and media will remain locked until the child's 18th birthday!",
      btn_msg_submit: "Send",
      
      modal_buy_title: "Get Gift",
      modal_buy_sub: "Please enter your details. You can create a guest account to manage your lists in the future!",
      modal_buy_sub_loggedin: "You are logged in. Confirm to reserve this gift quickly.",
      lbl_surprise_gift: "Surprise Gift 🎁 (Hide my name from parents)",
      btn_confirm: "Confirm",
      modal_success_title: "Wonderful!",
      modal_success_desc: "Gift successfully reserved.<br />Don't forget to let us know once you buy it!",
      modal_success_btn: "Done",
      
      modal_bought_title: "I Bought It! 🎉",
      modal_bought_sub: "Please confirm your name. You can optionally upload a photo or share a link.",
      lbl_buyer_verify: "Buyer Name (Your Name)",
      lbl_upload_photo_click: "Click here to upload a photo",
      lbl_or_share_link: "Or share product link (optional)",
      btn_skip: "Skip",
      btn_share: "Share",
      
      modal_comment_title: "Write comment",
      modal_comment_sub_loggedin: "You are logged in. Your comment will be published under this name.",
      lbl_comment: "Your Comment",
      input_comment_placeholder: "Where did you buy this? Beautiful!",
      
      modal_manual_title: "Add gift",
      modal_manual_sub: "If you bought a gift not listed, add it here.",
      lbl_manual_gift_name: "Gift name",
      lbl_manual_buyer: "Your Name",
      lbl_phone_optional: "Phone (optional)",
      lbl_anon_visible: "Show my name as anonymous",
      
      // Footer
      footer_text: "created with",
      footer_create_list: "Create registry",
      
      // Extra UI Actions
      act_comments: "💬 Comments",
      act_reply: "Reply",
      act_edit: "Edit",
      act_delete: "Delete",
      act_save_edit: "Save",
      act_cancel_edit: "Cancel",
      act_reply_indicator: "replying to user...",
      act_input_comment_placeholder: "Write a comment...",
      act_msg_comments_count: "Comment",
      act_msg_comments_section_title: "Write a reply...",
      act_display_room_val: "Room",
      act_display_hours_val: "Hours",
      act_url_copied_msg: "Copied ✓",
      act_url_copy_hint: "Copy",
      alert_file_size_error: "File is too large! Maximum limit is 15MB.",
      alert_server_error: "A server error occurred during upload.",
      alert_connection_error: "Connection error occurred during upload."
    },
    de: {
      nav_brand_span: "baby",
      nav_login: "Anmelden",
      nav_dashboard: "Mein Konto",
      nav_logout: "Abmelden",
      nav_signup: "Registrieren",
      
      // Cover & Header
      badge_active: "● Aktiv",
      badge_archived: "● Archiviert",
      header_loading: "Laden...",
      
      // Stats
      stat_guests: "Teilnehmer",
      stat_bought: "Geschenke gekauft",
      stat_waiting: "Wartend",
      stat_percent: "Abgeschlossen",
      
      // Pinned Info
      pinned_label: "📌 Wichtige Infos",
      info_child_name: "Name des Kindes",
      info_gender: "Geschlecht",
      info_event_date: "Veranstaltungsdatum",
      info_location: "Ort / Krankenhaus",
      info_parents: "Eltern",
      info_period: "Alter / Meilenstein",
      info_family_note: "Notiz der Familie",
      
      // Hospital
      hosp_title: "🏥 Krankenhaus- & Besucherinfos",
      hosp_room: "Zimmernummer",
      hosp_hours: "Besuchszeiten",
      hosp_maps: "📍 Auf Karte öffnen",
      
      // Message board
      sec_messages: "Gästebuch-Nachrichten",
      input_msg_placeholder: "Schreibe deine Glückwünsche...",
      btn_send: "Senden",
      msg_time_capsule_locked_title: "Diese Nachricht ist als Zeitkapsel gesperrt! 🔒⏳",
      msg_time_capsule_locked_desc: "Diese Nachricht und alle hochgeladenen Medien bleiben bis zum 18. Geburtstag unseres Kindes verborgen.",
      msg_time_capsule_unlocked: "🔓 Zeitkapsel geöffnet!",
      msg_unlock_date: "Öffnungsdatum",
      msg_reply: "antwortete",
      
      // Wishlist & Gifting Tabs
      tab_needs: "🎁 Wunschliste",
      tab_gold: "🪙 Geldgeschenke & SEPA",
      lbl_bought_section: "Erhalten",
      lbl_open_section: "Noch nicht erhalten",
      gold_section_title: "Geldgeschenke & SEPA IBAN",
      gold_section_desc: "Dieser Bereich wird bald nach unserem Teststart für Gäste freigeschaltet! Vielen Dank für Ihr Interesse.",
      
      // Gifting details
      gift_status_bought: "hat dies gekauft",
      gift_status_reserved: "hat dies reserviert",
      gift_status_group: "beigetreten",
      gift_status_open: "Noch offen",
      gift_reminder_bubble: "⏰ Bitte klicke nach dem Kauf auf \"Ich habe es gekauft\".",
      gift_group_progress: "von",
      btn_group_join: "Beitreten",
      btn_reserve: "Ich kaufe das",
      btn_bought: "Ich habe es gekauft! 🎉",
      
      // Manual Add
      manual_add_title: "Haben Sie ein Geschenk gekauft, das nicht auf der Liste steht?",
      manual_add_subtitle: "Manuell hinzufügen",
      btn_add: "Hinzufügen",
      btn_cancel: "Abbrechen",
      btn_save: "Speichern",
      lbl_manual_input_title: "Geben Sie das gekaufte Geschenk ein:",
      input_manual_placeholder: "Z.B. Kinderwagen",
      lbl_category: "Kategorie:",
      cat_toy: "Spielzeug",
      cat_clothes: "Kleidung",
      cat_bath: "Baden",
      cat_sleep: "Schlafen",
      cat_feed: "Füttern",
      cat_transport: "Kinderwagen & Sitze",
      cat_other: "Andere",
      
      // Modals
      modal_close: "✕",
      modal_msg_title: "Glückwünsche",
      modal_msg_sub: "Sie sind nicht eingeloggt. Sie können Ihren Namen und Ihre Kontaktdaten eingeben, um eine Gästebuch-Nachricht zu hinterlassen.",
      modal_msg_sub_loggedin: "Sie sind eingeloggt. Ihre Nachricht wird unter diesem Konto veröffentlicht.",
      modal_active_session: "Aktive Sitzung:",
      lbl_fullname: "Ihr Name",
      input_fullname_placeholder: "Z.B. Max Mustermann",
      lbl_contact: "E-Mail oder Telefon",
      input_contact_placeholder: "max@mail.de oder Telefonnummer",
      lbl_your_message: "Ihre Nachricht",
      input_your_message_placeholder: "Schreibe deine Glückwünsche...",
      lbl_add_media: "🎥 Medien hinzufügen (Video / Audio / Bild - Max 15MB)",
      btn_select_file: "📁 Datei auswählen oder Video aufnehmen",
      lbl_media_status_none: "Keine Medien ausgewählt (Max 15 Sek. Glückwunschvideo)",
      lbl_media_status_loading: "Wird hochgeladen...",
      lbl_media_status_success: "Upload erfolgreich! 🎉",
      lbl_time_capsule: "⏳ Als Zeitkapsel zum 18. Geburtstag sperren",
      lbl_time_capsule_desc: "Diese Nachricht und Medien bleiben bis zum 18. Geburtstag des Kindes gesperrt!",
      btn_msg_submit: "Senden",
      
      modal_buy_title: "Geschenk nehmen",
      modal_buy_sub: "Bitte geben Sie Ihre Daten ein. Sie können ein Gästekonto erstellen, um Ihre Listen in Zukunft zu verwalten!",
      modal_buy_sub_loggedin: "Sie sind eingeloggt. Bestätigen Sie, um dieses Geschenk schnell zu reservieren.",
      lbl_surprise_gift: "Überraschungsgeschenk 🎁 (Meinen Namen vor den Eltern verbergen)",
      btn_confirm: "Bestätigen",
      modal_success_title: "Wunderbar!",
      modal_success_desc: "Geschenk erfolgreich reserviert.<br />Vergessen Sie nicht, uns Bescheid zu geben, wenn Sie es gekauft haben!",
      modal_success_btn: "Fertig",
      
      modal_bought_title: "Ich habe es gekauft! 🎉",
      modal_bought_sub: "Bitte bestätigen Sie Ihren Namen. Sie können optional ein Foto hochladen oder einen Link teilen.",
      lbl_buyer_verify: "Käufername (Ihr Name)",
      lbl_upload_photo_click: "Klicken Sie hier, um ein Foto hochzuladen",
      lbl_or_share_link: "Oder Produktlink teilen (optional)",
      btn_skip: "Überspringen",
      btn_share: "Teilen",
      
      modal_comment_title: "Kommentar schreiben",
      modal_comment_sub_loggedin: "Sie sind eingeloggt. Ihr Kommentar wird unter diesem Namen veröffentlicht.",
      lbl_comment: "Ihr Kommentar",
      input_comment_placeholder: "Wo haben Sie das gekauft? Wunderschön!",
      
      modal_manual_title: "Geschenk hinzufügen",
      modal_manual_sub: "Wenn Sie ein nicht aufgeführtes Geschenk gekauft haben, fügen Sie es hier hinzu.",
      lbl_manual_gift_name: "Name des Geschenks",
      lbl_manual_buyer: "Ihr Name",
      lbl_phone_optional: "Telefon (optional)",
      lbl_anon_visible: "Namen als anonym anzeigen",
      
      // Footer
      footer_text: "erstellt mit",
      footer_create_list: "Wunschliste erstellen",
      
      // Extra UI Actions
      act_comments: "💬 Kommentare",
      act_reply: "Antworten",
      act_edit: "Bearbeiten",
      act_delete: "Löschen",
      act_save_edit: "Speichern",
      act_cancel_edit: "Abbrechen",
      act_reply_indicator: "Antwort an Benutzer...",
      act_input_comment_placeholder: "Schreibe einen Kommentar...",
      act_msg_comments_count: "Kommentar",
      act_msg_comments_section_title: "Schreibe eine Antwort...",
      act_display_room_val: "Zimmer",
      act_display_hours_val: "Zeiten",
      act_url_copied_msg: "Kopiert ✓",
      act_url_copy_hint: "Kopieren",
      alert_file_size_error: "Datei ist zu groß! Das maximale Limit beträgt 15MB.",
      alert_server_error: "Beim Hochladen ist ein Serverfehler aufgetreten.",
      alert_connection_error: "Beim Hochladen ist ein Verbindungsfehler aufgetreten."
    }
  };

  function translatePage(lang) {
    const selectedLang = translations[lang] ? lang : "tr";
    const dict = translations[selectedLang];
    
    document.documentElement.lang = selectedLang;
    localStorage.setItem("preferred_language", selectedLang);

    // Translate all elements with data-i18n attribute
    const elements = document.querySelectorAll("[data-i18n]");
    elements.forEach(el => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) {
        if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
          el.setAttribute("placeholder", dict[key]);
        } else {
          el.innerHTML = dict[key];
        }
      }
    });

    // Translate all custom placeholder overrides that might not use standard attributes
    const placeholders = document.querySelectorAll("[data-i18n-placeholder]");
    placeholders.forEach(el => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (dict[key]) {
        el.setAttribute("placeholder", dict[key]);
      }
    });

    // Update Language Dropdown Selector UI state
    const flagMap = { tr: "🇹🇷", en: "🇬🇧", de: "🇩🇪" };
    const nameMap = { tr: "TR", en: "EN", de: "DE" };
    
    const currentFlagEl = document.getElementById("currentFlag");
    const currentLangNameEl = document.getElementById("currentLangName");
    
    if (currentFlagEl) currentFlagEl.textContent = flagMap[selectedLang];
    if (currentLangNameEl) currentLangNameEl.textContent = nameMap[selectedLang];
    
    const options = document.querySelectorAll(".lang-option");
    options.forEach(opt => {
      if (opt.getAttribute("data-lang") === selectedLang) {
        opt.classList.add("active");
      } else {
        opt.classList.remove("active");
      }
    });

    // Notify other components (like profil.js) that language has changed dynamically
    const event = new CustomEvent("languageChanged", { detail: { lang: selectedLang, dict: dict } });
    document.dispatchEvent(event);
  }

  // Export to window scope
  window.translations = translations;
  window.translatePage = translatePage;
  
  // Set default language on load based on saved preference or browser
  window.addEventListener("DOMContentLoaded", () => {
    let savedLang = localStorage.getItem("preferred_language");
    if (!savedLang) {
      const browserLang = navigator.language || navigator.userLanguage || "tr";
      savedLang = browserLang.startsWith("de") ? "de" : browserLang.startsWith("en") ? "en" : "tr";
    }
    
    // If URL has path de/en, override localstorage
    const pathParts = window.location.pathname.split("/").filter(p => p);
    if (pathParts[0] === "de" || pathParts[0] === "en" || pathParts[0] === "tr") {
      savedLang = pathParts[0];
    }
    
    translatePage(savedLang);

    // Interactive language dropdown logic
    const langBtn = document.getElementById("langBtn");
    const langDropdown = document.getElementById("langDropdown");
    const selector = document.querySelector(".lang-selector");
    
    if (langBtn && langDropdown) {
      langBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = langDropdown.classList.toggle("open");
        if (selector) selector.classList.toggle("open", isOpen);
        langBtn.setAttribute("aria-expanded", isOpen);
      });
      
      document.addEventListener("click", () => {
        langDropdown.classList.remove("open");
        if (selector) selector.classList.remove("open");
        langBtn.setAttribute("aria-expanded", "false");
      });
      
      const options = langDropdown.querySelectorAll(".lang-option");
      options.forEach(opt => {
        opt.addEventListener("click", () => {
          const newLang = opt.getAttribute("data-lang");
          translatePage(newLang);
        });
      });
    }
  });
})();
