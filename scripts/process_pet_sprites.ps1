param(
    [Parameter(Mandatory=$true)]
    [string]$HeroId,

    [Parameter(Mandatory=$true)]
    [string]$IdleRawPath,

    [Parameter(Mandatory=$true)]
    [string]$AttackRawPath,

    [Parameter(Mandatory=$true)]
    [string]$HitRawPath,

    [string]$ArtifactDir = ""
)

Add-Type -AssemblyName System.Drawing

$code = @"
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Collections.Generic;
using System.Runtime.InteropServices;

public class PixelSpriteProcessor {
    public static void ProcessSprite(string inPath, string outPath1, string outPath2) {
        using (Bitmap src = new Bitmap(inPath)) {
            int w = src.Width;
            int h = src.Height;
            Bitmap bmp = new Bitmap(w, h, PixelFormat.Format32bppArgb);
            using (Graphics g = Graphics.FromImage(bmp)) {
                g.DrawImage(src, 0, 0, w, h);
            }

            Rectangle rect = new Rectangle(0, 0, w, h);
            BitmapData data = bmp.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
            int bytes = Math.Abs(data.Stride) * h;
            byte[] rgb = new byte[bytes];
            Marshal.Copy(data.Scan0, rgb, 0, bytes);

            bool[] visited = new bool[w * h];
            Queue<int> q = new Queue<int>();

            Action<int, int> enqueueIfBg = (x, y) => {
                if (x < 0 || x >= w || y < 0 || y >= h) return;
                int idx = y * w + x;
                if (visited[idx]) return;
                int bIdx = idx * 4;
                byte b = rgb[bIdx];
                byte gCol = rgb[bIdx + 1];
                byte r = rgb[bIdx + 2];
                // Detect white / near-white background
                int maxC = Math.Max(r, Math.Max(gCol, b));
                int minC = Math.Min(r, Math.Min(gCol, b));
                if (r >= 225 && gCol >= 225 && b >= 225 && (maxC - minC) <= 25) {
                    visited[idx] = true;
                    q.Enqueue(idx);
                }
            };

            for (int x = 0; x < w; x++) {
                enqueueIfBg(x, 0);
                enqueueIfBg(x, h - 1);
            }
            for (int y = 0; y < h; y++) {
                enqueueIfBg(0, y);
                enqueueIfBg(w - 1, y);
            }

            int[] dx = new int[] { -1, 1, 0, 0, -1, -1, 1, 1 };
            int[] dy = new int[] { 0, 0, -1, 1, -1, 1, -1, 1 };

            while (q.Count > 0) {
                int curr = q.Dequeue();
                int cx = curr % w;
                int cy = curr / w;
                int bIdx = curr * 4;
                rgb[bIdx] = 0;
                rgb[bIdx + 1] = 0;
                rgb[bIdx + 2] = 0;
                rgb[bIdx + 3] = 0;

                for (int d = 0; d < 8; d++) {
                    enqueueIfBg(cx + dx[d], cy + dy[d]);
                }
            }

            // Soften 1px fringe around removed background and find bounding box
            int minX = w, minY = h, maxX = 0, maxY = 0;
            for (int y = 0; y < h; y++) {
                for (int x = 0; x < w; x++) {
                    int idx = y * w + x;
                    int bIdx = idx * 4;
                    if (rgb[bIdx + 3] > 0) {
                        bool touchesBg = false;
                        for (int d = 0; d < 4; d++) {
                            int nx = x + dx[d];
                            int ny = y + dy[d];
                            if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
                                if (visited[ny * w + nx]) {
                                    touchesBg = true;
                                    break;
                                }
                            }
                        }
                        if (touchesBg) {
                            byte b = rgb[bIdx];
                            byte gCol = rgb[bIdx + 1];
                            byte r = rgb[bIdx + 2];
                            if (r > 210 && gCol > 210 && b > 210) {
                                rgb[bIdx + 3] = 0;
                                continue;
                            }
                        }
                        if (x < minX) minX = x;
                        if (x > maxX) maxX = x;
                        if (y < minY) minY = y;
                        if (y > maxY) maxY = y;
                    }
                }
            }

            Marshal.Copy(rgb, 0, data.Scan0, bytes);
            bmp.UnlockBits(data);

            if (minX > maxX) { minX = 0; maxX = w - 1; minY = 0; maxY = h - 1; }
            int cropW = maxX - minX + 1;
            int cropH = maxY - minY + 1;

            int outSize = 512;
            int pad = 24;
            int targetMax = outSize - (pad * 2);
            float scale = Math.Min((float)targetMax / cropW, (float)targetMax / cropH);
            // Cap scale at 1.0f so smaller creatures won't get artificially inflated to giant size
            if (scale > 1.0f) { scale = 1.0f; }
            int drawW = Math.Max(1, (int)Math.Round(cropW * scale));
            int drawH = Math.Max(1, (int)Math.Round(cropH * scale));
            int drawX = (outSize - drawW) / 2;
            int drawY = outSize - pad - drawH; // Align feet near bottom pad

            using (Bitmap outBmp = new Bitmap(outSize, outSize, PixelFormat.Format32bppArgb)) {
                using (Graphics gOut = Graphics.FromImage(outBmp)) {
                    gOut.Clear(Color.Transparent);
                    gOut.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.NearestNeighbor;
                    gOut.PixelOffsetMode = System.Drawing.Drawing2D.PixelOffsetMode.Half;
                    gOut.DrawImage(bmp, new Rectangle(drawX, drawY, drawW, drawH), new Rectangle(minX, minY, cropW, cropH), GraphicsUnit.Pixel);
                }
                outBmp.Save(outPath1, ImageFormat.Png);
                if (!string.IsNullOrEmpty(outPath2)) {
                    outBmp.Save(outPath2, ImageFormat.Png);
                }
            }
            bmp.Dispose();
        }
    }
}
"@

Add-Type -TypeDefinition $code -ReferencedAssemblies System.Drawing

$outDir = Join-Path $PSScriptRoot "..\public\assets\sprites\$HeroId"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$poses = @(
    @{ Name = "idle"; Raw = $IdleRawPath },
    @{ Name = "attack"; Raw = $AttackRawPath },
    @{ Name = "hit"; Raw = $HitRawPath }
)

foreach ($p in $poses) {
    $fileName = "${HeroId}_$($p.Name).png"
    $destPublic = Join-Path $outDir $fileName
    $destArtifact = if ($ArtifactDir -ne "") { Join-Path $ArtifactDir $fileName } else { "" }
    [PixelSpriteProcessor]::ProcessSprite($p.Raw, $destPublic, $destArtifact)
    Write-Output "Processed $($p.Name) -> $destPublic"
}

# Auto-update available sprite list in Animalia/src/ui/pet_sprites_manifest.json
try {
    $spritesRoot = Join-Path $PSScriptRoot "..\public\assets\sprites"
    $manifestPath = Join-Path $PSScriptRoot "..\src\ui\pet_sprites_manifest.json"
    $availableDirs = Get-ChildItem -Directory -Path $spritesRoot | Where-Object {
        $idleFile = Join-Path $_.FullName "$($_.Name)_idle.png"
        Test-Path $idleFile
    } | Select-Object -ExpandProperty Name
    $json = $availableDirs | ConvertTo-Json -Compress
    Set-Content -Path $manifestPath -Value $json -Encoding UTF8
    Write-Output "Auto-updated sprite manifest: $manifestPath ($($availableDirs.Count) sprites registered)"
} catch {
    Write-Warning "Could not update pet_sprites_manifest.json: $_"
}


