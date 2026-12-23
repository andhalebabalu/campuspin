-- Quick Print: students scan a print shop's code, send PDF/JPG/PNG files, the shop previews and
-- prints them; files are deleted an hour after upload.

-- New capability. MODIFY only appends an enum value: the primary key is left as it is (TiDB cannot
-- drop a clustered primary key, and appending a value needs no data change). These two come first,
-- so if they were refused nothing else would have been applied.
ALTER TABLE `business_capability_overrides`
    MODIFY `capability` ENUM('ORDER_MANAGEMENT', 'TABLE_ORDER', 'INVOICE', 'PAYMENT', 'BOOKING', 'ENQUIRY', 'SERVICE_REQUEST', 'MEMBERSHIP', 'APPOINTMENT', 'REVENUE_ANALYTICS', 'QUICK_PRINT') NOT NULL;

ALTER TABLE `business_type_capabilities`
    MODIFY `capability` ENUM('ORDER_MANAGEMENT', 'TABLE_ORDER', 'INVOICE', 'PAYMENT', 'BOOKING', 'ENQUIRY', 'SERVICE_REQUEST', 'MEMBERSHIP', 'APPOINTMENT', 'REVENUE_ANALYTICS', 'QUICK_PRINT') NOT NULL;

-- Printing / xerox shops get it by default (staff can change a type's defaults or one business).
INSERT IGNORE INTO `business_type_capabilities` (`businessType`, `capability`) VALUES ('PRINTING_XEROX', 'QUICK_PRINT');

-- New QR code kind.
ALTER TABLE `place_qr_codes` MODIFY `kind` ENUM('BUSINESS', 'TABLE', 'QUICK_PRINT') NOT NULL;

-- CreateTable
CREATE TABLE `quick_print_sessions` (
    `id` CHAR(36) NOT NULL,
    `code` VARCHAR(12) NOT NULL,
    `placeId` CHAR(36) NOT NULL,
    `businessProfileId` CHAR(36) NOT NULL,
    `userId` CHAR(36) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `quick_print_sessions_code_key`(`code`),
    INDEX `quick_print_sessions_userId_placeId_expiresAt_idx`(`userId`, `placeId`, `expiresAt`),
    INDEX `quick_print_sessions_businessProfileId_createdAt_idx`(`businessProfileId`, `createdAt`),
    INDEX `quick_print_sessions_expiresAt_idx`(`expiresAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `quick_print_files` (
    `id` CHAR(36) NOT NULL,
    `sessionId` CHAR(36) NOT NULL,
    `fileKey` VARCHAR(80) NULL,
    `fileName` VARCHAR(120) NOT NULL,
    `contentType` VARCHAR(40) NOT NULL,
    `sizeBytes` INTEGER NOT NULL,
    `pageCount` INTEGER NULL,
    `allowDownload` BOOLEAN NOT NULL DEFAULT false,
    `printedAt` DATETIME(3) NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,
    `deletedBy` VARCHAR(10) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `quick_print_files_sessionId_createdAt_idx`(`sessionId`, `createdAt`),
    INDEX `quick_print_files_deletedAt_expiresAt_idx`(`deletedAt`, `expiresAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `quick_print_sessions` ADD CONSTRAINT `quick_print_sessions_placeId_fkey` FOREIGN KEY (`placeId`) REFERENCES `places`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `quick_print_sessions` ADD CONSTRAINT `quick_print_sessions_businessProfileId_fkey` FOREIGN KEY (`businessProfileId`) REFERENCES `business_profiles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `quick_print_sessions` ADD CONSTRAINT `quick_print_sessions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `quick_print_files` ADD CONSTRAINT `quick_print_files_sessionId_fkey` FOREIGN KEY (`sessionId`) REFERENCES `quick_print_sessions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

