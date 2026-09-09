-- ============================================================================
-- STEP 1: Create Database
-- Chạy file này TRƯỚC TIÊN
-- ============================================================================

SET NOCOUNT ON;

PRINT '================================================================';
PRINT ' Creating TrustIDS Database';
PRINT '================================================================';

IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'TrustIDS')
BEGIN
    CREATE DATABASE [TrustIDS];
    PRINT '[OK] Database TrustIDS created successfully.';
END
ELSE
BEGIN
    PRINT '[INFO] Database TrustIDS already exists. Skipping creation.';
END

PRINT '';
PRINT '================================================================';
PRINT ' Step 1 COMPLETE';
PRINT ' Now run: TrustIDS_CreateTables.sql';
PRINT '================================================================';
