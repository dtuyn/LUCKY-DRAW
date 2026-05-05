<?php
// PHP Unzip Bridge with Absolute Paths
$zipFile = '/home/rvphkglghosting/public_html/luckydraw_live/luckydraw.zip';
$extractTo = '/home/rvphkglghosting/public_html/luckydraw_live';

echo "🔍 Checking file: $zipFile\n";
if (!file_exists($zipFile)) {
    die("❌ Error: ZIP file not found.");
}

$zip = new ZipArchive;
if ($zip->open($zipFile) === TRUE) {
    echo "📦 ZIP opened. Extracting to $extractTo...\n";
    $zip->extractTo($extractTo);
    $zip->close();
    echo "✅ Extraction complete!\n";
    
    // Trigger restart
    @mkdir("$extractTo/tmp", 0755, true);
    @touch("$extractTo/tmp/restart.txt");
    echo "✅ Restart triggered.\n";
    
    // Clean up
    unlink($zipFile);
    echo "✅ Zip file removed.\n";
} else {
    echo "❌ Failed to open ZIP file.\n";
}
?>
