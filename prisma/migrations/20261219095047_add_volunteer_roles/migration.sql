-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_WebsiteSetting" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'default',
    "siteTitle" TEXT NOT NULL DEFAULT 'Shri Akkalkot Pratishthan',
    "tagline" TEXT NOT NULL DEFAULT 'सेवा हीच खरी भक्ती आहे...',
    "orgName" TEXT NOT NULL DEFAULT 'Shri Akkalkot Pratishthan',
    "description" TEXT NOT NULL DEFAULT 'Official website of Shri Akkalkot Pratishthan, Swami Samarth Math, Sangli.',
    "contactEmail" TEXT NOT NULL DEFAULT 'info@akkalkotpratishthan.org',
    "contactPhone" TEXT NOT NULL DEFAULT '+91 94212 34567',
    "secondaryPhone" TEXT DEFAULT '+91 0233 123 4567',
    "address" TEXT NOT NULL DEFAULT 'Swami Samarth Math, Sangli, Maharashtra - 416416',
    "logoUrl" TEXT DEFAULT '/images/temple-emblem.svg',
    "faviconUrl" TEXT DEFAULT '/images/temple-emblem.svg',
    "primaryColor" TEXT NOT NULL DEFAULT '#B71C1C',
    "secondaryColor" TEXT NOT NULL DEFAULT '#F4B400',
    "themeStyle" TEXT NOT NULL DEFAULT 'Traditional',
    "themeMode" TEXT NOT NULL DEFAULT 'Light Mode',
    "layoutStyle" TEXT NOT NULL DEFAULT 'Modern',
    "fontFamily" TEXT NOT NULL DEFAULT 'Playfair + Poppins',
    "headerStyle" TEXT NOT NULL DEFAULT 'Style 1',
    "footerStyle" TEXT NOT NULL DEFAULT 'Style 1',
    "enableOnlineDonations" BOOLEAN NOT NULL DEFAULT true,
    "enableVolunteerRegistration" BOOLEAN NOT NULL DEFAULT true,
    "enableEventRegistration" BOOLEAN NOT NULL DEFAULT true,
    "showRecentEvents" BOOLEAN NOT NULL DEFAULT true,
    "showHomepageGallery" BOOLEAN NOT NULL DEFAULT true,
    "allowAnonymousDonations" BOOLEAN NOT NULL DEFAULT true,
    "darshanTimingsJson" TEXT NOT NULL DEFAULT '[]',
    "aartiScheduleJson" TEXT NOT NULL DEFAULT '[]',
    "sevaItemsJson" TEXT NOT NULL DEFAULT '[]',
    "volunteerRolesJson" TEXT NOT NULL DEFAULT '["Sevadhari","Annadan Lead","Pooja & Decor Sevadhari","Blood Camp Coordinator","Vidya Sahayya Mentor","Palkhi Crowd Sevadhari"]',
    "smtpHost" TEXT NOT NULL DEFAULT '',
    "smtpPort" INTEGER NOT NULL DEFAULT 587,
    "smtpUser" TEXT NOT NULL DEFAULT '',
    "smtpPasswordEncrypted" TEXT NOT NULL DEFAULT '',
    "smtpEncryption" TEXT NOT NULL DEFAULT 'TLS',
    "enableEmailNotifications" BOOLEAN NOT NULL DEFAULT true,
    "autoSendDonationReceipt" BOOLEAN NOT NULL DEFAULT true,
    "twoFactorPolicy" BOOLEAN NOT NULL DEFAULT false,
    "sessionTimeoutMinutes" INTEGER NOT NULL DEFAULT 30,
    "allowedIps" TEXT NOT NULL DEFAULT '',
    "maintenanceMode" BOOLEAN NOT NULL DEFAULT false,
    "lastBackupAt" DATETIME,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_WebsiteSetting" ("aartiScheduleJson", "address", "allowAnonymousDonations", "allowedIps", "autoSendDonationReceipt", "contactEmail", "contactPhone", "darshanTimingsJson", "description", "enableEmailNotifications", "enableEventRegistration", "enableOnlineDonations", "enableVolunteerRegistration", "faviconUrl", "fontFamily", "footerStyle", "headerStyle", "id", "lastBackupAt", "layoutStyle", "logoUrl", "maintenanceMode", "orgName", "primaryColor", "secondaryColor", "secondaryPhone", "sessionTimeoutMinutes", "sevaItemsJson", "showHomepageGallery", "showRecentEvents", "siteTitle", "smtpEncryption", "smtpHost", "smtpPasswordEncrypted", "smtpPort", "smtpUser", "tagline", "themeMode", "themeStyle", "twoFactorPolicy", "updatedAt") SELECT "aartiScheduleJson", "address", "allowAnonymousDonations", "allowedIps", "autoSendDonationReceipt", "contactEmail", "contactPhone", "darshanTimingsJson", "description", "enableEmailNotifications", "enableEventRegistration", "enableOnlineDonations", "enableVolunteerRegistration", "faviconUrl", "fontFamily", "footerStyle", "headerStyle", "id", "lastBackupAt", "layoutStyle", "logoUrl", "maintenanceMode", "orgName", "primaryColor", "secondaryColor", "secondaryPhone", "sessionTimeoutMinutes", "sevaItemsJson", "showHomepageGallery", "showRecentEvents", "siteTitle", "smtpEncryption", "smtpHost", "smtpPasswordEncrypted", "smtpPort", "smtpUser", "tagline", "themeMode", "themeStyle", "twoFactorPolicy", "updatedAt" FROM "WebsiteSetting";
DROP TABLE "WebsiteSetting";
ALTER TABLE "new_WebsiteSetting" RENAME TO "WebsiteSetting";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
