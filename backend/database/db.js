const mysql = require("mysql2/promise");

function buildDbConfig() {
  const connectionUrl = process.env.MYSQL_URL || process.env.DATABASE_URL;
  let host = process.env.MYSQLHOST || process.env.DB_HOST || "127.0.0.1";
  let user = process.env.MYSQLUSER || process.env.DB_USER || "root";
  let password = process.env.MYSQLPASSWORD || process.env.DB_PASSWORD || "";
  let database = process.env.MYSQLDATABASE || process.env.DB_NAME || "gozbebegim";
  let port = Number(process.env.MYSQLPORT || process.env.DB_PORT || 3306);

  if (connectionUrl) {
    try {
      const parsed = new URL(connectionUrl);
      host = parsed.hostname || host;
      port = Number(parsed.port || port);
      user = decodeURIComponent(parsed.username || user);
      password = decodeURIComponent(parsed.password || password);
      const parsedDb = parsed.pathname ? parsed.pathname.replace(/^\//, "") : "";
      if (parsedDb) database = parsedDb;
    } catch (err) {
      console.error("[DB] Failed to parse MYSQL_URL/DATABASE_URL:", err.message);
    }
  }

  const requiresSsl =
    process.env.DB_SSL === "true" ||
    /rds\.amazonaws\.com|tidbcloud\.com|aivencloud\.com|psdb\.cloud/i.test(host);

  const config = {
    host,
    user,
    password,
    database,
    port,
    charset: "utf8mb4",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  };

  if (requiresSsl) {
    config.ssl = { rejectUnauthorized: false };
  }

  return config;
}

const pool = mysql.createPool(buildDbConfig());

async function initDatabase(attempt = 1) {
  const tableStatements = [
    `CREATE TABLE IF NOT EXISTS \`users\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`phone_number\` VARCHAR(15) DEFAULT NULL UNIQUE,
      \`email\` VARCHAR(255) DEFAULT NULL UNIQUE,
      \`password_hash\` VARCHAR(255) NOT NULL,
      \`first_name\` VARCHAR(100) NOT NULL,
      \`last_name\` VARCHAR(100) NOT NULL,
      \`reset_code\` VARCHAR(10) DEFAULT NULL,
      \`reset_expires\` TIMESTAMP NULL DEFAULT NULL,
      \`reset_attempts\` INT NOT NULL DEFAULT 0,
      \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`user_sessions\` (
      \`token_hash\` CHAR(64) PRIMARY KEY,
      \`user_id\` INT NOT NULL,
      \`expires_at\` DATETIME NOT NULL,
      \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`children\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`parent_id\` INT NOT NULL,
      \`name\` VARCHAR(100) NOT NULL,
      \`gender\` ENUM('Kız', 'Erkek', 'Bilinmiyor') DEFAULT 'Bilinmiyor',
      \`age\` INT DEFAULT NULL,
      \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (\`parent_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`organizations\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`parent_id\` INT NOT NULL,
      \`child_id\` INT NOT NULL,
      \`type\` ENUM('Doğum', 'Yaş Günü', 'Sünnet', 'Mezuniyet') NOT NULL,
      \`slug\` VARCHAR(255) NOT NULL,
      \`parent_slug\` VARCHAR(255) NOT NULL,
      \`title\` VARCHAR(255) NOT NULL,
      \`date\` DATE NOT NULL,
      \`city\` VARCHAR(100) NOT NULL,
      \`hospital\` VARCHAR(255) DEFAULT NULL,
      \`notes\` TEXT DEFAULT NULL,
      \`age_milestone\` INT DEFAULT NULL,
      \`status\` ENUM('Active', 'Archived', 'Private') DEFAULT 'Active',
      \`surprise_mode\` TINYINT(1) DEFAULT 0,
      \`hospital_name\` VARCHAR(255) DEFAULT NULL,
      \`hospital_room\` VARCHAR(50) DEFAULT NULL,
      \`visit_hours\` VARCHAR(100) DEFAULT NULL,
      \`maps_link\` VARCHAR(500) DEFAULT NULL,
      \`flower_link\` VARCHAR(500) DEFAULT NULL,
      \`lang\` VARCHAR(5) DEFAULT 'tr',
      \`iban\` VARCHAR(50) DEFAULT NULL,
      \`iban_name\` VARCHAR(255) DEFAULT NULL,
      \`guest_code\` VARCHAR(20) DEFAULT NULL,
      \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY \`unique_slugs\` (\`parent_slug\`, \`slug\`),
      FOREIGN KEY (\`parent_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE,
      FOREIGN KEY (\`child_id\`) REFERENCES \`children\`(\`id\`) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`gifts\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`org_id\` INT NOT NULL,
      \`name\` VARCHAR(255) NOT NULL,
      \`category\` VARCHAR(100) NOT NULL,
      \`sub_category\` VARCHAR(100) DEFAULT NULL,
      \`buyer_name\` VARCHAR(255) DEFAULT NULL,
      \`buyer_phone\` VARCHAR(100) DEFAULT NULL,
      \`buyer_user_id\` INT DEFAULT NULL,
      \`is_bought\` TINYINT DEFAULT 0,
      \`is_anonymous\` TINYINT(1) DEFAULT 0,
      \`is_group\` TINYINT(1) DEFAULT 0,
      \`group_target\` INT DEFAULT 1,
      \`group_current\` INT DEFAULT 0,
      \`gift_photo\` LONGTEXT DEFAULT NULL,
      \`gift_link\` TEXT DEFAULT NULL,
      \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (\`org_id\`) REFERENCES \`organizations\`(\`id\`) ON DELETE CASCADE,
      FOREIGN KEY (\`buyer_user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`gift_comments\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`gift_id\` INT NOT NULL,
      \`user_name\` VARCHAR(100) NOT NULL,
      \`comment\` TEXT NOT NULL,
      \`parent_id\` INT DEFAULT NULL,
      \`likes\` INT DEFAULT 0,
      \`laughs\` INT DEFAULT 0,
      \`user_id\` INT DEFAULT NULL,
      \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (\`gift_id\`) REFERENCES \`gifts\`(\`id\`) ON DELETE CASCADE,
      FOREIGN KEY (\`parent_id\`) REFERENCES \`gift_comments\`(\`id\`) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`general_messages\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`org_id\` INT NOT NULL,
      \`user_id\` INT DEFAULT NULL,
      \`user_name\` VARCHAR(100) NOT NULL,
      \`message\` TEXT NOT NULL,
      \`parent_id\` INT DEFAULT NULL,
      \`likes\` INT DEFAULT 0,
      \`is_time_capsule\` TINYINT(1) DEFAULT 0,
      \`unlock_date\` DATE DEFAULT NULL,
      \`media_url\` VARCHAR(500) DEFAULT NULL,
      \`media_type\` ENUM('Text', 'Video', 'Image', 'Audio') DEFAULT 'Text',
      \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (\`org_id\`) REFERENCES \`organizations\`(\`id\`) ON DELETE CASCADE,
      FOREIGN KEY (\`parent_id\`) REFERENCES \`general_messages\`(\`id\`) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`family_circles\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`name\` VARCHAR(100) NOT NULL,
      \`creator_id\` INT NOT NULL,
      \`invite_code\` VARCHAR(20) UNIQUE NOT NULL,
      \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (\`creator_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`circle_members\` (
      \`circle_id\` INT NOT NULL,
      \`user_id\` INT NOT NULL,
      \`role\` ENUM('Admin', 'Member') DEFAULT 'Member',
      \`joined_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (\`circle_id\`, \`user_id\`),
      FOREIGN KEY (\`circle_id\`) REFERENCES \`family_circles\`(\`id\`) ON DELETE CASCADE,
      FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`gold_and_cash_gifts\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`org_id\` INT NOT NULL,
      \`buyer_name\` VARCHAR(255) NOT NULL,
      \`buyer_phone\` VARCHAR(100) NOT NULL,
      \`gift_type\` ENUM('Ceyrek Altin', 'Gram Altin', 'Nakit Para') NOT NULL,
      \`amount\` DECIMAL(10,2) DEFAULT NULL,
      \`status\` ENUM('Pending', 'Confirmed') DEFAULT 'Pending',
      \`is_anonymous\` TINYINT(1) DEFAULT 0,
      \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (\`org_id\`) REFERENCES \`organizations\`(\`id\`) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`gift_participants\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`gift_id\` INT NOT NULL,
      \`user_id\` INT DEFAULT NULL,
      \`name\` VARCHAR(255) NOT NULL,
      \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (\`gift_id\`) REFERENCES \`gifts\`(\`id\`) ON DELETE CASCADE,
      FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`user_blocks\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`blocker_id\` INT NOT NULL,
      \`blocked_id\` INT NOT NULL,
      \`blocked_name\` VARCHAR(100) NOT NULL,
      \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY \`unique_block\` (\`blocker_id\`, \`blocked_id\`),
      FOREIGN KEY (\`blocker_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE,
      FOREIGN KEY (\`blocked_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`content_reports\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`content_type\` ENUM('message', 'comment', 'gift') NOT NULL,
      \`content_id\` INT NOT NULL,
      \`org_id\` INT NOT NULL,
      \`author_id\` INT DEFAULT NULL,
      \`reporter_id\` INT DEFAULT NULL,
      \`reason\` VARCHAR(30) NOT NULL,
      \`status\` ENUM('Open', 'Removed', 'Kept') DEFAULT 'Open',
      \`notified\` TINYINT(1) DEFAULT 0,
      \`review_token_hash\` CHAR(64) NOT NULL UNIQUE,
      \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      KEY \`content\` (\`content_type\`, \`content_id\`),
      FOREIGN KEY (\`org_id\`) REFERENCES \`organizations\`(\`id\`) ON DELETE CASCADE,
      FOREIGN KEY (\`reporter_id\`) REFERENCES \`users\`(\`id\`) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`contact_messages\` (
      \`id\` INT AUTO_INCREMENT PRIMARY KEY,
      \`name\` VARCHAR(255) NOT NULL,
      \`email\` VARCHAR(255) NOT NULL,
      \`subject\` VARCHAR(255) DEFAULT NULL,
      \`message\` TEXT NOT NULL,
      \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

    `CREATE TABLE IF NOT EXISTS \`processed_emails\` (
      \`message_key\` VARCHAR(255) PRIMARY KEY,
      \`processed_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
  ];

  const alterStatements = [
    "ALTER TABLE `gifts` ADD COLUMN `gift_photo` LONGTEXT DEFAULT NULL",
    "ALTER TABLE `gifts` ADD COLUMN `gift_link` TEXT DEFAULT NULL",
    "ALTER TABLE `gifts` ADD COLUMN `buyer_user_id` INT DEFAULT NULL",
    "ALTER TABLE `users` ADD COLUMN `email` VARCHAR(255) DEFAULT NULL UNIQUE",
    "ALTER TABLE `users` MODIFY COLUMN `phone_number` VARCHAR(15) DEFAULT NULL",
    "ALTER TABLE `users` ADD COLUMN `reset_code` VARCHAR(10) DEFAULT NULL",
    "ALTER TABLE `users` ADD COLUMN `reset_expires` TIMESTAMP NULL DEFAULT NULL",
    "ALTER TABLE `organizations` ADD COLUMN `lang` VARCHAR(5) DEFAULT 'tr'",
    "ALTER TABLE `organizations` ADD COLUMN `iban` VARCHAR(50) DEFAULT NULL",
    "ALTER TABLE `organizations` ADD COLUMN `iban_name` VARCHAR(255) DEFAULT NULL",
    "ALTER TABLE `organizations` ADD COLUMN `guest_code` VARCHAR(20) DEFAULT NULL",
    "ALTER TABLE `gift_comments` ADD COLUMN `parent_id` INT DEFAULT NULL",
    "ALTER TABLE `gift_comments` ADD COLUMN `likes` INT DEFAULT 0",
    "ALTER TABLE `gift_comments` ADD COLUMN `laughs` INT DEFAULT 0",
    "ALTER TABLE `users` ADD COLUMN `reset_attempts` INT NOT NULL DEFAULT 0",
    "ALTER TABLE `general_messages` ADD COLUMN `user_id` INT DEFAULT NULL",
    "ALTER TABLE `gift_comments` ADD COLUMN `user_id` INT DEFAULT NULL",
    // Misafirler telefon yerine e-posta da girebildiği için iletişim alanları genişletilir (tekrar çalışması zararsız)
    "ALTER TABLE `gold_and_cash_gifts` MODIFY COLUMN `buyer_phone` VARCHAR(100) NOT NULL",
    "ALTER TABLE `gifts` MODIFY COLUMN `buyer_phone` VARCHAR(100) DEFAULT NULL"
  ];

  try {
    for (const sql of tableStatements) {
      await pool.query(sql);
    }
    for (const sql of alterStatements) {
      try {
        await pool.query(sql);
      } catch (err) {
        // Sütun zaten varsa yoksay, diğer hataları görünür kıl
        if (err.code !== "ER_DUP_FIELDNAME") console.error("[DB] Migration warning:", err.message);
      }
    }
    // Clean up any synthetic automated QA test accounts if present
    await pool.query("DELETE FROM `users` WHERE `email` LIKE 'qa_%@gozbebegim-test.local'");
    // Fix legacy Turkish hyphenated slugs on sample registries if present
    await pool.query("UPDATE `organizations` SET `parent_slug` = 'ayse-demir' WHERE `parent_slug` = 'ay-e-demir'");
    await pool.query("UPDATE `organizations` SET `parent_slug` = 'merve-yilmaz' WHERE `parent_slug` = 'merve-y-lmaz'");
    console.log("[DB] Schema verified & initialized successfully (all 15 tables ready).");
  } catch (err) {
    console.error(`[DB] Initialization attempt ${attempt} failed:`, err.message);
    if (attempt < 5) {
      const delayMs = attempt * 3000;
      console.log(`[DB] Retrying schema initialization in ${delayMs / 1000}s...`);
      setTimeout(() => initDatabase(attempt + 1), delayMs);
    }
  }
}

initDatabase();

module.exports = pool;
