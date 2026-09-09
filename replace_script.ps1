$baseDir = "d:\TrustIDSDACS\TrustIDS"

# 1. Replace text in files
Write-Host "Replacing text in files..."
$files = Get-ChildItem -Path $baseDir -File -Recurse -Exclude "*.exe", "*.dll", "*.pdb", "*.png", "*.jpg", "*.jpeg", "*.gif", "*.suo", "*.user", ".git", ".vs" | Where-Object { $_.FullName -notmatch '\\\.git\\' -and $_.FullName -notmatch '\\\.vs\\' -and $_.FullName -notmatch '\\bin\\' -and $_.FullName -notmatch '\\obj\\' -and $_.FullName -notmatch '\\node_modules\\' }

foreach ($file in $files) {
    try {
        # Check if file has match first using Get-Content without Raw to avoid loading huge binary files fully if we don't have to
        # But -Raw is easier for multiline, we excluded binaries mostly
        $content = Get-Content -Path $file.FullName -Raw -ErrorAction Stop
        if ($content -and $content -match "(?i)TrustIDS") {
            # Replace TrustIDS -> TrustIDS
            $content = $content -creplace "TrustIDS", "TrustIDS"
            $content = $content -creplace "TrustIDS", "TrustIDS"
            $content = $content -creplace "TRUSTIDS", "TRUSTIDS"
            
            # Catch any remaining case-insensitive matches
            $content = $content -ireplace "TrustIDS", "TrustIDS"
            
            Set-Content -Path $file.FullName -Value $content -NoNewline
            Write-Host "Updated content in: $($file.FullName)"
        }
    } catch {
        Write-Host "Skipping $($file.FullName) due to read/write error"
    }
}

# 2. Rename files
Write-Host "Renaming files..."
$renameFiles = Get-ChildItem -Path $baseDir -File -Recurse | Where-Object { $_.Name -match "(?i)TrustIDS" -and $_.FullName -notmatch '\\\.git\\' -and $_.FullName -notmatch '\\node_modules\\' }
foreach ($file in $renameFiles) {
    $newName = $file.Name -creplace "TrustIDS", "TrustIDS"
    $newName = $newName -creplace "TrustIDS", "TrustIDS"
    $newName = $newName -ireplace "TrustIDS", "TrustIDS"
    Rename-Item -Path $file.FullName -NewName $newName
    Write-Host "Renamed file: $($file.Name) -> $newName"
}

# 3. Rename directories (bottom-up to avoid path issues)
Write-Host "Renaming directories..."
$renameDirs = Get-ChildItem -Path $baseDir -Directory -Recurse | Where-Object { $_.Name -match "(?i)TrustIDS" -and $_.FullName -notmatch '\\\.git\\' -and $_.FullName -notmatch '\\node_modules\\' } | Sort-Object -Property @{Expression={$_.FullName.Length}; Descending=$true}
foreach ($dir in $renameDirs) {
    $newName = $dir.Name -creplace "TrustIDS", "TrustIDS"
    $newName = $newName -creplace "TrustIDS", "TrustIDS"
    $newName = $newName -ireplace "TrustIDS", "TrustIDS"
    Rename-Item -Path $dir.FullName -NewName $newName
    Write-Host "Renamed directory: $($dir.Name) -> $newName"
}

Write-Host "Done!"
