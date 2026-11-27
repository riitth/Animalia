<?php
/**
 * Pet Sprite Studio API for Apache / XAMPP
 * Handles fetching sprite status and uploading sprite PNGs.
 */
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$rootDir = dirname(__DIR__);
$spritesDir = $rootDir . '/public/assets/sprites';
$manifestPath = $rootDir . '/src/ui/pet_sprites_manifest.json';
$distSpritesDir = $rootDir . '/dist/assets/sprites';

$action = $_GET['action'] ?? '';

// GET: status
if ($_SERVER['REQUEST_METHOD'] === 'GET' || $action === 'status') {
    $manifest = [];
    if (file_exists($manifestPath)) {
        $raw = file_get_contents($manifestPath);
        $raw = preg_replace('/^\xEF\xBB\xBF/', '', $raw); // Strip UTF-8 BOM
        $manifest = json_decode($raw, true) ?: [];
    }

    $sprites = [];
    if (is_dir($spritesDir)) {
        $dirs = scandir($spritesDir);
        foreach ($dirs as $d) {
            if ($d === '.' || $d === '..') continue;
            $fullPath = $spritesDir . '/' . $d;
            if (is_dir($fullPath)) {
                $id = strtolower($d);
                $sprites[$id] = [
                    'idle' => file_exists("$fullPath/{$id}_idle.png"),
                    'attack' => file_exists("$fullPath/{$id}_attack.png"),
                    'hit' => file_exists("$fullPath/{$id}_hit.png")
                ];
            }
        }
    }

    echo json_encode([
        'success' => true,
        'sprites' => $sprites,
        'manifest' => $manifest
    ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

// POST: upload
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);

    if (!$data && !empty($_POST)) {
        $data = $_POST;
    }

    $heroId = isset($data['heroId']) ? strtolower(trim($data['heroId'])) : '';
    if (empty($heroId)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Missing heroId']);
        exit;
    }

    $targetDir = "$spritesDir/$heroId";
    if (!is_dir($targetDir)) {
        mkdir($targetDir, 0777, true);
    }

    $distTargetDir = "$distSpritesDir/$heroId";
    $hasDist = is_dir("$rootDir/dist");
    if ($hasDist && !is_dir($distTargetDir)) {
        mkdir($distTargetDir, 0777, true);
    }

    $savedPoses = [];

    $saveImage = function($pose, $b64) use ($heroId, $targetDir, $distTargetDir, $hasDist, &$savedPoses) {
        if (preg_match('/^data:image\/(\w+);base64,/', $b64, $type)) {
            $b64 = substr($b64, strpos($b64, ',') + 1);
        }
        $decoded = base64_decode($b64);
        if ($decoded !== false) {
            $dest = "$targetDir/{$heroId}_{$pose}.png";
            file_put_contents($dest, $decoded);
            if ($hasDist) {
                file_put_contents("$distTargetDir/{$heroId}_{$pose}.png", $decoded);
            }
            $savedPoses[] = $pose;
        }
    };

    if (isset($data['poses']) && is_array($data['poses'])) {
        foreach ($data['poses'] as $pose => $b64) {
            if (!empty($b64)) {
                $saveImage($pose, $b64);
            }
        }
    } elseif (!empty($data['pose']) && !empty($data['dataUrl'])) {
        $saveImage($data['pose'], $data['dataUrl']);
    }

    // Update manifest
    $manifest = [];
    if (file_exists($manifestPath)) {
        $raw = file_get_contents($manifestPath);
        $raw = preg_replace('/^\xEF\xBB\xBF/', '', $raw);
        $manifest = json_decode($raw, true) ?: [];
    }

    if (!in_array($heroId, $manifest)) {
        $manifest[] = $heroId;
        sort($manifest);
        file_put_contents($manifestPath, json_encode($manifest, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
    }

    echo json_encode([
        'success' => true,
        'heroId' => $heroId,
        'savedPoses' => $savedPoses,
        'manifestCount' => count($manifest)
    ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

