(function() {
  const translations = {
    tr: {
      invite_label: "Davet linkiniz mi var?",
      invite_ph: "Linki buraya yapıştırın",
      gate_title: "Bu liste yalnızca davetlilere açık",
      gate_text: "Ailenin size gönderdiği davet linkine dokunun. Linkiniz yoksa aileden isteyin ya da size verilen kodu yazın.",
      gate_code_label: "Davetli kodu",
      gate_open: "Listeyi aç",
      gate_wrong: "Bu kod geçerli değil. Aileden güncel davet linkini isteyin.",
      gate_offline: "Bağlantı kurulamadı. Lütfen tekrar deneyin.",
      gate_closed_title: "Bu davet linki artık geçerli değil",
      gate_closed_text: "Aile linki yenilemiş olabilir. Lütfen onlardan yeni davet linkini isteyin.",
      dash_protected: "Korumalı: yalnızca davet linkinizi alanlar görebilir.",
      dash_code: "Davetli kodu:",
      dash_unprotected: "Bu liste henüz korumalı değil: linki bilen herkes açabilir.",
      dash_renew: "Linki yenile",
      dash_protect: "Korumaya al",
      dash_rename: "Görünen adı değiştir",
      dash_change_failed: "İşlem yapılamadı. Lütfen tekrar deneyin.",
      dash_renew_confirm: "Eski link hemen kapanır ve kimse onunla listeyi açamaz. Misafirlerinize yeni linki göndermeniz gerekir. Devam edilsin mi?",
      dash_renewed: "Yeni linkiniz hazır. WhatsApp'ta Paylaş düğmesiyle misafirlerinize gönderebilirsiniz.",
      dash_rename_prompt: "Listede hangi ad görünsün? Minik Prenses gibi bir takma ad da yazabilirsiniz.",
      dash_rename_note: "Ad değişti. Aile notunuzda eski ad hâlâ geçiyor, davetliler onu görebilir.",
      co_nickname_hint: "Gerçek adını yazmanız gerekmez, \"Minik Prenses\" gibi bir takma ad da olur.",
      promise_title: "Çocuğunuzun bilgileri yabancılara kapalı",
      promise_1: "Listenizi yalnızca davet linkinizi ya da kodunuzu alanlar ve Aile Çemberinizdeki kişiler açabilir. Diğerleri çocuğunuzun adını, tarihi ve yeri göremez.",
      promise_2: "Listeniz Google'a kapalıdır, sitemizdeki aramada çıkmaz. WhatsApp'taki link önizlemesinde çocuğunuzun adı yazmaz.",
      promise_3: "Link istemediğiniz birine ulaşırsa yenileyebilirsiniz. Eski link hemen kapanır.",
      // Şikâyet, engelleme ve hesap
      act_report: "Şikâyet et",
      act_report_photo: "Fotoğrafı şikâyet et",
      act_block: "Kişiyi engelle",
      report_title: "Şikâyet et",
      report_sub: "Bu içerik sizin için hemen gizlenir, biz de inceleriz. Yazan kişi şikâyet ettiğinizi görmez.",
      report_reason: "Neden",
      report_offensive: "Hakaret veya küfür",
      report_inappropriate: "Uygunsuz görsel veya içerik",
      report_spam: "Reklam veya spam",
      report_other: "Diğer",
      report_submit: "Şikâyeti gönder",
      report_thanks: "Şikâyetiniz bize ulaştı. Bu içeriği artık görmeyeceksiniz.",
      block_confirm: "{name} adlı kişiyi engellemek istiyor musunuz? Yazdıklarını artık görmezsiniz. Liste sizinse bu kişi listenize yazamaz ve yazdıkları kimseye görünmez.",
      block_login: "Birini engellemek için önce giriş yapmanız gerekiyor.",
      moderation_failed: "İşlem yapılamadı. Lütfen tekrar deneyin.",
      dash_tab_account: "Hesap",
      acc_info_title: "Hesap bilgileri",
      acc_blocks_title: "Engellediğim kişiler",
      acc_blocks_empty: "Kimseyi engellemediniz.",
      acc_unblock: "Engeli kaldır",
      acc_delete_title: "Hesabı sil",
      acc_delete_sub: "Hesabınız, listeleriniz, çocuğunuzun bilgileri, yazdığınız mesajlar ve yüklediğiniz dosyalar kalıcı olarak silinir. Bu işlem geri alınamaz. Mesajlarınızın altına yazılan cevaplar da silinir.",
      acc_delete_gifts: "Başkalarının listelerinde seçtiğiniz hediyeler seçilmiş kalır, ama adınız ve iletişim bilginiz kaldırılır. Giriş yapmadan veya iletişim formundan yazdıklarınız ve eski grup hediyelerindeki adınız hesabınıza bağlı olmadığı için kalabilir. Bunlar için info@gozbebegim.com adresine yazın.",
      acc_delete_btn: "Hesabımı sil",
      acc_delete_word: "SİL",
      acc_delete_type: "Onaylamak için {word} yazın",
      acc_delete_final: "Kalıcı olarak sil",
      acc_delete_done: "Hesabınız silindi",
      acc_delete_home: "Ana sayfaya dön",
      acc_delete_failed: "Hesap silinemedi. Lütfen tekrar deneyin.",
      acc_open: "Hesap ayarları",

      nav_brand_span: "bebeğim",
      nav_login: "Giriş yap",
      nav_dashboard: "Hesabım",
      nav_logout: "Çıkış Yap",
      nav_samples: "Örnek listeler",
      dash_hello: "Hoş geldin, {name}",
      nav_signup: "Kayıt Ol",
      
      // Ticker
      ticker_text: "💝 Bebeğinizin hediye listesini 1 dakikada ücretsiz oluşturun, WhatsApp'ta paylaşın — aynı hediye iki kez alınmasın!",

      // Landing Hero
      hero_badge: "Türkiye'nin ilk çocuk hediye listesi platformu",
      hero_title: "Aynı hediyeyi<br /><span class=\"accent\">5 kişi almadan</span><br />önce biz buradayız",
      hero_sub: "Doğum, yaş günü, sünnet ve mezuniyette ihtiyaç listenizi oluşturun, WhatsApp'ta paylaşın. Sevdikleriniz neyin alındığını anlık görsün.",
      hero_btn_create: "Ücretsiz liste oluştur →",
      hero_btn_how: "Nasıl çalışır?",
      social_proof_text: "Tamamen ücretsiz · Kredi kartı gerekmez · Misafirler üye olmadan katılır",

      // Landing Mock Phone
      phone_title: "Zeynep'in Doğumu",
      phone_meta: "İstanbul · 14 Şubat 2027",
      phone_live_preview_link: "Canlı örneği incele →",
      demo_picked_by: "Örnek: Siz seçtiniz ✓",
      demo_undo: "Geri al",
      phone_stat_guests: "Katılan",
      phone_stat_bought: "Alındı",
      phone_stat_completed: "Tamam",
      mock_gift_1_name: "Bebek arabası",
      mock_gift_1_by: "Fatma Teyze aldı",
      mock_gift_2_name: "Uyku tulumu ×3",
      mock_gift_2_by: "Selin K. aldı",
      mock_gift_3_name: "Mama sandalyesi",
      mock_gift_3_by: "Henüz alınmadı",
      mock_gift_4_name: "Küvet seti",
      mock_gift_4_by: "Henüz alınmadı",
      mock_gift_action_buy: "Al",

      // Landing Trust Bar
      trust_secret_list: "Gizli liste seçeneği",
      trust_share_whatsapp: "WhatsApp ile paylaş",
      trust_group_gifting: "Grup hediye desteği",
      trust_photo_memories: "Fotoğraflı anılar",
      trust_fully_free: "Tamamen ücretsiz",

      // Landing Compare
      compare_label: "Neden gözbebeğim?",
      compare_title: "Tanıdık bir senaryo",
      compare_tag_before: "Önceden",
      compare_before_li1: "5 kişi aynı pike takımını getiriyor",
      compare_before_li2: "\"Ne alsak?\" sorusuyla telefon şarjı bitiyor",
      compare_before_li3: "Gerçekten lazım olan şeyler alınmıyor",
      compare_before_li4: "Para çöpe gidiyor, ev yer kaplıyor",
      compare_tag_after: "gözbebeğim ile",
      compare_after_li1: "Herkes farklı bir hediye alıyor",
      compare_after_li2: "WhatsApp'ta link paylaşmak yeterli",
      compare_after_li3: "İhtiyaç listesi eksiksiz tamamlanıyor",
      compare_after_li4: "Herkes mutlu, hiçbir şey çakışmıyor",

      // Landing Categories
      cat_label: "Organizasyon tipleri",
      cat_title: "Her özel gün için bir liste",
      cat_name_birth: "Doğum",
      cat_desc_birth: "Yeni bebeğiniz için ihtiyaç listesi oluşturun",
      cat_name_birthday: "Yaş Günü",
      cat_desc_birthday: "Her yıl tekrar eden özel günü organize edin",
      cat_name_circumcision: "Sünnet",
      cat_desc_circumcision: "Minik kahramanın büyük günü için liste",
      cat_name_graduation: "Mezuniyet",
      cat_desc_graduation: "İlkokul ve ortaokul mezuniyeti kutlaması",

      // Landing How
      how_label: "Basit ve hızlı",
      how_title: "3 adımda hazır",
      how_step_1_title: "Liste oluştur",
      how_step_1_desc: "Organizasyon tipini seçin. Şablon ihtiyaç listesi otomatik gelir; istediğinizi ekleyin, çıkarın — dakikalar içinde hazır.",
      how_step_2_title: "WhatsApp'ta paylaş",
      how_step_2_desc: "Tek bir link oluşur. Aile grubuna atın; herkes listeyi görür, neyin alındığını anlık takip eder.",
      how_step_3_title: "Çakışma olmaz",
      how_step_3_desc: "Herkes ne alacağını seçer, listede görünür. Aynı hediyeyi iki kişi almaz; fotoğrafını paylaşarak anı bırakır.",

      // Landing Showcase
      showcase_label: "Canlı Önizleme",
      showcase_title: "Gerçek bir listenin nasıl göründüğünü inceleyin",
      showcase_desc: "Üye olmadan önce örnek aile listelerimize göz atın; hediye seçimi, hastane bilgileri ve 18 yıllık zaman kapsülü deneyimini canlı görün.",
      showcase_sample_1_title: "Zeynep'in Doğum Listesi",
      showcase_sample_1_sub: "İstanbul · Acıbadem Maslak · Zaman Kapsülü Aktif",
      showcase_sample_2_title: "Efe'nin 1 Yaş Günü Listesi",
      showcase_sample_2_sub: "Ankara · Yaşa Özel Oyuncak & İhtiyaçlar",
      showcase_sample_3_title: "Kaan'ın Sünnet Töreni",
      showcase_sample_3_sub: "İzmir · Tebrik Panosu & Hediye Takibi",
      showcase_btn_view: "Listeyi Gör →",

      // Landing Premium Features
      premium_label: "Benzersiz Teknolojiler",
      premium_title: "Sıradan Hediye Listelerinin Ötesinde",
      premium_badge_new: "YENİ",
      premium_badge_ai: "HEDİYE FİKRİ",
      premium_badge_memories: "ANILAR SOLMASIN",
      premium_badge_soon: "YAKINDA",
      premium_badge_family: "TÜM AİLE BİR ARADA",
      premium_badge_hospital: "HASTANE MODÜLÜ",
      feat_surprise_title: "Gelişmiş Sürpriz Modu",
      feat_surprise_desc: "Anne listede hediyenin sadece \"alındı\" olduğunu görür. Kimin aldığını ve ne not yazdığını hediye açılış gününe kadar göremez. Gizem ve heyecan son ana kadar korunur!",
      feat_ai_title: "Hediye Asistanı",
      feat_ai_desc: "Çocuğunuzun yaşına, ilgi alanlarına ve belirlediğiniz bütçeye göre en uygun hediye önerilerini saniyeler içinde Trendyol/Amazon linkleri ile üretin ve tek tıkla listenize ekleyin.",
      feat_capsule_title: "18 Yıllık Zaman Kapsülü",
      feat_capsule_desc: "Akraba ve dostlarınız tebrik mesajlarını, video ve ses kayıtlarını 18 yıl sonrasına kilitleyebilir. Dijital mektuplar çocuk 18 yaşına bastığı gün törenle açılır!",
      feat_family_title: "Akrabalık Aile Çemberi",
      feat_family_desc: "WhatsApp davet kodlarıyla dede, teyze, amca ve kuzenleri ortak çembere davet edin. Tüm özel günler için ortak doğum günü takvimine ve ortak hediye havuzuna erişin.",
      feat_hosp_title: "Ziyaretçi & Konum Bilgileri",
      feat_hosp_desc: "Doğum veya hastane ziyaretlerinde oda numarası, ziyaret saatleri ve yol haritası (Google Haritalar) gibi detayları tek ekranda misafirlerinize şıkça sunun.",

      // Landing Testimonials
      guest_title: "Misafirleriniz için de kolay",
      guest_1_title: "Linki açar",
      guest_1_desc: "Uygulama indirmez, şifre belirlemez. WhatsApp'taki linke dokunması yeter.",
      guest_2_title: "Hediyesini seçer",
      guest_2_desc: "Seçtiği hediye listede ayrılmış görünür, başkası aynısını almaz.",
      guest_3_title: "Tebrik mesajı bırakır",
      guest_3_desc: "İyi dilekleri aynı sayfada kalır, siz de dilediğiniz zaman okursunuz.",

      // Landing FAQ
      faq_label: "Sık sorulanlar",
      faq_title: "Merak edilenler",
      faq_q1: "Ücretli mi?",
      faq_a1: "Hayır. Liste oluşturmak ve paylaşmak tamamen ücretsizdir; kredi kartı gerekmez.",
      faq_q2: "Misafirler hesap açmak zorunda mı?",
      faq_a2: "Hayır. Paylaştığınız link üzerinden liste görülür; misafirler hediye seçebilir.",
      faq_q3: "Gizli liste nedir?",
      faq_a3: "Listeyi yalnızca linki olan kişiler görür; arama motorlarında listelenmez.",
      faq_q4: "Grup hediye nasıl çalışır?",
      faq_a4: "Birden fazla kişi aynı hediyeye katılabilir; hedeflenen kişi sayısına ulaşınca hediye alınmış sayılır.",

      // Landing CTA
      cta_header: "Hemen başlayın, ücretsiz",
      cta_desc: "Dakikalar içinde listenizi oluşturun ve WhatsApp'ta paylaşın.",
      cta_btn: "Ücretsiz Liste Oluştur →",

      // Signup & Auth Extra Keys
      signup_label_user: "E-posta veya Telefon Numaranız",
      signup_placeholder_user: "ayse@demir.com veya 0555 123 4567",
      signup_label_password: "Şifreniz",
      signup_placeholder_password: "••••••••",
      signup_btn_loading: "Hesap oluşturuluyor...",
      signup_alert_success_inline: "Hesabınız oluşturuldu! İlk hediye listenizi hazırlama ekranına geçiyorsunuz...",
      pw_show: "Göster",
      pw_hide: "Gizle",

      // Profile & Dashboard Extra Keys
      btn_share_whatsapp: "WhatsApp'ta Paylaş",
      filter_all: "Tümü",
      filter_available: "Alınabilirler",
      btn_bought_now_photo: "Şimdi Aldım & Fotoğraf/Link Ekle",
      viral_cta_title: "Çocuğunuzun özel günü mü yaklaşıyor?",
      viral_cta_desc: "Siz de 1 dakikada ücretsiz hediye listesi ve 18 yıllık dijital zaman kapsülü oluşturun.",
      viral_cta_btn: "Ücretsiz Liste Oluştur →",
      footer_created_with: "ile oluşturuldu",
      footer_create_list_link: "Liste oluştur",
      taki_phone_placeholder: "Telefon veya E-posta",

      // Create Organization Page
      co_back: "Geri dön",
      co_title: "Yeni Organizasyon Başlat",
      co_sub: "Hediye listeniz dakikalar içinde hazır olacak ve WhatsApp'ta paylaşabileceksiniz.",
      co_cat_label: "Organizasyon Kategorisi",
      co_child_label: "Çocuk Bilgisi",
      co_child_hint: "Bir çocuk seçin veya yeni bir çocuk ekleyin (Tam doğum tarihi gerekmez):",
      co_child_new: "+ Yeni Çocuk Ekle",
      co_child_name_ph: "Çocuğun Adı (örn: Zeynep)",
      co_child_gender_unknown: "Cinsiyet seçin",
      co_child_gender_girl: "Kız",
      co_child_gender_boy: "Erkek",
      co_child_age_ph: "Çocuğun Yaşı (örn: 13)",
      co_date_label: "Tahmini / Tören Tarihi",
      co_city_label: "Şehir",
      co_hospital_label: "Hastane veya Tören Salonu (İsteğe bağlı)",
      co_hospital_ph: "Örn: Acıbadem Maslak Hastanesi veya Tören Salonu",
      co_visit_toggle: "Ziyaretçi & Oda Detayları (İsteğe Bağlı)",
      co_visit_hint: "Yukarıda girdiğiniz hastane/mekan için oda numarası, ziyaret saatleri ve Google Harita konumunu ekleyin.",
      co_room_label: "Oda Numarası",
      co_hours_label: "Ziyaret Saatleri",
      co_maps_label: "Google Harita Konumu Linki (Maps URL)",
      co_notes_label: "Misafirlere Özel Aile Notu (İsteğe bağlı)",
      co_notes_ph: "Örn: Aynı hediyeden iki tane alınmaması için ihtiyaç listemizi burada topladık...",
      co_submit_btn: "Listeyi Otomatik Oluştur →",
      co_submitting: "Oluşturuluyor...",

      // Landing Footer Links
      footer_home: "Ana sayfa",
      footer_about: "Hakkımızda",
      footer_contact: "İletişim",
      footer_privacy: "Gizlilik Politikası",
      footer_terms: "Kullanım Koşulları",
      footer_login: "Giriş Yap",
      footer_signup: "Hesap Oluştur",
      footer_rights: "© 2026 gözbebeğim.com — Tüm hakları saklıdır.",

      // Landing Inline Search Results translations

      // Auth Pages (Login / Signup / Forgot Password)
      login_subtitle: "Giriş yapın ve çocuklarınızın hediye listelerini yönetin.",
      login_label_user: "E-posta veya Telefon Numaranız",
      login_placeholder_user: "ayse@demir.com veya 0555 123 4567",
      login_label_password: "Şifreniz",
      login_placeholder_password: "••••••••",
      login_link_forgot: "Şifremi Unuttum",
      login_btn_submit: "Giriş Yap",
      login_switch_text: "Henüz bir hesabınız yok mu? <a href=\"/signup\">Kayıt Ol</a>",
      login_err_failed: "Giriş başarısız.",
      login_err_connection: "Bağlantı hatası oluştu.",

      signup_subtitle: "Çocuğunuzun özel günleri için hediye listeleri oluşturmaya başlayın.",
      signup_label_first_name: "Adınız",
      signup_placeholder_first_name: "Ayşe",
      signup_label_last_name: "Soyadınız",
      signup_placeholder_last_name: "Demir",
      signup_btn_submit: "Hesap Oluştur",
      signup_switch_text: "Zaten bir hesabınız var mı? <a href=\"/login\">Giriş Yap</a>",
      signup_alert_success: "Tebrikler! Hesabınız başarıyla oluşturuldu.\nPanonuza yönlendiriliyorsunuz...",
      signup_err_empty: "Kaydolmak için e-posta adresi veya telefon numaranızı girmelisiniz.",
      signup_err_generic: "Bir hata oluştu.",
      signup_err_connection: "Bağlantı hatası oluştu.",

      forgot_subtitle_step1: "Şifrenizi sıfırlamak için hesabınıza kayıtlı e-posta adresinizi veya telefon numaranızı girin.",
      forgot_btn_send_code: "Sıfırlama Kodu Gönder",
      forgot_subtitle_step2: "İletişim adresinize gönderilen 6 haneli sıfırlama kodunu ve yeni şifrenizi girin.",
      forgot_label_reset_code: "Şifre Sıfırlama Kodu",
      forgot_placeholder_reset_code: "123456",
      forgot_label_new_password: "Yeni Şifreniz",
      forgot_btn_update: "Şifremi Güncelle",
      forgot_switch_text: "Giriş Sayfasına Dön",
      forgot_err_enter_user: "Lütfen e-posta veya telefon numaranızı girin.",
      forgot_alert_code_created: "Şifre sıfırlama kodunuz oluşturuldu!\nSimüle edilen kodu bir sonraki ekranda görebilirsiniz.",
      forgot_err_request_failed: "İstek başarısız oldu.",
      forgot_err_connection: "Bağlantı hatası oluştu.",
      forgot_err_fill_all: "Lütfen tüm alanları doldurun.",
      forgot_alert_success: "Şifreniz başarıyla güncellendi!\nYeni şifrenizle giriş sayfasına yönlendiriliyorsunuz.",
      forgot_err_update_failed: "Şifre güncellenemedi.",

      // Dashboard Page
      dashboard_welcome: "Yönetim Paneli",
      dashboard_btn_create: "Yeni Organizasyon",
      dash_tab_lists: "Listelerim",
      dash_tab_chest: "Takı Sandığı",
      dash_tab_ai: "Hediye Asistanı",
      dash_tab_circles: "Aile Çemberim",
      dash_tab_catcher: "Müşteri Bulucu",
      dash_search_title: "Davet Linkini Aç",
      dash_search_subtitle: "Sana gönderilen davet linkini yapıştır, liste açılsın. Listeler yalnızca linkle bulunur.",
      dash_search_placeholder: "https://gozbebegim.com/...",
      dash_search_open: "Aç",
      dash_search_invalid: "Bu link bir davet listesine ait görünmüyor. Lütfen sana gönderilen linkin tamamını yapıştır.",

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
      pinned_label: "Sabit bilgiler",
      info_child_name: "Çocuk Adı",
      info_gender: "Cinsiyet",
      info_event_date: "Etkinlik Tarihi",
      info_location: "Yer / Hastane",
      info_parents: "Anne / Baba",
      info_period: "Dönem",
      info_family_note: "Aileden Not",
      
      // Hospital
      hosp_title: "Ziyaretçi & Hastane Bilgileri",
      hosp_room: "Oda Numarası",
      hosp_hours: "Ziyaret Saatleri",
      hosp_maps: "Haritada Aç",
      
      // Message board
      sec_messages: "Genel mesajlar",
      input_msg_placeholder: "Tebrik mesajınızı yazın...",
      btn_send: "Gönder",
      msg_time_capsule_locked_title: "Bu Mesaj Zaman Kapsülü Olarak Kilitlenmiştir!",
      msg_time_capsule_locked_desc: "Çocuğumuz 18 yaşına gelene kadar bu mesaj ve yüklenen tüm medyalar gizli kalacaktır.",
      msg_time_capsule_unlocked: "Zaman Kapsülü Açıldı!",
      msg_unlock_date: "Açılış Tarihi",
      msg_reply: "cevapladı",
      
      // Wishlist & Gifting Tabs
      tab_needs: "İhtiyaç Listesi",
      tab_gold: "Altın & EFT Takı Köşesi",
      lbl_bought_section: "Alınanlar",
      lbl_open_section: "Henüz alınmayanlar",
      gold_section_title: "Altın & EFT Takı Köşesi",
      gold_section_desc: "Bu bölüm test yayını sonrasında, çok yakında misafirlerinize aktif edilecektir! İlginiz için teşekkür ederiz.",
      
      // Gifting details
      gift_status_bought: "aldı",
      gift_status_reserved: "rezerve etti",
      gift_status_group: "katıldı",
      gift_status_open: "Henüz alınmadı",
      gift_reminder_bubble: "Satın aldıktan sonra lütfen \"Aldım\" butonuna basın.",
      gift_group_progress: "kişiden",
      btn_group_join: "Katıl",
      btn_reserve: "Bunu ben alacağım",
      btn_bought: "Aldım!",
      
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
      lbl_add_media: "Medya Ekle (Video / Ses / Fotoğraf - Maks 15MB)",
      btn_select_file: "Dosya Seç veya Video Çek",
      lbl_media_status_none: "Medya seçilmedi (Maks 15 sn tebrik videosu)",
      lbl_media_status_loading: "Yükleniyor...",
      lbl_media_status_success: "Yükleme Başarılı!",
      lbl_media_status_ready: "Hazır, mesajınızla birlikte yüklenecek.",
      lbl_time_capsule: "18 Yaş Zaman Kapsülü Yap",
      lbl_time_capsule_desc: "Bu mesaj ve video, çocuğun 18. yaş gününe kadar kilitli kalır, o gün açılır!",
      btn_msg_submit: "Gönder",
      
      modal_buy_title: "Hediye al",
      modal_buy_sub: "Lütfen bilgilerinizi girin. Platformumuzda misafir hesabı oluşturarak gelecekte kendi listelerinizi yönetebilirsiniz!",
      modal_buy_sub_loggedin: "Hesabınız açık, onaylayarak bu hediyeyi hızlıca üzerinize rezerve edebilirsiniz.",
      lbl_surprise_gift: "Sürpriz Hediye (İsmimi ebeveynden gizle)",
      btn_confirm: "Onaylıyorum",
      modal_success_title: "Harika!",
      modal_success_desc: "Hediye listede rezerve edildi.<br />Aldığınızda bizi haberdar etmeyi unutmayın!",
      modal_success_btn: "Tamam",
      
      modal_bought_title: "Aldım!",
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
      act_comments: "Yorumlar",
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
      alert_connection_error: "Yükleme sırasında bağlantı hatası oluştu.",
      
      // Dynamic Dashboard & Profile UI Elements
      dash_registry_title_template: "{name}'in {type} Listesi",
      dash_copy_whatsapp: "WhatsApp Linkini Kopyala",
      dash_view_page: "Sayfayı Gör",
      dash_copied: "Kopyalandı! ✓",
      dash_empty_p: "Henüz aktif bir hediye listesi/organizasyon oluşturmadınız.",
      dash_empty_btn: "İlk Listeni Oluştur",
      status_done: "Alındı",
      status_reserved: "Alınacak",
      status_open: "Alınabilir",
      status_group: "Grup Hediyesi",
      preview_locked_msg: "Geleceğe Kilitli Mektup",
      gift_status_anon: "Anonim",
      gift_status_reserved_action: "rezerve etti",
      gift_status_bought_action: "aldı",
      gift_status_open_action: "Henüz alınmadı",
      gift_group_of: "kişiden",
      gift_group_joined: "katıldı",
      info_period_birthday: "Kaçıncı Yaş Günü?",
      info_period_circumcision: "Sünnet Yaşı",
      info_period_birth: "Dönem",
      info_period_graduation: "Dönem",
      info_val_age: "Yaş",
      info_val_newborn: "Yeni Doğan",
      
      // Dynamic Profile Details Additional Keys
      gift_inspect_product: "Ürünü İncele",
      txt_replied: "cevapladı",
      txt_no_comments: "Henüz yorum yapılmamış. İlk yorumu siz yazın!",
      txt_reminder_please_click: 'Lütfen satın aldıktan sonra yandaki "Aldım!" butonuna basın.',
      btn_i_bought_it: "Aldım!",
      btn_release_gift: "Vazgeç",
      txt_release_confirm: "Bu hediyenin rezervasyonu kaldırılsın mı? Hediye yeniden herkese açılır.",
      btn_join: "Katıl",
      btn_reserve_it: "Bunu ben alacağım",
      txt_just_now: "şimdi",
      txt_locked_title: "Bu Mesaj Zaman Kapsülü Olarak Kilitlenmiştir!",
      txt_locked_desc: "Çocuğumuz 18 yaşına gelene kadar bu mesaj ve yüklenen tüm medyalar gizli kalacaktır.",
      txt_unlock_date: "Açılış Tarihi",
      txt_unlocked_status: "Zaman Kapsülü Açıldı!",

      // About Us Page
      about_title: "Hakkımızda",
      about_hero_sub: "Çocuklarımızın en mutlu günlerini, ömür boyu saklanacak dijital anılarla süslüyoruz.",
      about_sec1_title: "Biz Kimiz?",
      about_sec1_p: "<strong>gözbebeğim.com</strong>, ebeveynlerin bebek bekleyişi (baby shower), doğum, yaş günü, sünnet ve mezuniyet gibi çocuklarının hayatındaki en kıymetli dönüm noktalarını sevdikleriyle birlikte en heyecanlı, akıcı ve organize şekilde kutlamalarını sağlamak amacıyla hayata geçirilmiş modern bir <strong>sosyal baby registry ve aile dijital anı</strong> platformudur.",
      about_highlight: "Amacımız, çocukların en özel anlarında duyulan heyecanı ve sevgiyi dijital dünyanın sınırlarını aşan, pürüzsüz ve samimi bir deneyime dönüştürmektir.",
      about_sec2_title: "Neden Varız?",
      about_sec2_p1: "Geleneksel bebek ve çocuk kutlamalarında karşılaşılan en büyük zorluklar; hediye alımlarında mükerrerlik yaşanması (aynı oyuncağın veya kıyafetin birden fazla kez alınması), beden ve ihtiyaç karmaşası ve sevdiklerimizin uzakta olması sebebiyle bu heyecana tam olarak katılamamasıdır.",
      about_sec2_p2: "Gözbebeğim olarak bu zorlukları ortadan kaldıran çözümler üretiyoruz:",
      about_li1: "<strong>Akıllı Hediye Listeleri:</strong> Ebeveynler çocuklarının tam ihtiyaçlarını (kategori, marka, hatta ürün linkiyle) tek bir sayfada listeler. Misafirler kimin neyi aldığını sürpriz modunda (ebeveynden gizli) görerek mükerrer alımları engeller.",
      about_li2: "<strong>Dijital Anı Duvarı ve Zaman Kapsülü:</strong> Misafirler yalnızca hediye göndermekle kalmaz; çocuklara özel sesli mesaj, tebrik videosu veya anı fotoğrafları bırakabilirler. Dilerlerse bu mesajları 18 Yaş Zaman Kapsülü seçeneğiyle kilitleyebilir, çocuğun reşit olduğu gün açılmasını sağlayabilirler.",
      about_sec3_title: "Vizyon ve Değerlerimiz",
      about_sec3_p1: "Biz, her çocuğun büyüme yolculuğunun eşsiz bir hikaye olduğuna inanıyoruz. Teknolojinin soğuk yüzünü bir kenara bırakarak, sevginin ve topluluk bağlarının gücünü modern arayüzler ve kusursuz bir kullanıcı deneyimi ile birleştiriyoruz.",
      about_sec3_p2: "Platformumuzda paylaşılan tüm veriler, çocuklarınızın fotoğrafları ve sevdiklerinizin mesajları, en yüksek siber güvenlik standartlarında ve veri koruma ilkelerimiz doğrultusunda güvenle saklanmaktadır.",
      about_sec3_p3: "Gözbebeğim ailesi olarak, bu mutlu yolculuğunuzun bir parçası olmaktan gurur duyuyoruz.",

      // Contact Page
      contact_title: "Bizimle İletişime Geçin",
      contact_hero_sub: "Önerileriniz, destek talepleriniz veya iş birlikleriniz için yanınızdayız.",
      contact_box_email: "E-posta Adresimiz",
      contact_box_hours: "Çalışma Saatlerimiz",
      contact_box_hours_val: "Hafta içi: 09:00 - 18:00<br>Hafta sonu: 10:00 - 16:00",
      contact_box_support: "Teknik Destek",
      contact_box_support_val: "Platformla ilgili tüm teknik sorunlarınızı sağdaki formu doldurarak veya doğrudan mail üzerinden bize iletebilirsiniz. En geç 24 saat içinde geri dönüş sağlıyoruz.",
      contact_label_name: "Adınız Soyadınız",
      contact_placeholder_name: "Örn: Ahmet Yılmaz",
      contact_label_email: "E-posta Adresiniz",
      contact_placeholder_email: "Örn: ahmet@mail.com",
      contact_label_subject: "Konu",
      contact_placeholder_subject: "Örn: Destek Talebi / Öneri",
      contact_label_message: "Mesajınız",
      contact_placeholder_message: "Mesajınızı buraya ayrıntılı olarak yazın...",
      contact_btn_submit: "Mesaj Gönder",
      back_btn: "← Ana Sayfa"
    },
    en: {
      invite_label: "Do you have an invitation link?",
      invite_ph: "Paste the link here",
      gate_title: "This list is for invited guests only",
      gate_text: "Tap the invitation link the family sent you. If you don't have it, ask the family for it or enter the code they gave you.",
      gate_code_label: "Guest code",
      gate_open: "Open the list",
      gate_wrong: "This code isn't valid. Ask the family for the current invitation link.",
      gate_offline: "Couldn't connect. Please try again.",
      gate_closed_title: "This invitation link no longer works",
      gate_closed_text: "The family may have renewed it. Please ask them for the new invitation link.",
      dash_protected: "Protected: only people you send your invitation link to can see it.",
      dash_code: "Guest code:",
      dash_unprotected: "This list isn't protected yet: anyone who knows the link can open it.",
      dash_renew: "Renew link",
      dash_protect: "Protect this list",
      dash_rename: "Change displayed name",
      dash_change_failed: "That didn't work. Please try again.",
      dash_renew_confirm: "The old link stops working right away and nobody can open the list with it. You will need to send your guests the new link. Continue?",
      dash_renewed: "Your new link is ready. Use the Share on WhatsApp button to send it to your guests.",
      dash_rename_prompt: "Which name should the list show? A nickname such as Little Princess is fine too.",
      dash_rename_note: "The name has changed. Your family note still contains the old name, and guests can see it.",
      co_nickname_hint: "You don't have to use the real name. A nickname such as \"Little Princess\" is fine.",
      promise_title: "Your child's details are closed to strangers",
      promise_1: "Only people who receive your invitation link or code, and members of your Family Circle, can open your list. Nobody else can see your child's name, the date or the place.",
      promise_2: "Your list is closed to Google and doesn't appear in our site search. The WhatsApp link preview doesn't show your child's name.",
      promise_3: "If the link reaches someone you didn't want, you can renew it. The old link stops working right away.",
      // Şikâyet, engelleme ve hesap
      act_report: "Report",
      act_report_photo: "Report photo",
      act_block: "Block person",
      report_title: "Report",
      report_sub: "This content is hidden for you right away and we review it. The author is not told that you reported it.",
      report_reason: "Reason",
      report_offensive: "Insult or profanity",
      report_inappropriate: "Inappropriate image or content",
      report_spam: "Advertising or spam",
      report_other: "Other",
      report_submit: "Send report",
      report_thanks: "We received your report. You will no longer see this content.",
      block_confirm: "Block {name}? You will no longer see what they write. If this is your list, they can't post on it and their posts are hidden from everyone.",
      block_login: "Please log in first to block someone.",
      moderation_failed: "Something went wrong. Please try again.",
      dash_tab_account: "Account",
      acc_info_title: "Account details",
      acc_blocks_title: "People I blocked",
      acc_blocks_empty: "You haven't blocked anyone.",
      acc_unblock: "Unblock",
      acc_delete_title: "Delete account",
      acc_delete_sub: "Your account, your lists, your child's details, the messages you wrote and the files you uploaded are permanently deleted. This can't be undone. Replies under your messages are deleted too.",
      acc_delete_gifts: "Gifts you chose on other people's lists stay marked as chosen, but your name and contact details are removed. Things you wrote without logging in or through the contact form, and your name in older group gifts, are not linked to your account and may remain. Write to info@gozbebegim.com about those.",
      acc_delete_btn: "Delete my account",
      acc_delete_word: "DELETE",
      acc_delete_type: "Type {word} to confirm",
      acc_delete_final: "Delete permanently",
      acc_delete_done: "Your account has been deleted",
      acc_delete_home: "Back to home page",
      acc_delete_failed: "The account could not be deleted. Please try again.",
      acc_open: "Account settings",

      nav_brand_span: "bebeğim",
      nav_login: "Login",
      nav_dashboard: "My Account",
      nav_logout: "Logout",
      nav_samples: "Sample lists",
      dash_hello: "Welcome, {name}",
      nav_signup: "Sign Up",
      
      // Ticker
      ticker_text: "💝 Create your free baby & kids gift registry in 1 minute and share on WhatsApp — no more duplicate gifts!",

      // Landing Hero
      hero_badge: "Smart children's gift registry & family memories",
      hero_title: "Before <span class=\"accent\">5 people buy</span><br />the same gift,<br />we are here",
      hero_sub: "Create a gift registry for births, birthdays, circumcisions, and graduations. Share it on WhatsApp so loved ones see what's bought in real-time.",
      hero_btn_create: "Create Free Registry →",
      hero_btn_how: "How it works?",
      social_proof_text: "Completely free · No credit card · Guests join without signing up",

      // Landing Mock Phone
      phone_title: "Zeynep's Baby Shower",
      phone_meta: "Istanbul · February 14, 2027",
      phone_live_preview_link: "Explore live sample →",
      demo_picked_by: "Sample: Reserved by you ✓",
      demo_undo: "Undo",
      phone_stat_guests: "Guests",
      phone_stat_bought: "Bought",
      phone_stat_completed: "Done",
      mock_gift_1_name: "Stroller",
      mock_gift_1_by: "Aunt Sarah bought",
      mock_gift_2_name: "Sleeping Bag ×3",
      mock_gift_2_by: "Emily S. bought",
      mock_gift_3_name: "High Chair",
      mock_gift_3_by: "Not bought yet",
      mock_gift_4_name: "Baby Bath Set",
      mock_gift_4_by: "Not bought yet",
      mock_gift_action_buy: "Buy",

      // Landing Trust Bar
      trust_secret_list: "Private registry option",
      trust_share_whatsapp: "Share via WhatsApp",
      trust_group_gifting: "Group gifting support",
      trust_photo_memories: "Photo memories",
      trust_fully_free: "100% Free",

      // Landing Compare
      compare_label: "Why gözbebeğim?",
      compare_title: "A familiar scenario",
      compare_tag_before: "Before",
      compare_before_li1: "5 people bring the exact same bedding set",
      compare_before_li2: "Phone battery dies from the question \"What should we buy?\"",
      compare_before_li3: "Things you actually need are left unbought",
      compare_before_li4: "Money is wasted, and duplicates clutter your home",
      compare_tag_after: "With gözbebeğim",
      compare_after_li1: "Everyone gets a unique, different gift",
      compare_after_li2: "Just sharing a link on WhatsApp is enough",
      compare_after_li3: "Your needs list is completely fulfilled",
      compare_after_li4: "Everyone is happy, no duplicate clashes",

      // Landing Categories
      cat_label: "Registry types",
      cat_title: "A registry for every special day",
      cat_name_birth: "Birth / Baby Shower",
      cat_desc_birth: "Create a wishlist for your newborn baby",
      cat_name_birthday: "Birthday",
      cat_desc_birthday: "Organize the recurring annual special day",
      cat_name_circumcision: "Circumcision",
      cat_desc_circumcision: "Gift list for the little hero's big milestone",
      cat_name_graduation: "Graduation",
      cat_desc_graduation: "Celebration for school graduation milestones",

      // Landing How
      how_label: "Simple and fast",
      how_title: "Ready in 3 steps",
      how_step_1_title: "Create registry",
      how_step_1_desc: "Select registry type. A template wishlist is auto-generated; add or remove whatever you like — ready in minutes.",
      how_step_2_title: "Share via WhatsApp",
      how_step_2_desc: "A single link is created. Send it to family groups; everyone sees the list and tracks purchases in real-time.",
      how_step_3_title: "No duplicate clashes",
      how_step_3_desc: "Everyone picks what they will buy, reflecting instantly on the list. No duplicate purchases; share photos to leave beautiful memories.",

      // Landing Showcase
      showcase_label: "Live Preview",
      showcase_title: "See how a real gift registry looks",
      showcase_desc: "Browse live family registries before signing up — explore gift reservation, hospital visiting details, and the 18-year digital time capsule.",
      showcase_sample_1_title: "Zeynep's Birth Registry",
      showcase_sample_1_sub: "Istanbul · Acıbadem Maslak · Time Capsule Active",
      showcase_sample_2_title: "Efe's 1st Birthday Registry",
      showcase_sample_2_sub: "Ankara · Age-Tailored Toys & Essentials",
      showcase_sample_3_title: "Kaan's Circumcision Celebration",
      showcase_sample_3_sub: "Izmir · Guestbook & Gift Tracking",
      showcase_btn_view: "View Registry →",

      // Landing Premium Features
      premium_label: "Unique Technologies",
      premium_title: "Beyond Ordinary Gift Registries",
      premium_badge_new: "NEW",
      premium_badge_ai: "GIFT IDEAS",
      premium_badge_memories: "LASTING MEMORIES",
      premium_badge_soon: "COMING SOON",
      premium_badge_family: "FAMILY CIRCLE",
      premium_badge_hospital: "HOSPITAL INFO",
      feat_surprise_title: "Advanced Surprise Mode",
      feat_surprise_desc: "The parent only sees that the gift has been \"bought\" on the list. They can't see who bought it or what note was written until the event day. The surprise is perfectly preserved!",
      feat_ai_title: "Gift Assistant",
      feat_ai_desc: "Generate the most suitable gift recommendations tailored to your child's age, interests, and budget in seconds, and add them to your list with a single click.",
      feat_capsule_title: "18-Year Time Capsule",
      feat_capsule_desc: "Relatives and friends can lock their congratulations messages, videos, and voice recordings for 18 years into the future. Digital letters are opened on the child's 18th birthday!",
      feat_family_title: "Family Kinship Circle",
      feat_family_desc: "Invite grandparents, aunts, uncles, and cousins to a shared family circle using WhatsApp invitation codes. Access a shared birthday calendar and gift pool for all special events.",
      feat_hosp_title: "Visitor & Location Info",
      feat_hosp_desc: "Present details like room number, visiting hours, and a direct Google Maps link beautifully on a single screen for your guests.",

      // Landing Testimonials
      guest_title: "Easy for your guests, too",
      guest_1_title: "They open the link",
      guest_1_desc: "No app to install and no password to set. A tap on the WhatsApp link is enough.",
      guest_2_title: "They choose a gift",
      guest_2_desc: "The gift shows as reserved on the list, so nobody else buys the same one.",
      guest_3_title: "They leave a message",
      guest_3_desc: "Their good wishes stay on the same page for you to read whenever you like.",

      // Landing FAQ
      faq_label: "FAQ",
      faq_title: "Questions & Answers",
      faq_q1: "Is it free?",
      faq_a1: "Yes. Creating and sharing a registry is completely free; no credit card required.",
      faq_q2: "Do guests have to create an account?",
      faq_a2: "No. Guests view the list via your shared link and can select gifts without registration.",
      faq_q3: "What is a private registry?",
      faq_a3: "Only people with the link can view the registry; it won't be listed in search engines.",
      faq_q4: "How does group gifting work?",
      faq_a4: "Multiple people can join the same gift; it's considered bought once the target number of people is reached.",

      // Landing CTA
      cta_header: "Get started now, it's free",
      cta_desc: "Create your wishlist in minutes and share it on WhatsApp.",
      cta_btn: "Create Free Registry →",

      // Signup & Auth Extra Keys
      signup_label_user: "Your Email or Phone Number",
      signup_placeholder_user: "jane@doe.com or phone number",
      signup_label_password: "Password",
      signup_placeholder_password: "••••••••",
      signup_btn_loading: "Creating account...",
      signup_alert_success_inline: "Account created! Taking you to your first gift registry...",
      pw_show: "Show",
      pw_hide: "Hide",

      // Profile & Dashboard Extra Keys
      btn_share_whatsapp: "Share on WhatsApp",
      filter_all: "All",
      filter_available: "Available",
      btn_bought_now_photo: "I Bought It — Add Photo/Link",
      viral_cta_title: "Planning your child's special day?",
      viral_cta_desc: "Create your own free gift registry and 18-year digital time capsule in 1 minute.",
      viral_cta_btn: "Create Free Registry →",
      footer_created_with: "created with",
      footer_create_list_link: "Create registry",
      taki_phone_placeholder: "Phone or Email",

      // Create Organization Page
      co_back: "Back",
      co_title: "Start a New Registry",
      co_sub: "Your gift registry will be ready in minutes and easy to share on WhatsApp.",
      co_cat_label: "Occasion Type",
      co_child_label: "Child Details",
      co_child_hint: "Select an existing child or add a new child (exact birth date not required):",
      co_child_new: "+ Add New Child",
      co_child_name_ph: "Child's Name (e.g. Emma)",
      co_child_gender_unknown: "Select gender",
      co_child_gender_girl: "Girl",
      co_child_gender_boy: "Boy",
      co_child_age_ph: "Child's Age (e.g. 12)",
      co_date_label: "Estimated / Event Date",
      co_city_label: "City",
      co_hospital_label: "Hospital or Venue (Optional)",
      co_hospital_ph: "e.g. City Hospital or Event Hall",
      co_visit_toggle: "Visitor & Room Details (Optional)",
      co_visit_hint: "Add room number, visiting hours, and Google Maps link for guests.",
      co_room_label: "Room Number",
      co_hours_label: "Visiting Hours",
      co_maps_label: "Google Maps Link (URL)",
      co_notes_label: "Personal Family Note for Guests (Optional)",
      co_notes_ph: "e.g. Thank you for celebrating with us! We put our wishlist here to avoid duplicates...",
      co_submit_btn: "Create Registry Automatically →",
      co_submitting: "Creating...",

      // Landing Footer Links
      footer_home: "Home",
      footer_about: "About Us",
      footer_contact: "Contact",
      footer_privacy: "Privacy Policy",
      footer_terms: "Terms of Service",
      footer_login: "Login",
      footer_signup: "Sign Up",
      footer_rights: "© 2026 gözbebeğim.com — All rights reserved.",

      // Landing Inline Search Results translations

      // Auth Pages (Login / Signup / Forgot Password)
      login_subtitle: "Log in and manage your children's gift registries.",
      login_label_user: "Your Email or Phone Number",
      login_placeholder_user: "jane@doe.com or phone number",
      login_label_password: "Password",
      login_placeholder_password: "••••••••",
      login_link_forgot: "Forgot Password",
      login_btn_submit: "Login",
      login_switch_text: "Don't have an account yet? <a href=\"/signup\">Sign Up</a>",
      login_err_failed: "Login failed.",
      login_err_connection: "Connection error occurred.",

      signup_subtitle: "Start creating gift registries for your child's special days.",
      signup_label_first_name: "First Name",
      signup_placeholder_first_name: "Jane",
      signup_label_last_name: "Last Name",
      signup_placeholder_last_name: "Doe",
      signup_btn_submit: "Create Account",
      signup_switch_text: "Already have an account? <a href=\"/login\">Login</a>",
      signup_alert_success: "Congratulations! Your account was created successfully.\nRedirecting to dashboard...",
      signup_err_empty: "You must enter an email address or phone number to sign up.",
      signup_err_generic: "An error occurred.",
      signup_err_connection: "Connection error occurred.",

      forgot_subtitle_step1: "Enter your registered email address or phone number to reset your password.",
      forgot_btn_send_code: "Send Reset Code",
      forgot_subtitle_step2: "Enter the 6-digit reset code sent to your contact address and your new password.",
      forgot_label_reset_code: "Password Reset Code",
      forgot_placeholder_reset_code: "123456",
      forgot_label_new_password: "New Password",
      forgot_btn_update: "Update Password",
      forgot_switch_text: "Back to Login Page",
      forgot_err_enter_user: "Please enter your email or phone number.",
      forgot_alert_code_created: "Your password reset code has been created!\nYou will see the simulated code on the next screen.",
      forgot_err_request_failed: "Request failed.",
      forgot_err_connection: "Connection error occurred.",
      forgot_err_fill_all: "Please fill all fields.",
      forgot_alert_success: "Password successfully updated!\nRedirecting to login page with new password.",
      forgot_err_update_failed: "Failed to update password.",

      // Dashboard Page
      dashboard_welcome: "Management Dashboard",
      dashboard_btn_create: "New Registry",
      dash_tab_lists: "My Registries",
      dash_tab_chest: "Gifting Chest",
      dash_tab_ai: "Gift Assistant",
      dash_tab_circles: "My Family Circle",
      dash_tab_catcher: "Social Leads",
      dash_search_title: "Open an Invitation Link",
      dash_search_subtitle: "Paste the invitation link you received to open the registry. Registries can only be found by link.",
      dash_search_placeholder: "https://gozbebegim.com/...",
      dash_search_open: "Open",
      dash_search_invalid: "This link doesn't look like a gift registry. Please paste the full link you received.",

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
      pinned_label: "Quick Info",
      info_child_name: "Child Name",
      info_gender: "Gender",
      info_event_date: "Event Date",
      info_location: "Venue / Hospital",
      info_parents: "Parents",
      info_period: "Age Milestone",
      info_family_note: "Family Note",
      
      // Hospital
      hosp_title: "Hospital & Visitor Info",
      hosp_room: "Room Number",
      hosp_hours: "Visiting Hours",
      hosp_maps: "Open on Map",
      
      // Message board
      sec_messages: "Guestbook messages",
      input_msg_placeholder: "Write your congratulations...",
      btn_send: "Send",
      msg_time_capsule_locked_title: "This Message is Locked as a Time Capsule!",
      msg_time_capsule_locked_desc: "This message and uploaded media will remain hidden until our child turns 18.",
      msg_time_capsule_unlocked: "Time Capsule Unlocked!",
      msg_unlock_date: "Unlock Date",
      msg_reply: "replied",
      
      // Wishlist & Gifting Tabs
      tab_needs: "Wishlist",
      tab_gold: "Cash Gift Corner",
      lbl_bought_section: "Bought",
      lbl_open_section: "Not bought yet",
      gold_section_title: "Cash Gift Corner",
      gold_section_desc: "This section will be activated for guests very soon after our test launch! Thank you for your interest.",
      
      // Gifting details
      gift_status_bought: "bought this",
      gift_status_reserved: "reserved this",
      gift_status_group: "joined",
      gift_status_open: "Not bought yet",
      gift_reminder_bubble: "Please click \"I Bought It\" after purchasing.",
      gift_group_progress: "of",
      btn_group_join: "Join",
      btn_reserve: "I will buy this",
      btn_bought: "I Bought It!",
      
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
      lbl_add_media: "Add Media (Video / Audio / Image - Max 15MB)",
      btn_select_file: "Select File or Record Video",
      lbl_media_status_none: "No media selected (Max 15 sec congrats video)",
      lbl_media_status_loading: "Uploading...",
      lbl_media_status_success: "Upload Successful!",
      lbl_media_status_ready: "Ready, it will be uploaded with your message.",
      lbl_time_capsule: "Lock as 18th Birthday Time Capsule",
      lbl_time_capsule_desc: "This message and media will remain locked until the child's 18th birthday!",
      btn_msg_submit: "Send",
      
      modal_buy_title: "Get Gift",
      modal_buy_sub: "Please enter your details. You can create a guest account to manage your lists in the future!",
      modal_buy_sub_loggedin: "You are logged in. Confirm to reserve this gift quickly.",
      lbl_surprise_gift: "Surprise Gift (Hide my name from parents)",
      btn_confirm: "Confirm",
      modal_success_title: "Wonderful!",
      modal_success_desc: "Gift successfully reserved.<br />Don't forget to let us know once you buy it!",
      modal_success_btn: "Done",
      
      modal_bought_title: "I Bought It!",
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
      act_comments: "Comments",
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
      alert_connection_error: "Connection error occurred during upload.",
      
      // Dynamic Dashboard & Profile UI Elements
      dash_registry_title_template: "{name}'s {type} Registry",
      dash_copy_whatsapp: "Copy WhatsApp Link",
      dash_view_page: "View Page",
      dash_copied: "Copied! ✓",
      dash_empty_p: "You have not created an active gift registry yet.",
      dash_empty_btn: "Create Your First Registry",
      status_done: "Bought",
      status_reserved: "Reserved",
      status_open: "Available",
      status_group: "Group Gift",
      preview_locked_msg: "Time Capsule Letter",
      gift_status_anon: "Anonymous",
      gift_status_reserved_action: "reserved",
      gift_status_bought_action: "bought",
      gift_status_open_action: "Not bought yet",
      gift_group_of: "of",
      gift_group_joined: "joined",
      info_period_birthday: "Which Birthday?",
      info_period_circumcision: "Circumcision Age",
      info_period_birth: "Period",
      info_period_graduation: "Period",
      info_val_age: "Years Old",
      info_val_newborn: "Newborn",
      
      // Dynamic Profile Details Additional Keys
      gift_inspect_product: "Inspect Product",
      txt_replied: "replied",
      txt_no_comments: "No comments yet. Be the first to comment!",
      txt_reminder_please_click: 'Please click the "Bought!" button next to it after purchasing.',
      btn_i_bought_it: "Bought!",
      btn_release_gift: "Cancel reservation",
      txt_release_confirm: "Cancel the reservation for this gift? It will become available to everyone again.",
      btn_join: "Join",
      btn_reserve_it: "I will buy this",
      txt_just_now: "just now",
      txt_locked_title: "This Message is Locked as a Time Capsule!",
      txt_locked_desc: "This message and all uploaded media will remain hidden until our child turns 18.",
      txt_unlock_date: "Unlock Date",
      txt_unlocked_status: "Time Capsule Unlocked!",

      // About Us Page
      about_title: "About Us",
      about_hero_sub: "We decorate our children's happiest days with digital memories to be kept for a lifetime.",
      about_sec1_title: "Who Are We?",
      about_sec1_p: "<strong>gözbebeğim.com</strong> is a modern <strong>social baby registry and digital family memory</strong> platform, launched to enable parents to celebrate the most precious milestones in their children's lives—such as baby showers, births, birthdays, circumcisions, and graduations—together with their loved ones in the most exciting, seamless, and organized way.",
      about_highlight: "Our goal is to transform the excitement and love felt in children's most special moments into a seamless and warm experience that transcends the boundaries of the digital world.",
      about_sec2_title: "Why Do We Exist?",
      about_sec2_p1: "The biggest challenges faced in traditional baby and children's celebrations are duplicate gift purchases (the same toy or clothing bought multiple times), size and need confusion, and the inability of distant loved ones to fully participate in this excitement.",
      about_sec2_p2: "As Gözbebeğim, we create solutions that eliminate these challenges:",
      about_li1: "<strong>Smart Wishlists:</strong> Parents list their exact needs (by category, brand, or direct product link) on a single page. Guests see what has been reserved in surprise mode (hidden from parents), preventing duplicate purchases.",
      about_li2: "<strong>Digital Memory Wall & Time Capsule:</strong> Guests can leave audio messages, congrats videos, or memory photos. If they choose, they can lock these messages with the 18th Birthday Time Capsule option, to be opened on the day the child turns 18.",
      about_sec3_title: "Vision & Values",
      about_sec3_p1: "We believe that every child's growth journey is a unique story. Putting aside the cold face of technology, we combine the power of love and community bonds with modern interfaces and a seamless user experience.",
      about_sec3_p2: "All data shared on our platform, your children's photos, and your loved ones' messages are securely stored under the highest cybersecurity standards and our data protection principles.",
      about_sec3_p3: "As the Gözbebeğim family, we are proud to be a part of your happy journey.",

      // Contact Page
      contact_title: "Contact Us",
      contact_hero_sub: "We are here for your suggestions, support requests, or collaborations.",
      contact_box_email: "Our Email Address",
      contact_box_hours: "Working Hours",
      contact_box_hours_val: "Weekdays: 09:00 - 18:00<br>Weekends: 10:00 - 16:00",
      contact_box_support: "Technical Support",
      contact_box_support_val: "You can report all your technical issues regarding the platform by filling out the form on the right or directly via email. We respond within 24 hours at the latest.",
      contact_label_name: "Your Name",
      contact_placeholder_name: "E.g., John Doe",
      contact_label_email: "Your Email Address",
      contact_placeholder_email: "E.g., john@mail.com",
      contact_label_subject: "Subject",
      contact_placeholder_subject: "E.g., Support Request / Suggestion",
      contact_label_message: "Your Message",
      contact_placeholder_message: "Write your message here in detail...",
      contact_btn_submit: "Send Message",
      back_btn: "← Homepage"
    },
    de: {
      invite_label: "Haben Sie einen Einladungslink?",
      invite_ph: "Link hier einfügen",
      gate_title: "Diese Liste ist nur für eingeladene Gäste",
      gate_text: "Tippen Sie auf den Einladungslink, den Ihnen die Familie geschickt hat. Falls Sie keinen haben, fragen Sie die Familie danach oder geben Sie den Code ein.",
      gate_code_label: "Gästecode",
      gate_open: "Liste öffnen",
      gate_wrong: "Dieser Code ist nicht gültig. Bitten Sie die Familie um den aktuellen Einladungslink.",
      gate_offline: "Keine Verbindung. Bitte versuchen Sie es erneut.",
      gate_closed_title: "Dieser Einladungslink ist nicht mehr gültig",
      gate_closed_text: "Möglicherweise hat die Familie ihn erneuert. Bitte fragen Sie nach dem neuen Einladungslink.",
      dash_protected: "Geschützt: Nur wer Ihren Einladungslink erhält, kann die Liste sehen.",
      dash_code: "Gästecode:",
      dash_unprotected: "Diese Liste ist noch nicht geschützt: Jeder, der den Link kennt, kann sie öffnen.",
      dash_renew: "Link erneuern",
      dash_protect: "Liste schützen",
      dash_rename: "Angezeigten Namen ändern",
      dash_change_failed: "Das hat nicht geklappt. Bitte versuchen Sie es erneut.",
      dash_renew_confirm: "Der alte Link wird sofort ungültig und niemand kann die Liste mehr damit öffnen. Sie müssen Ihren Gästen den neuen Link schicken. Fortfahren?",
      dash_renewed: "Ihr neuer Link ist bereit. Über die WhatsApp-Schaltfläche können Sie ihn an Ihre Gäste senden.",
      dash_rename_prompt: "Welcher Name soll in der Liste stehen? Ein Spitzname wie Kleine Prinzessin geht auch.",
      dash_rename_note: "Der Name wurde geändert. In Ihrer Familiennotiz steht noch der alte Name, Gäste können ihn sehen.",
      co_nickname_hint: "Sie müssen nicht den echten Namen angeben. Ein Spitzname wie \"Kleine Prinzessin\" reicht.",
      promise_title: "Die Daten Ihres Kindes bleiben Fremden verborgen",
      promise_1: "Nur wer Ihren Einladungslink oder Code erhält oder zu Ihrem Familienkreis gehört, kann Ihre Liste öffnen. Andere sehen weder den Namen Ihres Kindes noch Datum oder Ort.",
      promise_2: "Ihre Liste ist für Google gesperrt und erscheint nicht in unserer Suche. In der WhatsApp-Linkvorschau steht der Name Ihres Kindes nicht.",
      promise_3: "Gelangt der Link an jemanden, der ihn nicht haben soll, können Sie ihn erneuern. Der alte Link wird sofort ungültig.",
      // Şikâyet, engelleme ve hesap
      act_report: "Melden",
      act_report_photo: "Foto melden",
      act_block: "Person blockieren",
      report_title: "Melden",
      report_sub: "Dieser Inhalt wird für Sie sofort ausgeblendet und von uns geprüft. Die Person erfährt nicht, dass Sie ihn gemeldet haben.",
      report_reason: "Grund",
      report_offensive: "Beleidigung oder Schimpfwörter",
      report_inappropriate: "Unangemessenes Bild oder Inhalt",
      report_spam: "Werbung oder Spam",
      report_other: "Sonstiges",
      report_submit: "Meldung senden",
      report_thanks: "Ihre Meldung ist eingegangen. Sie sehen diesen Inhalt nicht mehr.",
      block_confirm: "{name} blockieren? Sie sehen die Beiträge dieser Person nicht mehr. Ist es Ihre Liste, kann sie dort nicht mehr schreiben und ihre Beiträge sind für alle ausgeblendet.",
      block_login: "Bitte melden Sie sich zuerst an, um jemanden zu blockieren.",
      moderation_failed: "Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.",
      dash_tab_account: "Konto",
      acc_info_title: "Kontodaten",
      acc_blocks_title: "Blockierte Personen",
      acc_blocks_empty: "Sie haben niemanden blockiert.",
      acc_unblock: "Blockierung aufheben",
      acc_delete_title: "Konto löschen",
      acc_delete_sub: "Ihr Konto, Ihre Listen, die Angaben zu Ihrem Kind, Ihre Nachrichten und hochgeladenen Dateien werden dauerhaft gelöscht. Das kann nicht rückgängig gemacht werden. Antworten unter Ihren Nachrichten werden ebenfalls gelöscht.",
      acc_delete_gifts: "Geschenke, die Sie auf anderen Listen ausgewählt haben, bleiben ausgewählt, aber Ihr Name und Ihre Kontaktdaten werden entfernt. Was Sie ohne Anmeldung oder über das Kontaktformular geschrieben haben, sowie Ihr Name bei älteren Gruppengeschenken ist nicht mit Ihrem Konto verknüpft und kann bestehen bleiben. Schreiben Sie dafür an info@gozbebegim.com.",
      acc_delete_btn: "Mein Konto löschen",
      acc_delete_word: "LÖSCHEN",
      acc_delete_type: "Geben Sie zur Bestätigung {word} ein",
      acc_delete_final: "Endgültig löschen",
      acc_delete_done: "Ihr Konto wurde gelöscht",
      acc_delete_home: "Zur Startseite",
      acc_delete_failed: "Das Konto konnte nicht gelöscht werden. Bitte versuchen Sie es erneut.",
      acc_open: "Kontoeinstellungen",

      nav_brand_span: "bebeğim",
      nav_login: "Anmelden",
      nav_dashboard: "Mein Konto",
      nav_logout: "Abmelden",
      nav_samples: "Beispiellisten",
      dash_hello: "Willkommen, {name}",
      nav_signup: "Registrieren",
      
      // Ticker
      ticker_text: "💝 Erstelle deine kostenlose Baby- & Kinder-Wunschliste in 1 Minute und teile sie per WhatsApp — keine doppelten Geschenke mehr!",

      // Landing Hero
      hero_badge: "Smarte Kinder-Wunschliste & Familienerinnerungen",
      hero_title: "Bevor <span class=\"accent\">5 Personen</span><br />dasselbe Geschenk kaufen,<br />sind wir da",
      hero_sub: "Erstellen Sie eine Wunschliste für Geburt, Geburtstag, Beschneidung oder Schulabschluss. Teilen Sie sie auf WhatsApp und sehen Sie in Echtzeit, was bereits gekauft wurde.",
      hero_btn_create: "Kostenlose Liste erstellen →",
      hero_btn_how: "Wie funktioniert es?",
      social_proof_text: "Kostenlos · Keine Kreditkarte · Gäste nehmen ohne Konto teil",

      // Landing Mock Phone
      phone_title: "Zeyneps Geburt",
      phone_meta: "Istanbul · 14. Februar 2027",
      phone_live_preview_link: "Live-Beispiel ansehen →",
      demo_picked_by: "Beispiel: Von Ihnen reserviert ✓",
      demo_undo: "Rückgängig",
      phone_stat_guests: "Gäste",
      phone_stat_bought: "Erhalten",
      phone_stat_completed: "Bereit",
      mock_gift_1_name: "Kinderwagen",
      mock_gift_1_by: "Tante Helga hat es gekauft",
      mock_gift_2_name: "Schlafsack ×3",
      mock_gift_2_by: "Selin K. hat es gekauft",
      mock_gift_3_name: "Hochstuhl",
      mock_gift_3_by: "Noch offen",
      mock_gift_4_name: "Babywanne Set",
      mock_gift_4_by: "Noch offen",
      mock_gift_action_buy: "Nehmen",

      // Landing Trust Bar
      trust_secret_list: "Private Wunschliste",
      trust_share_whatsapp: "Über WhatsApp teilen",
      trust_group_gifting: "Gemeinschaftsgeschenke",
      trust_photo_memories: "Erinnerungsfotos",
      trust_fully_free: "Komplett kostenlos",

      // Landing Compare
      compare_label: "Warum gözbebeğim?",
      compare_title: "Ein bekanntes Szenario",
      compare_tag_before: "Vorher",
      compare_before_li1: "5 Personen schenken dasselbe Bettwäsche-Set",
      compare_before_li2: "Dein Akku geht leer von der Frage: \"Was sollen wir kaufen?\"",
      compare_before_li3: "Die Dinge, die man wirklich braucht, werden nicht gekauft",
      compare_before_li4: "Geld wird verschwendet und doppelte Geschenke stehen im Weg",
      compare_tag_after: "Mit gözbebeğim",
      compare_after_li1: "Jeder kauft ein anderes, einzigartiges Geschenk",
      compare_after_li2: "Es reicht völlig aus, den Link über WhatsApp zu teilen",
      compare_after_li3: "Die Wunschliste wird komplett und lückenlos erfüllt",
      compare_after_li4: "Alle sind glücklich, nichts überschneidet sich doppelt",

      // Landing Categories
      cat_label: "Anlässe",
      cat_title: "Eine Wunschliste für jeden besonderen Tag",
      cat_name_birth: "Geburt & Babyparty",
      cat_desc_birth: "Erstellen Sie eine Wunschliste für Ihr neugeborenes Baby",
      cat_name_birthday: "Geburtstag",
      cat_desc_birthday: "Organisieren Sie das jährlich wiederkehrende Fest",
      cat_name_circumcision: "Beschneidungsfest",
      cat_desc_circumcision: "Wunschliste für den großen Tag des kleinen Helden",
      cat_name_graduation: "Abschlussfeier",
      cat_desc_graduation: "Feier für Grund- und Sekundarschulabschluss",

      // Landing How
      how_label: "Einfach und schnell",
      how_title: "Bereit in 3 Schritten",
      how_step_1_title: "Liste erstellen",
      how_step_1_desc: "Wählen Sie den Anlass. Eine Vorlagen-Wunschliste wird automatisch generiert. Fügen Sie hinzu oder entfernen Sie, was Sie möchten – in Minuten bereit.",
      how_step_2_title: "Auf WhatsApp teilen",
      how_step_2_desc: "Ein einziger Link wird erstellt. Senden Sie ihn an Familiengruppen. Jeder sieht die Liste und verfolgt Käufe live.",
      how_step_3_title: "Keine Überschneidungen",
      how_step_3_desc: "Jeder wählt aus, was er kauft, was sofort auf der Liste erscheint. Kein Geschenk wird doppelt gekauft. Teilen Sie Fotos, um schöne Erinnerungen zu hinterlassen.",

      // Landing Showcase
      showcase_label: "Live-Vorschau",
      showcase_title: "Sehen Sie, wie eine echte Wunschliste aussieht",
      showcase_desc: "Entdecken Sie echte Beispiellisten vor der Registrierung — inklusive Geschenkreservierung, Krankenhausinfos und 18-Jahre-Zeitkapsel.",
      showcase_sample_1_title: "Zeyneps Geburtsliste",
      showcase_sample_1_sub: "Istanbul · Acıbadem Maslak · Zeitkapsel aktiv",
      showcase_sample_2_title: "Efes 1. Geburtstag",
      showcase_sample_2_sub: "Ankara · Altersgerechte Geschenke & Spielzeug",
      showcase_sample_3_title: "Kaans Beschneidungsfeier",
      showcase_sample_3_sub: "Izmir · Gästebuch & Geschenkübersicht",
      showcase_btn_view: "Liste ansehen →",

      // Landing Premium Features
      premium_label: "Einzigartige Technologien",
      premium_title: "Weit mehr als gewöhnliche Wunschlisten",
      premium_badge_new: "NEU",
      premium_badge_ai: "GESCHENKIDEEN",
      premium_badge_memories: "BLEIBENDE ERINNERUNGEN",
      premium_badge_soon: "BALD VERFÜGBAR",
      premium_badge_family: "FAMILIENKREIS",
      premium_badge_hospital: "KLINIK-INFOS",
      feat_surprise_title: "Erweiterter Überraschungsmodus",
      feat_surprise_desc: "Die Eltern sehen auf der Liste nur, dass das Geschenk \"gekauft\" wurde. Wer es gekauft hat und welche Notiz geschrieben wurde, bleibt bis zum großen Tag geheim!",
      feat_ai_title: "Geschenkeassistent",
      feat_ai_desc: "Erstellen Sie in Sekundenschnelle die passendsten Geschenkempfehlungen basierend auf Alter, Interessen und Budget Ihres Kindes und fügen Sie diese mit einem Klick hinzu.",
      feat_capsule_title: "18-Jahre-Zeitkapsel",
      feat_capsule_desc: "Verwandte und Freunde können Glückwunschbotschaften, Videos und Sprachaufnahmen für 18 Jahre in die Zukunft sperren. Die digitalen Briefe öffnen sich feierlich am 18. Geburtstag!",
      feat_family_title: "Familienkreis",
      feat_family_desc: "Laden Sie Großeltern, Tanten, Onkel und Cousins über WhatsApp-Einladungscodes in einen gemeinsamen Kreis ein. Nutzen Sie den gemeinsamen Geburtstagskalender und Geschenkepool.",
      feat_hosp_title: "Besucher- & Standortinfos",
      feat_hosp_desc: "Präsentieren Sie Ihren Gästen Details wie Zimmernummer, Besuchszeiten und einen direkten Google Maps Link auf einem einzigen, eleganten Bildschirm.",

      // Landing Testimonials
      guest_title: "Auch für Ihre Gäste ganz einfach",
      guest_1_title: "Link öffnen",
      guest_1_desc: "Keine App, kein Passwort. Ein Tipp auf den WhatsApp-Link genügt.",
      guest_2_title: "Geschenk auswählen",
      guest_2_desc: "Das Geschenk erscheint auf der Liste als reserviert, niemand kauft es doppelt.",
      guest_3_title: "Glückwunsch hinterlassen",
      guest_3_desc: "Die guten Wünsche bleiben auf derselben Seite, und Sie lesen sie, wann Sie möchten.",

      // Landing FAQ
      faq_label: "Häufige Fragen",
      faq_title: "Fragen & Antworten",
      faq_q1: "Ist es kostenlos?",
      faq_a1: "Ja. Das Erstellen und Teilen einer Wunschliste ist absolut kostenlos. Keine Kreditkarte erforderlich.",
      faq_q2: "Müssen Gäste ein Konto erstellen?",
      faq_a2: "Nein. Gäste sehen die Liste über den geteilten Link und können Geschenke auswählen, ohne sich registrieren zu müssen.",
      faq_q3: "Was ist eine private Wunschliste?",
      faq_a3: "Nur Personen mit dem Link können die Liste sehen. Sie wird nicht in Suchmaschinen gelistet.",
      faq_q4: "Wie funktionieren Gemeinschaftsgeschenke?",
      faq_a4: "Mehrere Personen können sich an demselben Geschenk beteiligen. Sobald die gewünschte Personenzahl erreicht ist, gilt es als gekauft.",

      // Landing CTA
      cta_header: "Jetzt kostenlos starten",
      cta_desc: "Erstellen Sie Ihre Wunschliste in wenigen Minuten und teilen Sie sie auf WhatsApp.",
      cta_btn: "Kostenlose Liste erstellen →",

      // Signup & Auth Extra Keys
      signup_label_user: "Ihre E-Mail oder Telefonnummer",
      signup_placeholder_user: "max@mail.de oder Telefonnummer",
      signup_label_password: "Ihr Passwort",
      signup_placeholder_password: "••••••••",
      signup_btn_loading: "Konto wird erstellt...",
      signup_alert_success_inline: "Konto erstellt! Weiterleitung zur ersten Wunschliste...",
      pw_show: "Zeigen",
      pw_hide: "Verbergen",

      // Profile & Dashboard Extra Keys
      btn_share_whatsapp: "Auf WhatsApp teilen",
      filter_all: "Alle",
      filter_available: "Verfügbar",
      btn_bought_now_photo: "Gekauft — Foto/Link hinzufügen",
      viral_cta_title: "Planen Sie den besonderen Tag Ihres Kindes?",
      viral_cta_desc: "Erstellen Sie in 1 Minute Ihre eigene kostenlose Wunschliste mit 18-Jahre-Zeitkapsel.",
      viral_cta_btn: "Kostenlose Liste erstellen →",
      footer_created_with: "erstellt mit",
      footer_create_list_link: "Wunschliste erstellen",
      taki_phone_placeholder: "Telefon oder E-Mail",

      // Create Organization Page
      co_back: "Zurück",
      co_title: "Neue Wunschliste starten",
      co_sub: "Ihre Wunschliste ist in wenigen Minuten bereit und einfach über WhatsApp teilbar.",
      co_cat_label: "Anlass",
      co_child_label: "Angaben zum Kind",
      co_child_hint: "Wählen Sie ein Kind aus oder fügen Sie ein neues Kind hinzu:",
      co_child_new: "+ Neues Kind hinzufügen",
      co_child_name_ph: "Name des Kindes (z. B. Emma)",
      co_child_gender_unknown: "Geschlecht wählen",
      co_child_gender_girl: "Mädchen",
      co_child_gender_boy: "Junge",
      co_child_age_ph: "Alter des Kindes (z. B. 12)",
      co_date_label: "Voraussichtliches Datum / Feierdatum",
      co_city_label: "Stadt",
      co_hospital_label: "Krankenhaus oder Veranstaltungsort (Optional)",
      co_hospital_ph: "z. B. Charité Berlin oder Festsaal",
      co_visit_toggle: "Besucher- & Zimmerdetails (Optional)",
      co_visit_hint: "Zimmernummer, Besuchszeiten und Google-Maps-Link für Gäste hinzufügen.",
      co_room_label: "Zimmernummer",
      co_hours_label: "Besuchszeiten",
      co_maps_label: "Google-Maps-Link (URL)",
      co_notes_label: "Persönliche Familiennotiz für Gäste (Optional)",
      co_notes_ph: "z. B. Vielen Dank, dass ihr mit uns feiert! Hier ist unsere Wunschliste...",
      co_submit_btn: "Liste automatisch erstellen →",
      co_submitting: "Wird erstellt...",

      // Landing Footer Links
      footer_home: "Startseite",
      footer_about: "Über uns",
      footer_contact: "Kontakt",
      footer_privacy: "Datenschutzerklärung",
      footer_terms: "Nutzungsbedingungen",
      footer_login: "Einloggen",
      footer_signup: "Registrieren",
      footer_rights: "© 2026 gözbebeğim.com — Alle Rechte vorbehalten.",

      // Landing Inline Search Results translations

      // Auth Pages (Login / Signup / Forgot Password)
      login_subtitle: "Melden Sie sich an und verwalten Sie die Wunschlisten Ihrer Kinder.",
      login_label_user: "Ihre E-Mail oder Telefonnummer",
      login_placeholder_user: "max@mustermann.de oder Telefonnummer",
      login_label_password: "Passwort",
      login_placeholder_password: "••••••••",
      login_link_forgot: "Passwort vergessen",
      login_btn_submit: "Einloggen",
      login_switch_text: "Haben Sie noch kein Konto? <a href=\"/signup\">Registrieren</a>",
      login_err_failed: "Einloggen fehlgeschlagen.",
      login_err_connection: "Verbindungsfehler aufgetreten.",

      signup_subtitle: "Erstellen Sie Wunschlisten für die besonderen Tage Ihres Kindes.",
      signup_label_first_name: "Vorname",
      signup_placeholder_first_name: "Anna",
      signup_label_last_name: "Nachname",
      signup_placeholder_last_name: "Schmidt",
      signup_btn_submit: "Konto erstellen",
      signup_switch_text: "Haben Sie bereits ein Konto? <a href=\"/login\">Einloggen</a>",
      signup_alert_success: "Herzlichen Glückwunsch! Ihr Konto wurde erfolgreich erstellt.\nWeiterleitung zum Dashboard...",
      signup_err_empty: "Sie müssen eine E-Mail-Adresse oder Telefonnummer eingeben, um sich zu registrieren.",
      signup_err_generic: "Ein Fehler ist aufgetreten.",
      signup_err_connection: "Verbindungsfehler aufgetreten.",

      forgot_subtitle_step1: "Geben Sie Ihre registrierte E-Mail-Adresse oder Telefonnummer ein, um Ihr Passwort zurückzusetzen.",
      forgot_btn_send_code: "Code senden",
      forgot_subtitle_step2: "Geben Sie den an Ihre Kontaktadresse gesendeten 6-stelligen Reset-Code und Ihr neues Passwort ein.",
      forgot_label_reset_code: "Passwort Reset Code",
      forgot_placeholder_reset_code: "123456",
      forgot_label_new_password: "Neues Passwort",
      forgot_btn_update: "Passwort aktualisieren",
      forgot_switch_text: "Zurück zur Login-Seite",
      forgot_err_enter_user: "Bitte E-Mail-Adresse oder Telefonnummer eingeben.",
      forgot_alert_code_created: "Ihr Passwort-Reset-Code wurde generiert!\nSie sehen den simulierten Code auf dem nächsten Bildschirm.",
      forgot_err_request_failed: "Anforderung fehlgeschlagen.",
      forgot_err_connection: "Verbindungsfehler aufgetreten.",
      forgot_err_fill_all: "Bitte füllen Sie alle Felder aus.",
      forgot_alert_success: "Passwort erfolgreich aktualisiert!\nWeiterleitung zur Login-Seite.",
      forgot_err_update_failed: "Passwortaktualisierung fehlgeschlagen.",

      // Dashboard Page
      dashboard_welcome: "Verwaltungs-Dashboard",
      dashboard_btn_create: "Neue Wunschliste",
      dash_tab_lists: "Meine Listen",
      dash_tab_chest: "Spardose",
      dash_tab_ai: "Geschenkeassistent",
      dash_tab_circles: "Mein Familienkreis",
      dash_tab_catcher: "Social-Leads",
      dash_search_title: "Einladungslink öffnen",
      dash_search_subtitle: "Fügen Sie den erhaltenen Einladungslink ein, um die Wunschliste zu öffnen. Wunschlisten sind nur über den Link zu finden.",
      dash_search_placeholder: "https://gozbebegim.com/...",
      dash_search_open: "Öffnen",
      dash_search_invalid: "Dieser Link scheint zu keiner Wunschliste zu gehören. Bitte fügen Sie den vollständigen Link ein.",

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
      pinned_label: "Wichtige Infos",
      info_child_name: "Name des Kindes",
      info_gender: "Geschlecht",
      info_event_date: "Veranstaltungsdatum",
      info_location: "Ort / Krankenhaus",
      info_parents: "Eltern",
      info_period: "Alter / Meilenstein",
      info_family_note: "Notiz der Familie",
      
      // Hospital
      hosp_title: "Krankenhaus- & Besucherinfos",
      hosp_room: "Zimmernummer",
      hosp_hours: "Besuchszeiten",
      hosp_maps: "Auf Karte öffnen",
      
      // Message board
      sec_messages: "Gästebuch-Nachrichten",
      input_msg_placeholder: "Schreibe deine Glückwünsche...",
      btn_send: "Senden",
      msg_time_capsule_locked_title: "Diese Nachricht ist als Zeitkapsel gesperrt!",
      msg_time_capsule_locked_desc: "Diese Nachricht und alle hochgeladenen Medien bleiben bis zum 18. Geburtstag unseres Kindes verborgen.",
      msg_time_capsule_unlocked: "Zeitkapsel geöffnet!",
      msg_unlock_date: "Öffnungsdatum",
      msg_reply: "antwortete",
      
      // Wishlist & Gifting Tabs
      tab_needs: "Wunschliste",
      tab_gold: "Geldgeschenke & SEPA",
      lbl_bought_section: "Erhalten",
      lbl_open_section: "Noch nicht erhalten",
      gold_section_title: "Geldgeschenke & SEPA IBAN",
      gold_section_desc: "Dieser Bereich wird bald nach unserem Teststart für Gäste freigeschaltet! Vielen Dank für Ihr Interesse.",
      
      // Gifting details
      gift_status_bought: "hat dies gekauft",
      gift_status_reserved: "hat dies reserviert",
      gift_status_group: "beigetreten",
      gift_status_open: "Noch offen",
      gift_reminder_bubble: "Bitte klicke nach dem Kauf auf \"Ich habe es gekauft\".",
      gift_group_progress: "von",
      btn_group_join: "Beitreten",
      btn_reserve: "Ich kaufe das",
      btn_bought: "Ich habe es gekauft!",
      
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
      lbl_add_media: "Medien hinzufügen (Video / Audio / Bild - Max 15MB)",
      btn_select_file: "Datei auswählen oder Video aufnehmen",
      lbl_media_status_none: "Keine Medien ausgewählt (Max 15 Sek. Glückwunschvideo)",
      lbl_media_status_loading: "Wird hochgeladen...",
      lbl_media_status_success: "Upload erfolgreich!",
      lbl_media_status_ready: "Bereit, wird mit deiner Nachricht hochgeladen.",
      lbl_time_capsule: "Als Zeitkapsel zum 18. Geburtstag sperren",
      lbl_time_capsule_desc: "Diese Nachricht und Medien bleiben bis zum 18. Geburtstag des Kindes gesperrt!",
      btn_msg_submit: "Senden",
      
      modal_buy_title: "Geschenk nehmen",
      modal_buy_sub: "Bitte geben Sie Ihre Daten ein. Sie können ein Gästekonto erstellen, um Ihre Listen in Zukunft zu verwalten!",
      modal_buy_sub_loggedin: "Sie sind eingeloggt. Bestätigen Sie, um dieses Geschenk schnell zu reservieren.",
      lbl_surprise_gift: "Überraschungsgeschenk (Meinen Namen vor den Eltern verbergen)",
      btn_confirm: "Bestätigen",
      modal_success_title: "Wunderbar!",
      modal_success_desc: "Geschenk erfolgreich reserviert.<br />Vergessen Sie nicht, uns Bescheid zu geben, wenn Sie es gekauft haben!",
      modal_success_btn: "Fertig",
      
      modal_bought_title: "Ich habe es gekauft!",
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
      act_comments: "Kommentare",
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
      alert_connection_error: "Beim Hochladen ist ein Verbindungsfehler aufgetreten.",
      
      // Dynamic Dashboard & Profile UI Elements
      dash_registry_title_template: "{name}s {type}-Wunschliste",
      dash_copy_whatsapp: "WhatsApp-Link kopieren",
      dash_view_page: "Seite anzeigen",
      dash_copied: "Kopiert! ✓",
      dash_empty_p: "Sie haben noch keine aktive Wunschliste erstellt.",
      dash_empty_btn: "Erste Wunschliste erstellen",
      status_done: "Erhalten",
      status_reserved: "Reserviert",
      status_open: "Verfügbar",
      status_group: "Gruppengeschenk",
      preview_locked_msg: "Zeitkapsel-Brief",
      gift_status_anon: "Anonym",
      gift_status_reserved_action: "reserviert",
      gift_status_bought_action: "erhalten",
      gift_status_open_action: "Noch nicht erhalten",
      gift_group_of: "von",
      gift_group_joined: "teilgenommen",
      info_period_birthday: "Welcher Geburtstag?",
      info_period_circumcision: "Beschneidungsalter",
      info_period_birth: "Zeitraum",
      info_period_graduation: "Zeitraum",
      info_val_age: "Jahre alt",
      info_val_newborn: "Neugeborenes",
      
      // Dynamic Profile Details Additional Keys
      gift_inspect_product: "Produkt ansehen",
      txt_replied: "antwortete",
      txt_no_comments: "Noch keine Kommentare. Schreiben Sie den ersten!",
      txt_reminder_please_click: 'Bitte klicken Sie nach dem Kauf auf die Schaltfläche "Erhalten!" daneben.',
      btn_i_bought_it: "Erhalten!",
      btn_release_gift: "Reservierung aufheben",
      txt_release_confirm: "Reservierung für dieses Geschenk aufheben? Es wird dann wieder für alle frei.",
      btn_join: "Teilnehmen",
      btn_reserve_it: "Ich werde das kaufen",
      txt_just_now: "gerade eben",
      txt_locked_title: "Diese Nachricht ist als Zeitkapsel gesperrt!",
      txt_locked_desc: "Diese Nachricht und alle hochgeladenen Medien bleiben verborgen, bis unser Kind 18 Jahre alt wird.",
      txt_unlock_date: "Freigabedatum",
      txt_unlocked_status: "Zeitkapsel geöffnet!",

      // About Us Page
      about_title: "Über uns",
      about_hero_sub: "Wir verschönern die glücklichsten Tage unserer Kinder mit digitalen Erinnerungen, die ein Leben lang halten.",
      about_sec1_title: "Wer sind wir?",
      about_sec1_p: "<strong>gözbebeğim.com</strong> ist eine moderne Plattform für <strong>soziale Baby-Wunschlisten und digitale Familien-Erinnerungen</strong>. Sie wurde ins Leben gerufen, um Eltern dabei zu helfen, die wertvollsten Meilensteine im Leben ihrer Kinder – wie Babypartys, Geburten, Geburtstage, Beschneidungen und Schulabschlüsse – gemeinsam mit ihren Liebsten auf die aufregendste, nahtloseste und organisierteste Weise zu feiern.",
      about_highlight: "Unser Ziel ist es, die Aufregung und Liebe in den besonderen Momenten der Kinder in ein reibungsloses und herzliches Erlebnis zu verwandeln, das die Grenzen der digitalen Welt überschreitet.",
      about_sec2_title: "Warum gibt es uns?",
      about_sec2_p1: "Die größten Herausforderungen bei traditionellen Baby- und Kinderfeiern sind doppelte Geschenkkäufe (dasselbe Spielzeug oder Kleidungsstück wird mehrfach gekauft), Verwirrung über Größen und Bedürfnisse sowie die Unfähigkeit weit entfernter Angehöriger, voll an dieser Freude teilzuhaben.",
      about_sec2_p2: "Wir bei Gözbebeğim schaffen Lösungen, die diese Herausforderungen beseitigen:",
      about_li1: "<strong>Intelligente Wunschlisten:</strong> Eltern listen ihre genauen Bedürfnisse (nach Kategorie, Marke oder direktem Produktlink) auf einer einzigen Seite auf. Gäste sehen im Überraschungsmodus (vor den Eltern verborgen), was reserviert wurde, und verhindern so doppelte Käufe.",
      about_li2: "<strong>Digitale Erinnerungswand & Zeitkapsel:</strong> Gäste können Sprachnachrichten, Glückwunschvideos oder Erinnerungsfotos hinterlassen. Auf Wunsch können sie diese Nachrichten mit der Option 'Zeitkapsel zum 18. Geburtstag' sperren, die erst am 18. Geburtstag des Kindes geöffnet wird.",
      about_sec3_title: "Vision & Werte",
      about_sec3_p1: "Wir glauben, dass die Wachstumsreise jedes Kindes eine einzigartige Geschichte ist. Wir lassen die kalte Seite der Technologie beiseite und verbinden die Kraft der Liebe und der Gemeinschaft mit modernen Schnittstellen und einer nahtlosen Benutzererfahrung.",
      about_sec3_p2: "Alle auf unserer Plattform geteilten Daten, die Fotos Ihrer Kinder und die Nachrichten Ihrer Liebsten werden unter den höchsten Cybersicherheitsstandards und unseren Datenschutzprinzipien sicher gespeichert.",
      about_sec3_p3: "Als Gözbebeğim-Familie sind wir stolz darauf, Teil Ihrer glücklichen Reise zu sein.",

      // Contact Page
      contact_title: "Kontaktieren Sie uns",
      contact_hero_sub: "Wir sind für Ihre Anregungen, Supportanfragen oder Kooperationen da.",
      contact_box_email: "Unsere E-Mail-Adresse",
      contact_box_hours: "Unsere Arbeitszeiten",
      contact_box_hours_val: "Wochentags: 09:00 - 18:00<br>Wochenende: 10:00 - 16:00",
      contact_box_support: "Technischer Support",
      contact_box_support_val: "Sie können alle technischen Probleme bezüglich der Plattform über das Formular rechts oder direkt per E-Mail melden. Wir antworten spätestens innerhalb von 24 Stunden.",
      contact_label_name: "Ihr Name",
      contact_placeholder_name: "Z.B. Max Mustermann",
      contact_label_email: "Ihre E-Mail-Adresse",
      contact_placeholder_email: "Z.B. max@mail.de",
      contact_label_subject: "Betreff",
      contact_placeholder_subject: "Z.B. Supportanfrage / Vorschlag",
      contact_label_message: "Ihre Nachricht",
      contact_placeholder_message: "Schreiben Sie Ihre Nachricht hier ausführlich...",
      contact_btn_submit: "Nachricht senden",
      back_btn: "← Startseite"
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

    // Dynamic German Legal Links Visibility in Footer
    const footerNav = document.querySelector(".footer-links");
    if (footerNav) {
      // Remove any previously injected German legal links
      const existingDeLinks = footerNav.querySelectorAll(".de-legal-link");
      existingDeLinks.forEach(el => el.remove());

      const aboutLink = footerNav.querySelector('[data-i18n="footer_about"]');
      const contactLink = footerNav.querySelector('[data-i18n="footer_contact"]');
      const privacyLink = footerNav.querySelector('[data-i18n="footer_privacy"]');
      const termsLink = footerNav.querySelector('[data-i18n="footer_terms"]');

      if (selectedLang === "de") {
        // Show About Us and Contact in German mode
        if (aboutLink) aboutLink.style.display = "";
        if (contactLink) contactLink.style.display = "";
        // Hide standard TR/EN specific privacy/terms links (replaced by Datenschutz/Impressum)
        if (privacyLink) privacyLink.style.display = "none";
        if (termsLink) termsLink.style.display = "none";

        // Dynamically insert Impressum and Datenschutzerklärung links
        const loginLink = footerNav.querySelector('[data-i18n="footer_login"]');
        
        const deDatenschutz = document.createElement("a");
        deDatenschutz.href = "/datenschutz";
        deDatenschutz.className = "de-legal-link";
        deDatenschutz.textContent = "Datenschutzerklärung";
        deDatenschutz.style.fontWeight = "600";
        deDatenschutz.style.color = "var(--text-sec)";

        const deImpressum = document.createElement("a");
        deImpressum.href = "/impressum";
        deImpressum.className = "de-legal-link";
        deImpressum.textContent = "Impressum";
        deImpressum.style.fontWeight = "600";
        deImpressum.style.color = "var(--text-sec)";

        if (loginLink) {
          footerNav.insertBefore(deDatenschutz, loginLink);
          footerNav.insertBefore(deImpressum, loginLink);
        } else {
          footerNav.appendChild(deDatenschutz);
          footerNav.appendChild(deImpressum);
        }
      } else {
        // Show standard legal links in Turkish/English mode
        if (aboutLink) aboutLink.style.display = "";
        if (contactLink) contactLink.style.display = "";
        if (privacyLink) {
          privacyLink.style.display = "";
          privacyLink.href = selectedLang === "en" ? "/privacy-policy" : "/gizlilik-politikasi.html";
        }
        if (termsLink) {
          termsLink.style.display = "";
          termsLink.href = selectedLang === "en" ? "/terms-of-service" : "/kullanim-kosullari.html";
        }
      }
    }

    // Notify other components (like profil.js) that language has changed dynamically
    const event = new CustomEvent("languageChanged", { detail: { lang: selectedLang, dict: dict } });
    document.dispatchEvent(event);
  }

  // Export to window scope
  window.translations = translations;
  window.translatePage = translatePage;
  
  // Set default language on load: URL prefix (/en, /de, /tr) > saved preference > Turkish default
  window.addEventListener("DOMContentLoaded", () => {
    const pathParts = window.location.pathname.split("/").filter(p => p);
    let savedLang = localStorage.getItem("preferred_language") || "tr";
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
